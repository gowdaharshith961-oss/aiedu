"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { Award, BookOpen, BrainCircuit, Trophy } from "lucide-react";
import { firebaseAuth } from "../lib/firebase-client";

type ProgressData = {
  completedLessonIds: string[];
  quizAttempts: { id: string; subject: string; score: number; total: number; percentage: number; createdAt?: any }[];
  profile?: { displayName?: string; profileComplete?: boolean };
  summary: { quizAttempts: number; averageScore: number; bestScore: number; aiQuestions: number; lessonViews?: number };
};

export default function StudentAchievementsPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!firebaseAuth) { setLoading(false); return; }
    return onAuthStateChanged(firebaseAuth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) { setData(null); setLoading(false); return; }
      setLoading(true);
      try {
        const token = await nextUser.getIdToken();
        const response = await fetch("/api/progress", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
        if (response.ok) setData(await response.json());
      } catch { /* The rest of the achievement screen remains available. */ }
      finally { setLoading(false); }
    });
  }, []);

  if (!user) return <section className="mt-6 rounded-3xl border border-indigo-100 bg-white p-6"><h3 className="font-bold text-slate-900">Your personal learning record</h3><p className="mt-2 text-sm text-slate-500">Log in to save completed lessons, quiz scores and AI Tutor activity to your personal profile.</p><Link href="/account" className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white">Create account or log in</Link></section>;

  if (data?.profile?.profileComplete === false) return <section className="mt-6 rounded-3xl border border-amber-200 bg-white p-6"><h3 className="font-bold text-slate-900">Complete your learner profile</h3><p className="mt-2 text-sm text-slate-500">Add your name before your personal achievements and learning record can be saved.</p><Link href="/account" className="mt-4 inline-flex rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white">Complete profile</Link></section>;

  const completed = data?.completedLessonIds.length ?? 0;
  const summary = data?.summary;
  const badges = [
    { title: "First lesson", description: "Complete your first learning lesson.", earned: completed >= 1, icon: BookOpen },
    { title: "Curious learner", description: "Complete three learning lessons.", earned: completed >= 3, icon: Award },
    { title: "Quiz explorer", description: "Submit your first quiz.", earned: (summary?.quizAttempts ?? 0) >= 1, icon: Trophy },
    { title: "Strong effort", description: "Achieve a personal best of 80% or more.", earned: (summary?.bestScore ?? 0) >= 80, icon: Award },
    { title: "AI learning partner", description: "Ask the AI Tutor five questions.", earned: (summary?.aiQuestions ?? 0) >= 5, icon: BrainCircuit },
  ];

  return <section className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 md:p-6">
    <div className="mb-4"><p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Your personal record</p><h3 className="mt-1 text-xl font-extrabold text-slate-900">Learning achievements and progress</h3><p className="mt-1 text-xs text-slate-500">Synced to your student account and visible only to you in this section.</p></div>
    {loading ? <p className="py-5 text-sm text-slate-400">Loading your learning record…</p> : <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5"><Record icon={<BookOpen size={18}/>} label="Lessons completed" value={completed}/><Record icon={<BookOpen size={18}/>} label="Lessons opened" value={summary?.lessonViews ?? 0}/><Record icon={<Trophy size={18}/>} label="Quiz attempts" value={summary?.quizAttempts ?? 0}/><Record icon={<Award size={18}/>} label="Average score" value={`${summary?.averageScore ?? 0}%`}/><Record icon={<BrainCircuit size={18}/>} label="AI Tutor questions" value={summary?.aiQuestions ?? 0}/></div>
      <div className="mt-5"><div className="mb-3 flex items-center justify-between"><h4 className="text-sm font-bold text-slate-800">Achievements</h4><span className="text-xs text-slate-400">{badges.filter((item) => item.earned).length}/{badges.length} unlocked</span></div><div className="grid gap-3 sm:grid-cols-2">{badges.map((item) => { const Icon = item.icon; return <div key={item.title} className={`flex items-center gap-3 rounded-2xl border p-3 ${item.earned ? "border-emerald-200 bg-emerald-50" : "border-slate-100 bg-slate-50"}`}><div className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.earned ? "bg-emerald-100 text-emerald-700" : "bg-white text-slate-400"}`}><Icon size={20}/></div><div><p className="text-sm font-bold text-slate-800">{item.title}</p><p className="mt-1 text-[11px] leading-4 text-slate-500">{item.description}</p></div></div>; })}</div></div>
      <div className="mt-5"><h4 className="mb-3 text-sm font-bold text-slate-800">Recent quiz record</h4>{data?.quizAttempts.length ? <div className="space-y-2">{data.quizAttempts.slice(0, 8).map((attempt) => <div key={attempt.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 px-3 py-2.5 text-xs"><span className="capitalize text-slate-600">{attempt.subject}</span><span className="font-bold text-indigo-700">{attempt.score}/{attempt.total} · {attempt.percentage}%</span></div>)}</div> : <p className="text-sm text-slate-400">Take your first quiz to start building your record.</p>}</div>
    </>}
  </section>;
}

function Record({ icon, label, value }: { icon: ReactNode; label: string; value: string | number }) {
  return <div className="rounded-2xl bg-slate-50 p-3"><div className="mb-2 text-indigo-600">{icon}</div><p className="text-xl font-extrabold text-slate-900">{value}</p><p className="mt-1 text-[10px] leading-4 text-slate-500">{label}</p></div>;
}
