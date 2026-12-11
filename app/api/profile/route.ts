import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdmin } from "../../../lib/firebase-admin";
import { getStudentFromRequest } from "../../../lib/student-token";

export async function GET(request: NextRequest) {
  try {
    const decoded = await getStudentFromRequest(request);
    const { db } = getFirebaseAdmin();
    const snapshot = await db.collection("users").doc(decoded.uid).get();
    if (!snapshot.exists) return NextResponse.json({ error: "Student profile not found." }, { status: 404 });
    const storedProfile = snapshot.data()!;
    const username = typeof storedProfile.username === "string" ? storedProfile.username : "learner";
    const displayName = typeof storedProfile.displayName === "string" && storedProfile.displayName.trim()
      ? storedProfile.displayName.trim()
      : username;
    if (storedProfile.profileComplete !== true || storedProfile.displayName !== displayName) {
      await db.collection("users").doc(decoded.uid).set({
        displayName,
        profileComplete: true,
        lastActiveAt: FieldValue.serverTimestamp(),
      }, { merge: true });
    }
    return NextResponse.json({
      profile: {
        uid: decoded.uid,
        username,
        displayName,
        profileComplete: true,
        completedLessonIds: Array.isArray(storedProfile.completedLessonIds) ? storedProfile.completedLessonIds : [],
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "UNAUTHORIZED";
    return NextResponse.json({ error: unauthorized ? "Please sign in again." : "Could not load your profile." }, { status: unauthorized ? 401 : 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const decoded = await getStudentFromRequest(request);
    const body = await request.json().catch(() => ({}));
    const displayName = typeof body.displayName === "string" ? body.displayName.trim().replace(/\s+/g, " ").slice(0, 80) : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 254) : "";
    const phone = typeof body.phone === "string" ? body.phone.trim().slice(0, 24) : "";

    if (displayName.length < 2) return NextResponse.json({ error: "Please enter your full name (at least 2 characters)." }, { status: 400 });
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Enter a valid email address or leave it blank." }, { status: 400 });
    if (phone && !/^\+?[0-9 ()-]{7,20}$/.test(phone)) return NextResponse.json({ error: "Enter a valid phone number or leave it blank." }, { status: 400 });

    const { db } = getFirebaseAdmin();
    const ref = db.collection("users").doc(decoded.uid);
    const previous = await ref.get();
    if (!previous.exists) return NextResponse.json({ error: "Student profile not found." }, { status: 404 });

    await ref.set({
      displayName,
      email: email || null,
      phone: phone || null,
      profileComplete: true,
      lastActiveAt: FieldValue.serverTimestamp(),
      profileUpdatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });

    await db.collection("activityEvents").add({
      uid: decoded.uid,
      username: previous.data()?.username ?? "",
      type: "profile_completed",
      subject: null,
      createdAt: FieldValue.serverTimestamp(),
    });

    return NextResponse.json({ success: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "UNAUTHORIZED";
    return NextResponse.json({ error: unauthorized ? "Please sign in again." : error instanceof Error ? error.message : "Could not save your profile." }, { status: unauthorized ? 401 : 503 });
  }
}
