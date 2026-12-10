import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

// With Next.js Cache Components enabled, Node.js is already the default runtime.
// Do not export `runtime` or `dynamic` from this route.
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
  const timestamp = Number(issuedAt);
  const age = Math.floor(Date.now() / 1000) - timestamp;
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
    return NextResponse.json(
      { error: "Admin access is not configured. Add ADMIN_PASSWORD and ADMIN_SESSION_SECRET to the real .env.local file, then restart the server." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  let body: { action?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid login request." }, { status: 400 });
  }

  if (body.action !== "login" || typeof body.password !== "string" || !equalSafe(body.password, expectedPassword)) {
    return NextResponse.json({ error: "Incorrect administrator password. Check ADMIN_PASSWORD in .env.local." }, { status: 401, headers: { "Cache-Control": "no-store" } });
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
