import { NextRequest, NextResponse } from "next/server";
import { isAdminRequest } from "../../../lib/admin-session";
import { getFirebaseAdmin } from "../../../lib/firebase-admin";

function asDate(value: any): Date | null {
  if (value?.toDate && typeof value.toDate === "function") return value.toDate();
  if (value instanceof Date) return value;
  return null;
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json({ error: "Administrator sign-in is required." }, { status: 401, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const { db } = getFirebaseAdmin();
    const [studentsSnapshot, coursesSnapshot, attemptsSnapshot, eventsSnapshot] = await Promise.all([
      db.collection("users").where("role", "==", "student").limit(500).get(),
      db.collection("courses").get(),
      db.collection("quizAttempts").orderBy("createdAt", "desc").limit(3000).get(),
      db.collection("activityEvents").orderBy("createdAt", "desc").limit(5000).get(),
    ]);

    const students = studentsSnapshot.docs.map((doc) => ({ uid: doc.id, ...doc.data() })) as any[];
    const attempts = attemptsSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as any[];
    const events = eventsSnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) as any[];
    const attemptsByUid = new Map<string, any[]>();
    const eventsByUid = new Map<string, any[]>();
    for (const attempt of attempts) {
      const list = attemptsByUid.get(attempt.uid) ?? [];
      list.push(attempt);
      attemptsByUid.set(attempt.uid, list);
    }
    for (const event of events) {
      const list = eventsByUid.get(event.uid) ?? [];
      list.push(event);
      eventsByUid.set(event.uid, list);
    }

    const studentRecords = students.map((student) => {
      const studentAttempts = attemptsByUid.get(student.uid) ?? [];
      const studentEvents = eventsByUid.get(student.uid) ?? [];
      const scores = studentAttempts.map((item) => Number(item.percentage) || 0);
      return {
        uid: student.uid,
        username: student.username ?? "",
        displayName: student.displayName ?? "Profile not completed",
        email: student.email ?? null,
        phone: student.phone ?? null,
        profileComplete: student.profileComplete === true,
        completedLessonCount: Array.isArray(student.completedLessonIds) ? student.completedLessonIds.length : 0,
        quizAttempts: studentAttempts.length,
        averageScore: scores.length ? Math.round(scores.reduce((sum, value) => sum + value, 0) / scores.length) : 0,
        bestScore: scores.length ? Math.max(...scores) : 0,
        aiQuestions: studentEvents.filter((item) => item.type === "ai_question").length,
        lessonViews: studentEvents.filter((item) => item.type === "lesson_opened").length,
        lastActiveAt: asDate(student.lastActiveAt)?.toISOString() ?? null,
        createdAt: asDate(student.createdAt)?.toISOString() ?? null,
        recentAttempts: studentAttempts.slice(0, 8).map((item) => ({
          id: item.id,
          subject: item.subject ?? "general",
          score: Number(item.score) || 0,
          total: Number(item.total) || 0,
          percentage: Number(item.percentage) || 0,
          questionIds: Array.isArray(item.questionIds) ? item.questionIds : [],
          createdAt: asDate(item.createdAt)?.toISOString() ?? null,
        })),
        activity: studentEvents.slice(0, 20).map((item) => ({
          type: item.type ?? "activity",
          subject: item.subject ?? null,
          lessonId: item.lessonId ?? null,
          createdAt: asDate(item.createdAt)?.toISOString() ?? null,
        })),
      };
    }).sort((a, b) => (b.lastActiveAt ?? "").localeCompare(a.lastActiveAt ?? ""));

    const percentages = attempts.map((item) => Number(item.percentage) || 0);
    const publishedCourses = coursesSnapshot.docs.filter((doc) => doc.data().published === true).length;
    const subjectMap = new Map<string, { attempts: number; totalPercentage: number }>();
    for (const attempt of attempts) {
      const subject = String(attempt.subject ?? "general");
      const item = subjectMap.get(subject) ?? { attempts: 0, totalPercentage: 0 };
      item.attempts += 1;
      item.totalPercentage += Number(attempt.percentage) || 0;
      subjectMap.set(subject, item);
    }
    const subjectStats = [...subjectMap.entries()].map(([subject, item]) => ({
      subject,
      attempts: item.attempts,
      averageScore: Math.round(item.totalPercentage / item.attempts),
    }));

    const now = new Date();
    const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
      const day = new Date(now);
      day.setUTCDate(now.getUTCDate() - (6 - index));
      const key = day.toISOString().slice(0, 10);
      const activityCount = events.filter((item) => asDate(item.createdAt)?.toISOString().slice(0, 10) === key).length;
      const quizCount = attempts.filter((item) => asDate(item.createdAt)?.toISOString().slice(0, 10) === key).length;
      return { date: key, label: day.toLocaleDateString("en", { weekday: "short", timeZone: "UTC" }), activity: activityCount, quizzes: quizCount };
    });
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const activeStudents7d = new Set(events.filter((item) => (asDate(item.createdAt)?.getTime() ?? 0) >= sevenDaysAgo).map((item) => item.uid)).size;

    return NextResponse.json({
      studentCount: studentsSnapshot.size,
      activeStudents7d,
      totalCourses: coursesSnapshot.size,
      publishedCourses,
      quizAttempts: attemptsSnapshot.size,
      aiQuestions: events.filter((item) => item.type === "ai_question").length,
      averageScore: percentages.length ? Math.round(percentages.reduce((sum, value) => sum + value, 0) / percentages.length) : 0,
      weeklyActivity,
      subjectStats,
      students: studentRecords,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Could not load analytics." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
