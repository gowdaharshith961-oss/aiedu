import { createHash } from "node:crypto";
import type { Firestore } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";

export type RateLimitResult = {
  allowed: boolean;
  limit: number;
  remaining: number;
  retryAfterSeconds: number;
};

const RETENTION_MS = 24 * 60 * 60 * 1000;

export function getRequestIdentifier(request: NextRequest): string {
  const forwarded =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = request.headers.get("x-real-ip")?.trim();

  return (forwarded || realIp || "unknown").slice(0, 160);
}

export async function consumeRateLimit(
  db: Firestore,
  scope: string,
  identifier: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  if (!scope || !identifier || !Number.isInteger(limit) || limit < 1 || windowMs < 1000) {
    throw new Error("Invalid rate-limit configuration.");
  }

  const documentId = createHash("sha256")
    .update(`${scope}:${identifier}`)
    .digest("hex");

  const reference = db.collection("_appRateLimits").doc(documentId);
  const now = Date.now();

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(reference);
    const current = snapshot.data() ?? {};
    const windowStart =
      typeof current.windowStart === "number" ? current.windowStart : 0;
    const count = typeof current.count === "number" ? current.count : 0;

    const expired =
      !snapshot.exists ||
      now - windowStart >= windowMs ||
      windowStart > now;

    const activeWindowStart = expired ? now : windowStart;
    const expiresAt = new Date(
      activeWindowStart + windowMs + RETENTION_MS,
    );

    if (expired) {
      transaction.set(reference, {
        scope,
        windowStart: now,
        count: 1,
        updatedAt: now,
        expiresAt,
      });

      return {
        allowed: true,
        limit,
        remaining: limit - 1,
        retryAfterSeconds: Math.ceil(windowMs / 1000),
      };
    }

    if (count >= limit) {
      return {
        allowed: false,
        limit,
        remaining: 0,
        retryAfterSeconds: Math.max(
          1,
          Math.ceil((windowStart + windowMs - now) / 1000),
        ),
      };
    }

    transaction.set(
      reference,
      {
        scope,
        windowStart,
        count: count + 1,
        updatedAt: now,
        expiresAt,
      },
      { merge: true },
    );

    return {
      allowed: true,
      limit,
      remaining: Math.max(0, limit - count - 1),
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((windowStart + windowMs - now) / 1000),
      ),
    };
  });
}

export type RateLimitWindowConfig = {
  key: string;
  limit: number;
  windowMs: number;
};

export type MultiRateLimitResult =
  | { allowed: true }
  | { allowed: false; key: string; limit: RateLimitResult };

/**
 * Atomically checks several windows in one Firestore document transaction.
 * A blocked request does not consume any of the other windows.
 */
export async function consumeRateLimits(
  db: Firestore,
  scope: string,
  identifier: string,
  windows: readonly RateLimitWindowConfig[],
): Promise<MultiRateLimitResult> {
  if (!scope || !identifier || windows.length === 0) {
    throw new Error("Invalid multi-window rate-limit configuration.");
  }

  const keys = new Set<string>();
  for (const window of windows) {
    if (
      !window.key || keys.has(window.key) ||
      !Number.isInteger(window.limit) || window.limit < 1 ||
      !Number.isFinite(window.windowMs) || window.windowMs < 1000
    ) {
      throw new Error("Invalid multi-window rate-limit configuration.");
    }
    keys.add(window.key);
  }

  const documentId = createHash("sha256")
    .update(`${scope}:${identifier}`)
    .digest("hex");
  const reference = db.collection("_appRateLimits").doc(documentId);
  const now = Date.now();

  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(reference);
    const rawWindows = snapshot.data()?.windows;
    const storedWindows =
      rawWindows && typeof rawWindows === "object" && !Array.isArray(rawWindows)
        ? rawWindows as Record<string, unknown>
        : {};
    const nextWindows: Record<string, { windowStart: number; count: number }> = {};

    for (const window of windows) {
      const raw = storedWindows[window.key];
      const stored = raw && typeof raw === "object"
        ? raw as { windowStart?: unknown; count?: unknown }
        : {};
      const previousStart = typeof stored.windowStart === "number" ? stored.windowStart : 0;
      const previousCount = typeof stored.count === "number" ? stored.count : 0;
      const expired =
        !snapshot.exists ||
        now - previousStart >= window.windowMs ||
        previousStart > now;

      if (!expired && previousCount >= window.limit) {
        return {
          allowed: false as const,
          key: window.key,
          limit: {
            allowed: false,
            limit: window.limit,
            remaining: 0,
            retryAfterSeconds: Math.max(
              1,
              Math.ceil((previousStart + window.windowMs - now) / 1000),
            ),
          },
        };
      }

      nextWindows[window.key] = {
        windowStart: expired ? now : previousStart,
        count: expired ? 1 : previousCount + 1,
      };
    }

    const longestWindowMs = Math.max(...windows.map((window) => window.windowMs));
    transaction.set(reference, {
      scope,
      windows: nextWindows,
      updatedAt: now,
      expiresAt: new Date(now + longestWindowMs + RETENTION_MS),
    });

    return { allowed: true as const };
  });
}
export function rateLimitResponse(
  result: RateLimitResult,
  message = "Too many requests. Please wait and try again.",
) {
  return NextResponse.json(
    { error: message, retryAfterSeconds: result.retryAfterSeconds },
    {
      status: 429,
      headers: {
        "Cache-Control": "no-store",
        "Retry-After": String(result.retryAfterSeconds),
      },
    },
  );
}