import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdmin } from "../../../lib/firebase-admin";
import { getStudentFromRequest } from "../../../lib/student-token";
import { QUIZ_BANK } from "../../../lib/quiz-bank";
import { consumeRateLimit, rateLimitResponse } from "../../../lib/rate-limit";

export async function GET(request: NextRequest) {
  try {
    const decoded = await getStudentFromRequest(request);
    const { db } = getFirebaseAdmin();
    const [profileSnapshot, attemptsSnapshot, eventsSnapshot] = await Promise.all([
      db.collection("users").doc(decoded.uid).get(),
      db.collection("quizAttempts").where("uid", "==", decoded.uid).get(),
      db.collection("activityEvents").where("uid", "==", decoded.uid).get(),
    ]);

    const profile = profileSnapshot.data() ?? {};
    const attempts = attemptsSnapshot.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .sort((a: any, b: any) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
      .slice(0, 100);
    const events = eventsSnapshot.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .sort((a: any, b: any) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0))
      .slice(0, 100);
    const aiQuestions = eventsSnapshot.docs.filter((doc) => doc.data().type === "ai_question").length;
    const percentages = attemptsSnapshot.docs.map((doc) => Number(doc.data().percentage) || 0);

    return NextResponse.json({
      profile: {
        username: profile.username ?? "",
        displayName: profile.displayName ?? "",
        email: profile.email ?? null,
        phone: profile.phone ?? null,
        profileComplete: profile.profileComplete === true,
      },
      completedLessonIds: profile.completedLessonIds ?? [],
      quizQuestionHistoryBySubject: profile.quizQuestionHistoryBySubject ?? { math: [], science: [], english: [] },
      quizAttempts: attempts,
      activityEvents: events,
      summary: {
        quizAttempts: attemptsSnapshot.size,
        averageScore: percentages.length ? Math.round(percentages.reduce((sum, value) => sum + value, 0) / percentages.length) : 0,
        bestScore: percentages.length ? Math.max(...percentages) : 0,
        aiQuestions,
        lessonViews: eventsSnapshot.docs.filter((doc) => doc.data().type === "lesson_opened").length,
      },
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "UNAUTHORIZED";
    return NextResponse.json({ error: unauthorized ? "Please sign in to view your learning record." : error instanceof Error ? error.message : "Could not load progress." }, { status: unauthorized ? 401 : 503 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const decoded = await getStudentFromRequest(request);
    const writeLimit = await consumeRateLimit(getFirebaseAdmin().db, "student-progress-write", decoded.uid, 60, 60_000);
    if (!writeLimit.allowed) return rateLimitResponse(writeLimit, "You're saving learning activity too quickly. Wait a moment and try again.");
    const body = await request.json().catch(() => ({}));
    const { db } = getFirebaseAdmin();
    const userRef = db.collection("users").doc(decoded.uid);
    const userSnapshot = await userRef.get();
    const student = userSnapshot.data() ?? {};
    if (!userSnapshot.exists || student.profileComplete !== true) {
      return NextResponse.json({ error: "Complete your learner profile before saving learning activity." }, { status: 403 });
    }
    const username = typeof student.username === "string" ? student.username : "";
    const displayName = typeof student.displayName === "string" ? student.displayName : "Learner";

    if (body.action === "lesson-completed" && typeof body.lessonId === "string" && /^[-a-zA-Z0-9_]{1,100}$/.test(body.lessonId)) {
      const completed = body.completed === true;
      await userRef.set({
        completedLessonIds: completed ? FieldValue.arrayUnion(body.lessonId) : FieldValue.arrayRemove(body.lessonId),
        lastActiveAt: FieldValue.serverTimestamp(),
      }, { merge: true });
      if (completed) await db.collection("activityEvents").add({ uid: decoded.uid, username, displayName, type: "lesson_completed", lessonId: body.lessonId, subject: typeof body.subject === "string" ? body.subject.slice(0, 40) : "general", createdAt: FieldValue.serverTimestamp() });
      return NextResponse.json({ success: true });
    }

    if (body.action === "lesson-opened" && typeof body.lessonId === "string" && /^[-a-zA-Z0-9_]{1,100}$/.test(body.lessonId)) {
      const subject = typeof body.subject === "string" ? body.subject.slice(0, 40) : "general";
      await db.collection("activityEvents").add({ uid: decoded.uid, username, displayName, type: "lesson_opened", lessonId: body.lessonId, subject, createdAt: FieldValue.serverTimestamp() });
      await userRef.set({ lastActiveAt: FieldValue.serverTimestamp() }, { merge: true });
      return NextResponse.json({ success: true });
    }

    if (body.action === "quiz-attempt") {
      const subject = typeof body.subject === "string" ? body.subject : "";
      if (!Object.prototype.hasOwnProperty.call(QUIZ_BANK, subject)) {
        return NextResponse.json({ error: "Choose Mathematics, Science or English before submitting the quiz." }, { status: 400 });
      }
      const responses = Array.isArray(body.responses) ? body.responses : [];
      if (responses.length !== 10) {
        return NextResponse.json({ error: "A complete 10-question quiz is required." }, { status: 400 });
      }
      const questionSet = QUIZ_BANK[subject as keyof typeof QUIZ_BANK];
      const questionIds: string[] = [];
      let score = 0;
      for (const response of responses) {
        if (!response || typeof response.questionId !== "string" || !Number.isInteger(response.selectedAnswer)) {
          return NextResponse.json({ error: "The submitted quiz answers are invalid." }, { status: 400 });
        }
        const question = questionSet.find((item) => item.id === response.questionId);
        if (!question || response.selectedAnswer < 0 || response.selectedAnswer >= question.options.length || questionIds.includes(question.id)) {
          return NextResponse.json({ error: "The submitted quiz contains an unknown or duplicate question." }, { status: 400 });
        }
        questionIds.push(question.id);
        if (response.selectedAnswer === question.answer) score += 1;
      }
      const total = responses.length;
      const percentage = Math.round((score / total) * 100);
      await db.collection("quizAttempts").add({ uid: decoded.uid, username, displayName, subject, score, total, percentage, questionIds, createdAt: FieldValue.serverTimestamp() });
      await db.collection("activityEvents").add({ uid: decoded.uid, username, displayName, type: "quiz_attempt", subject, score, total, percentage, createdAt: FieldValue.serverTimestamp() });
      await userRef.update({
        lastActiveAt: FieldValue.serverTimestamp(),
        [`quizQuestionHistoryBySubject.${subject}`]: FieldValue.arrayUnion(...questionIds),
      });
      return NextResponse.json({ success: true, score, total, percentage });
    }

    if (body.action === "ai-question") {
      const subject = typeof body.subject === "string" ? body.subject.slice(0, 40) : "general";
      await db.collection("activityEvents").add({ uid: decoded.uid, username, displayName, type: "ai_question", subject, createdAt: FieldValue.serverTimestamp() });
      await userRef.set({ lastActiveAt: FieldValue.serverTimestamp() }, { merge: true });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Unsupported progress action." }, { status: 400 });
  } catch (error) {
    const unauthorized = error instanceof Error && error.message === "UNAUTHORIZED";
    return NextResponse.json({ error: unauthorized ? "Please sign in again." : error instanceof Error ? error.message : "Could not save progress." }, { status: unauthorized ? 401 : 503 });
  }
}
