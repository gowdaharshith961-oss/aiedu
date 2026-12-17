import { randomUUID } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdmin } from "../../../../lib/firebase-admin";
import { hashPassword, isValidUsername, normalizeUsername } from "../../../../lib/password-auth";
import { consumeRateLimit, getRequestIdentifier, rateLimitResponse } from "../../../../lib/rate-limit";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const username = normalizeUsername(body.username);
    const password = typeof body.password === "string" ? body.password : "";

    if (!isValidUsername(username)) {
      return NextResponse.json({ error: "Username must be 3–20 characters and use letters, numbers, dots, underscores or hyphens." }, { status: 400 });
    }
    if (password.length < 8 || password.length > 128) {
      return NextResponse.json({ error: "Password must be between 8 and 128 characters." }, { status: 400 });
    }

    const { auth, db } = getFirebaseAdmin();
    const registrationLimit = await consumeRateLimit(db, "student-register-ip", getRequestIdentifier(request), 30, 60 * 60_000);
    if (!registrationLimit.allowed) return rateLimitResponse(registrationLimit, "Too many new accounts have been created from this network. Please try again later.");
    const uid = randomUUID();
    const { salt, hash } = await hashPassword(password);
    // Custom auth lets students use a username without inventing or requiring an email address.
    const customToken = await auth.createCustomToken(uid, { role: "student", username });
    const usernameRef = db.collection("usernames").doc(username);

    await db.runTransaction(async (transaction) => {
      const existing = await transaction.get(usernameRef);
      if (existing.exists) throw new Error("USERNAME_TAKEN");
      transaction.create(usernameRef, { uid, createdAt: FieldValue.serverTimestamp() });
      transaction.create(db.collection("credentials").doc(uid), {
        uid,
        username,
        passwordSalt: salt,
        passwordHash: hash,
        createdAt: FieldValue.serverTimestamp(),
      });
      transaction.create(db.collection("users").doc(uid), {
        uid,
        username,
        displayName: username,
        email: null,
        phone: null,
        role: "student",
        profileComplete: true,
        completedLessonIds: [],
        createdAt: FieldValue.serverTimestamp(),
        lastActiveAt: FieldValue.serverTimestamp(),
      });
    });

    await db.collection("activityEvents").add({
      uid,
      username,
      type: "student_registered",
      subject: null,
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ customToken, needsProfile: false }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof Error && error.message === "USERNAME_TAKEN") {
      return NextResponse.json({ error: "That username is already taken. Try another one." }, { status: 409 });
    }
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not create your account." }, { status: 503 });
  }
}
