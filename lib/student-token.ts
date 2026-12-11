import type { NextRequest } from "next/server";
import { getFirebaseAdmin } from "./firebase-admin";

export async function getStudentFromRequest(request: NextRequest) {
  const authorization = request.headers.get("authorization") || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) throw new Error("UNAUTHORIZED");

  try {
    const { auth } = getFirebaseAdmin();
    const decoded = await auth.verifyIdToken(match[1]);
    if (decoded.role !== "student") throw new Error("UNAUTHORIZED");
    return decoded;
  } catch (error) {
    if (error instanceof Error && error.message.includes("Firebase server credentials")) throw error;
    throw new Error("UNAUTHORIZED");
  }
}
