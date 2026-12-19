"use client";

import { BookOpen, Bot, CheckCircle2, ChevronRight, ClipboardList, GraduationCap, Sparkles } from "lucide-react";
import type { LearningCourse } from "../lib/learning-catalog";

export default function OverviewDashboard({ courses, completedLessonIds, recentLessonIds, onSelectCourse, onSelectLesson, onOpenTutor, onOpenQuizzes }: {
  courses: LearningCourse[];
  completedLessonIds: string[];
  recentLessonIds: string[];
  onSelectCourse: (courseId: string) => void;
  onSelectLesson: (courseId: string, moduleId: string, lessonId: string) => void;
  onOpenTutor: () => void;
  onOpenQuizzes: () => void;
}) {
  const completed = new Set(completedLessonIds);
  const allLessonIds = courses.flatMap((course) => course.modules.flatMap((courseModule) => courseModule.lessons.map((lesson) => lesson.id)));
  const completedCount = allLessonIds.filter((id) => completed.has(id)).length;
  const started = courses.filter((course) => course.modules.some((courseModule) => courseModule.lessons.some((lesson) => completed.has(lesson.id))));
  const allLessonCount = allLessonIds.length;
  const completionRate = allLessonCount ? Math.round(completedCount / allLessonCount * 100) : 0;
  const recent = recentLessonIds.flatMap((id) => {
    for (const course of courses) for (const courseModule of course.modules) {
      const lesson = courseModule.lessons.find((item) => item.id === id);
      if (lesson) return [{ course, courseModule, lesson }];
    }
    return [];
  }).slice(0, 4);

  return <div className="mx-auto max-w-7xl space-y-8 px-4 py-7 sm:px-7 lg:px-10 lg:py-10">
    <header className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-indigo-700">STUDENT WORKSPACE</p><h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Welcome back to your learning space.</h1><p className="mt-2 text-sm text-slate-600">Small steps build understanding. Pick a lesson or ask a question.</p></div><div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600"><Sparkles size={14} className="text-indigo-600" /> {completionRate}% of available lessons complete</div></header>
    <section className="relative overflow-hidden rounded-[28px] bg-[#222b65] p-6 text-white sm:p-9"><div aria-hidden="true" className="absolute -right-16 -top-20 h-64 w-64 rounded-full border-[30px] border-white/5" /><div className="relative max-w-2xl"><p className="text-xs font-semibold uppercase tracking-[.16em] text-indigo-200">A steady path forward</p><h2 className="mt-3 text-2xl font-semibold leading-tight sm:text-3xl">Learn at your pace. Get help when you need it.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100">Explore courses built around clear lessons and practical examples, or talk through a question with your AI tutor.</p><div className="mt-6 flex flex-wrap gap-3"><button type="button" onClick={() => started[0] ? onSelectCourse(started[0].id) : onSelectCourse(courses[0]?.id ?? "")} disabled={!courses.length} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-indigo-800 transition hover:bg-indigo-50 disabled:opacity-50"><BookOpen size={16} /> {started.length ? "Continue learning" : "Explore courses"}<ChevronRight size={15} /></button><button type="button" onClick={onOpenTutor} className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/15"><Bot size={17} /> Ask the AI Tutor</button></div></div></section>
    <section className="grid gap-4 sm:grid-cols-3"><Stat icon={<CheckCircle2 size={19} />} label="Lessons completed" value={String(completedCount)} /><Stat icon={<GraduationCap size={19} />} label="Courses started" value={String(started.length)} /><Stat icon={<BookOpen size={19} />} label="Lessons available" value={String(allLessonCount)} /></section>
    {recent.length > 0 && <section><div className="mb-4"><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your activity</p><h2 className="mt-1 text-xl font-semibold text-slate-900">Recently opened</h2></div><div className="grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-4">{recent.map(({ course, courseModule, lesson }) => <button type="button" key={`${course.id}-${lesson.id}`} onClick={() => onSelectLesson(course.id, courseModule.id, lesson.id)} className="flex w-full min-w-0 max-w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-200 hover:shadow-md"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700"><BookOpen size={19} /></span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-900">{lesson.title}</span><span className="mt-1 block truncate text-xs text-slate-500">{course.title} · {courseModule.title}</span></span><ChevronRight className="shrink-0 text-slate-400" size={17} /></button>)}</div></section>}
    {started.length > 0 && <section><div className="mb-4 flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your progress</p><h2 className="mt-1 text-xl font-semibold text-slate-900">Courses in progress</h2></div><button type="button" onClick={() => onSelectCourse(started[0].id)} className="text-xs font-semibold text-indigo-700 hover:text-indigo-900">View courses <ChevronRight className="ml-1 inline" size={14} /></button></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{started.slice(0, 3).map((course) => <article key={course.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">{course.source === "starter" ? "Starter path" : "Published course"}</p><h3 className="mt-2 font-semibold text-slate-900">{course.title}</h3><p className="mt-1 line-clamp-2 text-sm text-slate-500">{course.description}</p><button type="button" onClick={() => onSelectCourse(course.id)} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-indigo-700">Continue <ChevronRight size={15} /></button></article>)}</div></section>}
    <section className="grid gap-4 md:grid-cols-2"><button type="button" onClick={onOpenTutor} className="flex items-start gap-4 rounded-2xl border border-indigo-100 bg-white p-5 text-left shadow-sm transition hover:border-indigo-200 hover:shadow-md"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700"><Bot size={22} /></span><span><span className="block font-semibold text-slate-900">AI Tutor</span><span className="mt-1 block text-sm leading-5 text-slate-600">Ask a question, get a clear explanation, and explore follow-ups.</span></span><ChevronRight className="ml-auto text-slate-400" size={17} /></button><button type="button" onClick={onOpenQuizzes} className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-indigo-200 hover:shadow-md"><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><ClipboardList size={22} /></span><span><span className="block font-semibold text-slate-900">Practice & Quizzes</span><span className="mt-1 block text-sm leading-5 text-slate-600">Revisit key ideas with short subject quizzes.</span></span><ChevronRight className="ml-auto text-slate-400" size={17} /></button></section>
    {!started.length && <p className="text-center text-xs text-slate-400">Progress reflects lessons completed in your student record. No enrollment or completion values are assumed.</p>}
  </div>;
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <article className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">{icon}</span><span><span className="block text-xl font-semibold text-slate-950">{value}</span><span className="text-xs text-slate-500">{label}</span></span></article>;
}
