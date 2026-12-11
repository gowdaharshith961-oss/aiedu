import { NextResponse } from "next/server";
import { getFirebaseAdmin } from "../../../lib/firebase-admin";

export async function GET() {
  try {
    const { db } = getFirebaseAdmin();
    const snapshot = await db.collection("courses").get();

    // Filter Firestore documents before converting them to plain objects.
    // This preserves the Firestore document typing and avoids TypeScript
    // treating the mapped course objects as containing only an `id` field.
    const courses = snapshot.docs
      .filter((doc) => doc.get("published") === true)
      .map((doc) => ({ ...doc.data(), id: doc.id }));

    return NextResponse.json(
      { courses },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Could not load courses.",
        courses: [],
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
