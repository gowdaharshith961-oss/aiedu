import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdmin } from "../../../lib/firebase-admin";
import { consumeRateLimit, getRequestIdentifier, rateLimitResponse } from "../../../lib/rate-limit";

const COOKIE_NAME = "edubridge_admin_session";
const SESSION_SECONDS = 60 * 60 * 8;

function sign(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("hex");
}

function equalSafe(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function isAuthenticated(request: NextRequest) {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret) return false;
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const [issuedAt, signature] = token.split(".");
  if (!issuedAt || !signature || !/^\d+$/.test(issuedAt)) return false;
  const age = Math.floor(Date.now() / 1000) - Number(issuedAt);
  if (age < 0 || age > SESSION_SECONDS) return false;
  return equalSafe(signature, sign(issuedAt, secret));
}

export async function GET(request: NextRequest) {
  return NextResponse.json(
    {
      authenticated: isAuthenticated(request),
      configured: Boolean(process.env.ADMIN_PASSWORD?.trim() && process.env.ADMIN_SESSION_SECRET?.trim()),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: NextRequest) {
  const expectedPassword = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!expectedPassword?.trim() || !secret?.trim()) {
    return NextResponse.json({ error: "Admin access is not configured." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const adminLoginLimit = await consumeRateLimit(getFirebaseAdmin().db, "admin-login-ip", getRequestIdentifier(request), 6, 15 * 60_000);
    if (!adminLoginLimit.allowed) return rateLimitResponse(adminLoginLimit, "Too many administrator sign-in attempts. Please wait before trying again.");
  } catch (error) {
    console.error("Could not apply administrator login rate limit:", error);
    return NextResponse.json({ error: "Administrator sign-in is temporarily unavailable." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  const body = await request.json().catch(() => ({}));
  if (body.action !== "login" || typeof body.password !== "string" || !equalSafe(body.password, expectedPassword)) {
    return NextResponse.json({ error: "Incorrect administrator password." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  const issuedAt = String(Math.floor(Date.now() / 1000));
  const token = `${issuedAt}.${sign(issuedAt, secret)}`;
  const response = NextResponse.json({ authenticated: true }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ authenticated: false }, { headers: { "Cache-Control": "no-store" } });
  response.cookies.set(COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return response;
}
