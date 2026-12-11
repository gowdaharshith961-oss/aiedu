"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Activity, Award, BookOpen, BrainCircuit, GraduationCap, RefreshCw, Trophy, Users } from "lucide-react";

type Attempt = { id: string; subject: string; score: number; total: number; percentage: number; createdAt: string | null };
type Student = {
  uid: string; username: string; displayName: string; email: string | null; phone: string | null;
  profileComplete: boolean; completedLessonCount: number; lessonViews: number; quizAttempts: number; averageScore: number;
  bestScore: number; aiQuestions: number; lastActiveAt: string | null; createdAt: string | null;
  recentAttempts: Attempt[]; activity: { type: string; subject: string | null; lessonId?: string | null; createdAt: string | null }[];
};
type Analytics = {
  studentCount: number; activeStudents7d: number; totalCourses: number; publishedCourses: number;
  quizAttempts: number; aiQuestions: number; averageScore: number;
  weeklyActivity: { date: string; label: string; activity: number; quizzes: number }[];
  subjectStats: { subject: string; attempts: number; averageScore: number }[];
  students: Student[];
};

function shortDate(value: string | null) {
  if (!value) return "Not yet active";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString();
}

export default function AdminAnalyticsPanel() {
  const [data, setData] = useState<Analytics | null>(null);
  const [selectedUid, setSelectedUid] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/analytics", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not load student analytics.");
      setData(result as Analytics);
      setSelectedUid((current) => current || result.students?.[0]?.uid || "");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not load analytics."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    void refresh();
    const handleRefresh = () => { void refresh(); };
    window.addEventListener("edubridge:refresh-analytics", handleRefresh);
    return () => window.removeEventListener("edubridge:refresh-analytics", handleRefresh);
  }, [refresh]);
  const selected = useMemo(() => data?.students.find((student) => student.uid === selectedUid) ?? null, [data, selectedUid]);
  const maxActivity = Math.max(1, ...(data?.weeklyActivity.map((day) => day.activity) ?? [1]));

  return (
    <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 md:p-6">
      <div className="mb-5 flex items-center justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Student intelligence</p><h3 className="mt-1 text-xl font-extrabold text-slate-900">Platform analytics</h3><p className="mt-1 text-xs text-slate-500">Individual student records, performance and learning activity.</p></div><button type="button" onClick={() => void refresh()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"><RefreshCw size={14} className={loading ? "animate-spin" : ""}/> Refresh</button></div>
      {error && <div className="mb-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}
      {loading && !data ? <p className="py-8 text-center text-sm text-slate-400">Loading Firestore analytics…</p> : data ? <>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-5">
          <Metric icon={<Users size={18}/>} label="Registered students" value={data.studentCount}/>
          <Metric icon={<Activity size={18}/>} label="Active in last 7 days" value={data.activeStudents7d}/>
          <Metric icon={<Trophy size={18}/>} label="Quiz attempts" value={data.quizAttempts}/>
          <Metric icon={<BrainCircuit size={18}/>} label="AI tutor questions" value={data.aiQuestions}/>
          <Metric icon={<Award size={18}/>} label="Average score" value={`${data.averageScore}%`}/>
        </div>
        <div className="mt-5 grid gap-5 xl:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-2xl border border-slate-100 p-4">
            <h4 className="mb-4 text-sm font-bold text-slate-800">Weekly learner activity</h4>
            <div className="flex h-36 items-end gap-2">{data.weeklyActivity.map((day) => <div key={day.date} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><div className="flex h-28 w-full max-w-12 items-end rounded-t-md bg-slate-50"><div title={`${day.activity} activities · ${day.quizzes} quizzes`} className="w-full rounded-t-md bg-indigo-500" style={{ height: `${day.activity ? Math.max(7, day.activity / maxActivity * 100) : 3}%` }}/></div><span className="text-[10px] text-slate-400">{day.label}</span></div>)}</div>
            <p className="mt-3 text-[10px] text-slate-400">Bars represent recorded sign-ins, completed lessons, quiz attempts and AI tutor requests.</p>
          </div>
          <div className="rounded-2xl border border-slate-100 p-4">
            <h4 className="mb-4 text-sm font-bold text-slate-800">Subject performance</h4>
            {data.subjectStats.length ? <div className="space-y-4">{data.subjectStats.map((subject) => <div key={subject.subject}><div className="mb-1 flex justify-between gap-2 text-xs"><span className="capitalize font-semibold text-slate-700">{subject.subject}</span><span className="text-slate-500">{subject.averageScore}% · {subject.attempts} attempts</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.max(0, Math.min(100, subject.averageScore))}%` }}/></div></div>)}</div> : <p className="text-sm text-slate-400">No quiz attempts have been recorded yet.</p>}
          </div>
        </div>

        <div className="mt-6 border-t border-slate-100 pt-5">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2"><div><h4 className="text-sm font-bold text-slate-900">Individual student records</h4><p className="mt-1 text-xs text-slate-500">Select a student to inspect their learning history and achievements.</p></div><span className="text-xs text-slate-400">{data.students.length} records loaded</span></div>
          {data.students.length ? <div className="overflow-x-auto rounded-2xl border border-slate-100"><table className="w-full min-w-[760px] text-left text-xs"><thead className="bg-slate-50 text-slate-500"><tr><th className="px-3 py-3">Student</th><th className="px-3 py-3">Lessons</th><th className="px-3 py-3">Quizzes</th><th className="px-3 py-3">Average</th><th className="px-3 py-3">AI questions</th><th className="px-3 py-3">Last active</th></tr></thead><tbody>{data.students.map((student) => <tr key={student.uid} onClick={() => setSelectedUid(student.uid)} className={`cursor-pointer border-t border-slate-100 hover:bg-indigo-50/60 ${selectedUid === student.uid ? "bg-indigo-50" : ""}`}><td className="px-3 py-3"><p className="font-semibold text-slate-800">{student.displayName}</p><p className="mt-0.5 text-slate-400">@{student.username}</p></td><td className="px-3 py-3">{student.completedLessonCount}</td><td className="px-3 py-3">{student.quizAttempts}</td><td className="px-3 py-3 font-semibold">{student.averageScore}%</td><td className="px-3 py-3">{student.aiQuestions}</td><td className="px-3 py-3 text-slate-500">{shortDate(student.lastActiveAt)}</td></tr>)}</tbody></table></div> : <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center text-sm text-slate-400">No student accounts yet. New registrations will appear here.</div>}
        </div>

        {selected && <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50/40 p-4 md:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">Selected learner</p><h4 className="mt-1 text-lg font-extrabold text-slate-900">{selected.displayName}</h4><p className="text-xs text-slate-500">@{selected.username} · Joined {shortDate(selected.createdAt)}</p></div><span className={`rounded-full px-3 py-1 text-[10px] font-bold ${selected.profileComplete ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"}`}>{selected.profileComplete ? "Profile complete" : "Profile incomplete"}</span></div>
          <div className="mt-4 grid grid-cols-2 gap-2 md:grid-cols-5"><Detail label="Lessons opened" value={selected.lessonViews}/><Detail label="Lessons completed" value={selected.completedLessonCount}/><Detail label="Quiz attempts" value={selected.quizAttempts}/><Detail label="Average score" value={`${selected.averageScore}%`}/><Detail label="Personal best" value={`${selected.bestScore}%`}/></div>
          <div className="mt-4 rounded-xl bg-white p-3"><p className="mb-3 text-[10px] font-bold uppercase text-slate-400">Recent quiz score trend</p>{selected.recentAttempts.length ? <div className="flex h-24 items-end gap-2">{[...selected.recentAttempts].slice(0, 8).reverse().map((attempt) => <div key={attempt.id} className="flex h-full flex-1 flex-col items-center justify-end gap-1"><div className="flex h-16 w-full items-end rounded-t bg-slate-50"><div className="w-full rounded-t bg-indigo-500" title={`${attempt.percentage}%`} style={{ height: `${Math.max(3, attempt.percentage)}%` }}/></div><span className="text-[9px] text-slate-400">{attempt.percentage}%</span></div>)}</div> : <p className="text-xs text-slate-400">A score trend will appear after the first quiz.</p>}</div>
          <div className="mt-4 grid gap-3 md:grid-cols-2"><div className="rounded-xl bg-white p-3"><p className="text-[10px] font-bold uppercase text-slate-400">Optional contact information</p><p className="mt-2 text-xs text-slate-700">Email: {selected.email || "Not provided"}</p><p className="mt-1 text-xs text-slate-700">Phone: {selected.phone || "Not provided"}</p><p className="mt-2 text-xs text-slate-500">AI tutor questions: {selected.aiQuestions}</p></div><div className="rounded-xl bg-white p-3"><p className="text-[10px] font-bold uppercase text-slate-400">Recent quiz history</p>{selected.recentAttempts.length ? <div className="mt-2 space-y-2">{selected.recentAttempts.slice(0, 5).map((attempt) => <div key={attempt.id} className="flex items-center justify-between gap-3 text-xs"><span className="capitalize text-slate-600">{attempt.subject} · {shortDate(attempt.createdAt)}</span><strong className="text-indigo-700">{attempt.score}/{attempt.total} ({attempt.percentage}%)</strong></div>)}</div> : <p className="mt-2 text-xs text-slate-400">No quiz attempts yet.</p>}</div></div>
          <div className="mt-3 rounded-xl bg-white p-3"><p className="mb-2 text-[10px] font-bold uppercase text-slate-400">Latest learning activity</p>{selected.activity.length ? <div className="grid gap-2 sm:grid-cols-2">{selected.activity.slice(0, 8).map((event, index) => <p key={`${event.type}-${index}`} className="text-xs text-slate-600"><span className="font-semibold capitalize">{event.type.replaceAll("_", " ")}</span>{event.subject ? ` · ${event.subject}` : ""}<span className="ml-2 text-slate-400">{shortDate(event.createdAt)}</span></p>)}</div> : <p className="text-xs text-slate-400">No activity recorded yet.</p>}</div>
        </div>}
      </> : null}
      <p className="mt-4 text-[10px] leading-5 text-slate-400">Records show learning activity, quiz performance and only the optional contact details students choose to provide. Quiz answers and AI chat transcripts are not included in this dashboard.</p>
    </section>
  );
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string | number }) {
  return <div className="rounded-2xl border border-slate-100 bg-slate-50 p-3"><div className="mb-2 text-indigo-600">{icon}</div><p className="text-xl font-extrabold text-slate-900">{value}</p><p className="mt-1 text-[10px] leading-4 text-slate-500">{label}</p></div>;
}

function Detail({ label, value }: { label: string; value: string | number }) {
  return <div className="rounded-xl bg-white p-3"><p className="text-lg font-extrabold text-slate-900">{value}</p><p className="mt-1 text-[10px] text-slate-500">{label}</p></div>;
}
