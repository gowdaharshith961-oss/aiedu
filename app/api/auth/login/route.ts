import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdmin } from "../../../../lib/firebase-admin";
import { normalizeUsername, verifyPassword } from "../../../../lib/password-auth";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const username = normalizeUsername(body.username);
    const password = typeof body.password === "string" ? body.password : "";
    if (!username || !password) {
      return NextResponse.json({ error: "Enter your username and password." }, { status: 400 });
    }

    const { auth, db } = getFirebaseAdmin();
    const mapping = await db.collection("usernames").doc(username).get();
    const uid = mapping.data()?.uid;
    if (typeof uid !== "string") {
      return NextResponse.json({ error: "Username or password is incorrect." }, { status: 401 });
    }

    const credentialSnapshot = await db.collection("credentials").doc(uid).get();
    const credential = credentialSnapshot.data();
    if (!credential || typeof credential.passwordSalt !== "string" || typeof credential.passwordHash !== "string") {
      return NextResponse.json({ error: "Username or password is incorrect." }, { status: 401 });
    }

    const valid = await verifyPassword(password, credential.passwordSalt, credential.passwordHash);
    if (!valid) {
      return NextResponse.json({ error: "Username or password is incorrect." }, { status: 401 });
    }

    const profileRef = db.collection("users").doc(uid);
    const profileSnapshot = await profileRef.get();
    const profile = profileSnapshot.data();
    const displayName = typeof profile?.displayName === "string" && profile.displayName.trim()
      ? profile.displayName.trim()
      : username;
    // Existing accounts are migrated automatically: no profile/contact form is required.
    await profileRef.set({
      uid,
      username,
      displayName,
      role: "student",
      profileComplete: true,
      lastActiveAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    await db.collection("activityEvents").add({
      uid,
      username,
      type: "login",
      subject: null,
      createdAt: FieldValue.serverTimestamp(),
    });

    const customToken = await auth.createCustomToken(uid, { role: "student", username });
    return NextResponse.json({ customToken, needsProfile: false }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not sign in." }, { status: 503 });
  }
}
