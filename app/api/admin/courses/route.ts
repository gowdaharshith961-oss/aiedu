import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { getFirebaseAdmin } from "../../../../lib/firebase-admin";
import { isAdminRequest } from "../../../../lib/admin-session";

function unauthorized() {
  return NextResponse.json({ error: "Administrator sign-in is required." }, { status: 401, headers: { "Cache-Control": "no-store" } });
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const { db } = getFirebaseAdmin();
    const snapshot = await db.collection("courses").get();
    const courses = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id }));
    return NextResponse.json({ courses }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load courses." }, { status: 503 });
  }
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const body = await request.json();
    const course = body?.course;
    if (!course || typeof course.id !== "string" || !/^custom-[a-zA-Z0-9_-]+$/.test(course.id)) {
      return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
    }
    for (const field of ["title", "subtitle", "topic", "explanation"]) {
      if (typeof course[field] !== "string" || !course[field].trim()) {
        return NextResponse.json({ error: `A valid ${field} is required.` }, { status: 400 });
      }
    }
    if (course.title.length > 80 || course.subtitle.length > 120 || course.topic.length > 100 || course.explanation.length > 5000) {
      return NextResponse.json({ error: "One or more course fields are too long." }, { status: 400 });
    }

    const cleanCourse = {
      id: course.id,
      subject: "custom",
      title: course.title.trim(),
      subtitle: course.subtitle.trim(),
      lessonCount: "1 lesson",
      progress: 0,
      color: "bg-violet-100 text-violet-700",
      icon: "book",
      topic: course.topic.trim(),
      explanation: course.explanation.trim(),
      points: Array.isArray(course.points) ? course.points.filter((item: unknown) => typeof item === "string").slice(0, 8) : [],
      published: true,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    const { db } = getFirebaseAdmin();
    await db.collection("courses").doc(cleanCourse.id).set(cleanCourse);
    return NextResponse.json({ course: { ...cleanCourse, createdAt: null, updatedAt: null } }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not publish this course." }, { status: 503 });
  }
}

export async function DELETE(request: NextRequest) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const body = await request.json();
    if (typeof body.id !== "string" || !/^custom-[a-zA-Z0-9_-]+$/.test(body.id)) {
      return NextResponse.json({ error: "Invalid course ID." }, { status: 400 });
    }
    const { db } = getFirebaseAdmin();
    await db.collection("courses").doc(body.id).delete();
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not delete this course." }, { status: 503 });
  }
}
