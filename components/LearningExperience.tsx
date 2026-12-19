"use client";

import { useMemo, useState } from "react";
import {
  ArrowDownToLine, ArrowLeft, ArrowRight, BookOpen, BookOpenCheck, Check,
  CheckCircle2, ChevronDown, Clock3, GraduationCap, Layers3, Printer,
  Sparkles, UserRound,
} from "lucide-react";
import type { LearningCourse, LearningLesson, LearningModule } from "../lib/learning-catalog";

type LearningExperienceProps = {
  courses: LearningCourse[];
  completedLessonIds: string[];
  recentLessonIds: string[];
  courseId: string | null;
  moduleId: string | null;
  lessonId: string | null;
  onOpenCourse: (courseId: string, moduleId?: string) => void;
  onOpenLesson: (courseId: string, moduleId: string, lessonId: string) => void;
  onToggleLesson: (lessonId: string, subject: string, complete: boolean) => void;
  onAskTutor: (subject: string) => void;
};

const subjectStyles: Record<string, { icon: string; wash: string; accent: string }> = {
  math: { icon: "∑", wash: "from-sky-100 to-indigo-50", accent: "text-indigo-700" },
  science: { icon: "✳", wash: "from-emerald-100 to-teal-50", accent: "text-emerald-700" },
  english: { icon: "Aa", wash: "from-amber-100 to-orange-50", accent: "text-orange-700" },
};

function completion(course: LearningCourse, completed: Set<string>) {
  const lessons = course.modules.flatMap((module) => module.lessons);
  const done = lessons.filter((lesson) => completed.has(lesson.id)).length;
  return { done, total: lessons.length, percent: lessons.length ? Math.round(done / lessons.length * 100) : 0 };
}

function ProgressBar({ value }: { value: number }) {
  return <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={value} aria-label={`${value}% complete`}><div className="h-full rounded-full bg-indigo-600 transition-[width] duration-300" style={{ width: `${value}%` }} /></div>;
}

function LessonLink({ course, module, lesson, completed, active, onOpen }: {
  course: LearningCourse;
  module: LearningModule;
  lesson: LearningLesson;
  completed: boolean;
  active: boolean;
  onOpen: () => void;
}) {
  return <button type="button" onClick={onOpen} aria-current={active ? "page" : undefined} className={`group flex w-full items-start gap-3 rounded-xl px-3 py-2.5 text-left transition ${active ? "bg-indigo-50 text-indigo-800" : "text-slate-600 hover:bg-slate-50"}`}>
    <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${completed ? "border-emerald-500 bg-emerald-500 text-white" : active ? "border-indigo-500 text-indigo-600" : "border-slate-300 text-transparent"}`} aria-label={completed ? "Completed" : "Not completed"}>{completed ? <Check size={12} /> : <span className="h-1.5 w-1.5 rounded-full bg-current" />}</span>
    <span className="min-w-0 flex-1"><span className="block text-sm font-medium leading-5">{lesson.title}</span><span className="mt-1 flex items-center gap-1 text-[11px] text-slate-400"><Clock3 size={12} /> {lesson.durationMinutes} min</span></span>
    <span className="sr-only">{course.title}, {module.title}</span>
  </button>;
}

export default function LearningExperience({ courses, completedLessonIds, recentLessonIds, courseId, moduleId, lessonId, onOpenCourse, onOpenLesson, onToggleLesson, onAskTutor }: LearningExperienceProps) {
  const completed = useMemo(() => new Set(completedLessonIds), [completedLessonIds]);
  const course = courses.find((item) => item.id === courseId) ?? null;
  const modules = course?.modules ?? [];
  const [expandedModules, setExpandedModules] = useState<string[]>([]);
  const [resourcePreview, setResourcePreview] = useState<{ lessonId: string; url: string } | null>(null);

  const allLessons = course ? course.modules.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson }))) : [];
  const selectedIndex = allLessons.findIndex((entry) => entry.lesson.id === lessonId);
  const selected = selectedIndex >= 0 ? allLessons[selectedIndex] : null;

  const recentLessons = recentLessonIds.flatMap((id) => {
    for (const candidate of courses) {
      for (const courseModule of candidate.modules) {
        const lesson = courseModule.lessons.find((item) => item.id === id);
        if (lesson) return [{ course: candidate, courseModule, lesson }];
      }
    }
    return [];
  }).slice(0, 5);

  if (!course) {
    const inProgress = courses.filter((item) => completion(item, completed).done > 0);
    return <div className="mx-auto max-w-7xl space-y-9 px-4 py-7 sm:px-7 lg:px-10 lg:py-10">
      <header className="max-w-3xl"><p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-indigo-700">YOUR LEARNING SPACE</p><h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Make progress, one lesson at a time.</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">Choose a course path, explore its modules, and pick up where you left off.</p></header>
      {recentLessons.length > 0 && <section><div className="mb-4 flex items-end justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Recently opened</p><h2 className="mt-1 text-xl font-semibold text-slate-900">Continue where you left off</h2></div></div><div className="grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-3">{recentLessons.map(({ course: recentCourse, courseModule, lesson }) => <button key={`${recentCourse.id}-${lesson.id}`} type="button" onClick={() => onOpenLesson(recentCourse.id, courseModule.id, lesson.id)} className="flex w-full min-w-0 max-w-full items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 text-left shadow-sm transition hover:border-indigo-200 hover:shadow-md"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-lg font-bold text-indigo-700">{subjectStyles[recentCourse.subject]?.icon ?? "•"}</div><div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-slate-900">{lesson.title}</p><p className="mt-1 truncate text-xs text-slate-500">{recentCourse.title} · {courseModule.title}</p></div><ArrowRight className="ml-auto shrink-0 text-slate-400" size={17} /></button>)}</div></section>}
      {inProgress.length > 0 && <section><div className="mb-4"><p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Your progress</p><h2 className="mt-1 text-xl font-semibold text-slate-900">In progress</h2></div><div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{inProgress.map((item) => <CourseCard key={item.id} course={item} completed={completed} onOpen={() => onOpenCourse(item.id)} />)}</div></section>}
      <section><div className="mb-4"><p className="text-xs font-semibold uppercase tracking-wider text-indigo-700">{inProgress.length ? "Keep exploring" : "Learning paths"}</p><h2 className="mt-1 text-xl font-semibold text-slate-900">Available courses</h2><p className="mt-1 text-sm text-slate-500">Starter paths are introductory learning content, not an official syllabus.</p></div>{courses.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{courses.filter((item) => !inProgress.includes(item)).map((item) => <CourseCard key={item.id} course={item} completed={completed} onOpen={() => onOpenCourse(item.id)} />)}</div> : <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><BookOpen className="mx-auto text-slate-400" size={26} /><p className="mt-3 font-semibold text-slate-800">No courses are available yet</p><p className="mt-1 text-sm text-slate-500">Published courses will appear here when they are added to the library.</p></div>}</section>
      <p className="text-xs text-slate-400">Course availability is shown from starter paths and published library records. No enrollment status is assumed.</p>
    </div>;
  }

  if (!selected) {
    const stats = completion(course, completed);
    const firstIncomplete = course.modules.flatMap((module) => module.lessons.map((lesson) => ({ module, lesson }))).find(({ lesson }) => !completed.has(lesson.id));
    const nextLesson = firstIncomplete ?? (course.modules[0]?.lessons[0] ? { module: course.modules[0], lesson: course.modules[0].lessons[0] } : null);
    return <div className="mx-auto max-w-7xl px-4 py-7 sm:px-7 lg:px-10 lg:py-10">
      <header className="mb-8 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm"><div className={`bg-gradient-to-br ${subjectStyles[course.subject]?.wash ?? "from-indigo-100 to-sky-50"} p-7 sm:p-10`}><div className="flex flex-wrap items-start justify-between gap-6"><div className="max-w-3xl"><span className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/75 px-3 py-1 text-xs font-semibold text-slate-600"><Layers3 size={14} /> {course.source === "starter" ? "Starter path" : "Published course"}</span><h1 className="mt-5 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{course.title}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-slate-700">{course.description}</p>{course.instructor && <p className="mt-4 flex items-center gap-2 text-sm text-slate-600"><UserRound size={16} /> {course.instructor}</p>}</div><div className={`flex h-20 w-20 items-center justify-center rounded-[24px] border border-white/80 bg-white/75 text-3xl font-semibold shadow-sm ${subjectStyles[course.subject]?.accent ?? "text-indigo-700"}`} aria-hidden="true">{subjectStyles[course.subject]?.icon ?? "•"}</div></div><div className="mt-8 max-w-2xl"><div className="mb-2 flex justify-between text-xs font-semibold text-slate-700"><span>Course progress · {stats.done} of {stats.total} lessons</span><span>{stats.percent}%</span></div><ProgressBar value={stats.percent} /></div><button type="button" disabled={!nextLesson} onClick={() => nextLesson && onOpenLesson(course.id, nextLesson.module.id, nextLesson.lesson.id)} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 disabled:opacity-40"><BookOpen size={17} /> {stats.done ? "Continue learning" : "Start course"}<ArrowRight size={16} /></button></div></header>
      <div className="mb-4 flex items-center gap-2"><GraduationCap size={18} className="text-indigo-700" /><h2 className="text-xl font-semibold text-slate-900">Course curriculum</h2></div>
      <div className="space-y-3">{course.modules.map((module, index) => {
        const isOpen = expandedModules.includes(module.id) || module.id === moduleId;
        const moduleDone = module.lessons.filter((lesson) => completed.has(lesson.id)).length;
        return <section key={module.id} id={`module-${module.id}`} className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"><button type="button" aria-expanded={isOpen} onClick={() => setExpandedModules((items) => isOpen ? items.filter((id) => id !== module.id) : [...items, module.id])} className="flex w-full items-center gap-4 p-4 text-left sm:p-5"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700">{String(index + 1).padStart(2, "0")}</span><span className="min-w-0 flex-1"><span className="block font-semibold text-slate-900">{module.title}</span><span className="mt-1 block text-xs text-slate-500">{module.description}</span></span><span className="hidden text-xs text-slate-500 sm:block">{moduleDone}/{module.lessons.length} complete</span><ChevronDown className={`shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180" : ""}`} size={19} /></button>{isOpen && <div className="border-t border-slate-100 p-3 sm:p-4"><div className="space-y-1">{module.lessons.map((lesson) => <LessonLink key={lesson.id} course={course} module={module} lesson={lesson} completed={completed.has(lesson.id)} active={lesson.id === lessonId} onOpen={() => onOpenLesson(course.id, module.id, lesson.id)} />)}</div></div>}</section>;
      })}</div>      {course.resources.length > 0 && <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-semibold text-slate-900">Course resources</h2><div className="mt-3 flex flex-wrap gap-2">{course.resources.map((resource) => <a key={resource.url} href={resource.url} target="_blank" rel="noreferrer" download={resource.kind === "pdf"} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"><ArrowDownToLine size={14} /> {resource.title}</a>)}</div></section>}
    </div>;
  }

  const currentLesson = selected.lesson;
  const previous = allLessons[selectedIndex - 1];
  const next = allLessons[selectedIndex + 1];
  const isComplete = completed.has(currentLesson.id);
  const materials = [...course.resources, ...currentLesson.resources];

  return <div className="mx-auto max-w-[1600px] px-3 py-5 sm:px-6 lg:px-8 lg:py-7">
    <div className="grid items-start gap-4 xl:grid-cols-[265px_minmax(0,1fr)_230px]">
      <details className="order-1 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm xl:hidden"><summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-slate-800"><span>Course curriculum · {course.title}</span><ChevronDown size={17} /></summary><div className="mt-4 max-h-[55vh] space-y-4 overflow-y-auto border-t border-slate-100 pt-3">{course.modules.map((courseModule, index) => <section key={courseModule.id}><h3 className="mb-2 text-xs font-semibold text-slate-700">{index + 1}. {courseModule.title}</h3><div className="space-y-1">{courseModule.lessons.map((lesson) => <LessonLink key={lesson.id} course={course} module={courseModule} lesson={lesson} completed={completed.has(lesson.id)} active={lesson.id === currentLesson.id} onOpen={() => onOpenLesson(course.id, courseModule.id, lesson.id)} />)}</div></section>)}</div></details>
      <aside className="hidden rounded-2xl border border-slate-200 bg-white p-4 shadow-sm xl:sticky xl:top-28 xl:order-1 xl:block"><div className="mb-4 flex items-center justify-between"><div><p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700">Course contents</p><h2 className="mt-1 text-sm font-semibold text-slate-900">{course.title}</h2></div><button type="button" onClick={() => onOpenCourse(course.id)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Back to course overview"><ArrowLeft size={17} /></button></div><div className="max-h-[65vh] space-y-3 overflow-y-auto pr-1">{modules.map((module, index) => <details key={module.id} open={expandedModules.includes(module.id) || module.id === selected.module.id} className="group rounded-xl bg-slate-50 p-2.5"><summary onClick={(event) => { event.preventDefault(); setExpandedModules((items) => items.includes(module.id) ? items.filter((id) => id !== module.id) : [...items, module.id]); }} className="flex cursor-pointer list-none items-center gap-2 text-xs font-semibold text-slate-700"><ChevronDown size={14} className="transition-transform group-open:rotate-180" /><span className="min-w-0 flex-1">{index + 1}. {module.title}</span><span className="text-[10px] text-slate-400">{module.lessons.filter((lesson) => completed.has(lesson.id)).length}/{module.lessons.length}</span></summary><div className="mt-2 space-y-1">{module.lessons.map((lesson) => <LessonLink key={lesson.id} course={course} module={module} lesson={lesson} completed={completed.has(lesson.id)} active={lesson.id === currentLesson.id} onOpen={() => onOpenLesson(course.id, module.id, lesson.id)} />)}</div></details>)}</div></aside>
      <article className="order-2 min-w-0 rounded-2xl border border-slate-200 bg-white px-5 py-7 shadow-sm sm:px-8 sm:py-9 xl:order-2 print:border-0 print:p-0 print:shadow-none"><p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-700"><span>{course.title}</span><span className="text-slate-300">/</span><span>{selected.module.title}</span></p><h1 className="text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">{currentLesson.title}</h1><div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500"><span className="inline-flex items-center gap-1.5"><Clock3 size={14} /> {currentLesson.durationMinutes} minutes</span><span>{currentLesson.difficulty}</span><span>{currentLesson.objectives.length} learning objectives</span></div><section className="mt-8 rounded-2xl bg-slate-50 p-5 sm:p-6"><h2 className="text-sm font-semibold text-slate-900">By the end of this lesson</h2><ul className="mt-3 space-y-2">{currentLesson.objectives.map((objective) => <li key={objective} className="flex gap-2 text-sm leading-6 text-slate-600"><CheckCircle2 size={17} className="mt-1 shrink-0 text-emerald-600" />{objective}</li>)}</ul></section><div className="prose prose-slate mt-8 max-w-none">{currentLesson.sections.map((section, index) => <section key={`${section.heading}-${index}`} className="mb-8"><h2 className="mb-3 text-xl font-semibold text-slate-900">{section.heading}</h2><p className="text-[15px] leading-8 text-slate-700">{section.body}</p>{section.example && <div className="mt-4 rounded-xl border-l-4 border-indigo-400 bg-indigo-50/70 p-4 text-sm leading-7 text-indigo-950">{section.example}</div>}</section>)}</div><section className="mt-8 border-t border-slate-100 pt-7"><h2 className="text-lg font-semibold text-slate-900">Key points</h2><ul className="mt-4 space-y-3">{currentLesson.keyPoints.map((point, index) => <li key={`${index}-${point}`} className="flex gap-3 text-sm leading-7 text-slate-700"><span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-[11px] font-bold text-indigo-700">{index + 1}</span>{point}</li>)}</ul></section><section className="mt-8 rounded-2xl bg-[#f5f7ff] p-5 sm:p-6"><div className="flex items-center gap-2 text-indigo-800"><Sparkles size={17} /><h2 className="font-semibold">Lesson summary</h2></div><p className="mt-3 text-sm leading-7 text-slate-700">{currentLesson.summary}</p><button type="button" onClick={() => onAskTutor(course.subject)} className="mt-4 text-sm font-semibold text-indigo-700 hover:text-indigo-900">Ask the AI Tutor about this lesson <ArrowRight className="ml-1 inline" size={15} /></button></section><div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-6 print:hidden"><button type="button" disabled={!previous} onClick={() => previous && onOpenLesson(course.id, previous.module.id, previous.lesson.id)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"><ArrowLeft size={16} /> Previous lesson</button><button type="button" onClick={() => onToggleLesson(currentLesson.id, course.subject, !isComplete)} className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold ${isComplete ? "border border-emerald-200 bg-emerald-50 text-emerald-800" : "bg-indigo-700 text-white hover:bg-indigo-800"}`}>{isComplete ? <Check size={16} /> : <CheckCircle2 size={16} />}{isComplete ? "Completed · Mark incomplete" : "Mark lesson complete"}</button><button type="button" disabled={!next} onClick={() => next && onOpenLesson(course.id, next.module.id, next.lesson.id)} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40">Next lesson <ArrowRight size={16} /></button></div></article>
      <aside className="order-3 space-y-3 xl:sticky xl:top-28"><section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">Lesson details</p><div className="mt-4 space-y-3 text-sm text-slate-600"><p className="flex items-center gap-2"><Clock3 size={16} className="text-indigo-600" /> {currentLesson.durationMinutes} min</p><p className="flex items-center gap-2"><GraduationCap size={16} className="text-indigo-600" /> {currentLesson.difficulty}</p><p className="flex items-center gap-2"><BookOpenCheck size={16} className="text-indigo-600" /> {completion(course, completed).percent}% course progress</p></div><div className="mt-4"><ProgressBar value={completion(course, completed).percent} /></div></section><section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"><p className="text-sm font-semibold text-slate-900">Study materials</p>{materials.length ? <div className="mt-3 space-y-2">{materials.map((resource) => { const previewOpen = resourcePreview?.lessonId === currentLesson.id && resourcePreview.url === resource.url; return <div key={resource.url}><a href={resource.url} target="_blank" rel="noreferrer" download={resource.kind === "pdf"} className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"><ArrowDownToLine size={15} /> {resource.title}</a>{resource.kind === "pdf" && <><button type="button" onClick={() => setResourcePreview(previewOpen ? null : { lessonId: currentLesson.id, url: resource.url })} className="mt-2 w-full text-left text-xs font-medium text-slate-500 hover:text-indigo-700">{previewOpen ? "Close preview" : "Preview PDF"}</button>{previewOpen && <iframe title={`${resource.title} preview`} src={resource.url} className="mt-2 h-72 w-full rounded-lg border border-slate-200" />}</>}</div>; })}</div> : <div className="mt-3 rounded-xl bg-slate-50 p-3"><p className="text-xs leading-5 text-slate-500">No file was attached to this lesson.</p><button type="button" onClick={() => window.print()} className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900 print:hidden"><Printer size={14} /> Print / Save as PDF</button></div>}</section><section className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4"><p className="text-xs font-semibold text-indigo-950">{course.source === "starter" ? "Starter learning content" : "Published course material"}</p><p className="mt-2 text-xs leading-5 text-indigo-800">{course.source === "starter" ? "An introductory learning path created for EduBridge AI. It is not mapped to an official syllabus." : "Course content shared through the EduBridge learning library."}</p></section></aside>
    </div>
  </div>;
}

function CourseCard({ course, completed, onOpen }: { course: LearningCourse; completed: Set<string>; onOpen: () => void }) {
  const stats = completion(course, completed);
  const lessonCount = course.modules.reduce((total, module) => total + module.lessons.length, 0);
  const style = subjectStyles[course.subject] ?? { icon: "•", wash: "from-indigo-100 to-blue-50", accent: "text-indigo-700" };
  return <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-indigo-200 hover:shadow-md"><div className={`flex h-28 items-center justify-between bg-gradient-to-r ${style.wash} px-5`}><span className={`text-4xl font-semibold ${style.accent}`} aria-hidden="true">{style.icon}</span><span className="rounded-full border border-white/80 bg-white/80 px-3 py-1 text-[11px] font-semibold text-slate-600">{course.source === "starter" ? "Starter path" : "Published"}</span></div><div className="p-5"><h3 className="text-lg font-semibold text-slate-950">{course.title}</h3><p className="mt-2 min-h-10 text-sm leading-5 text-slate-600">{course.description}</p><div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-500"><span className="inline-flex items-center gap-1"><Layers3 size={13} /> {course.modules.length} modules</span><span className="inline-flex items-center gap-1"><BookOpen size={13} /> {lessonCount} lessons</span><span>{course.difficulty}</span></div>{course.instructor && <p className="mt-3 text-xs text-slate-500">Instructor: {course.instructor}</p>}<div className="mt-5"><div className="mb-2 flex justify-between text-xs text-slate-500"><span>{stats.done} of {stats.total} lessons complete</span><span className="font-semibold text-indigo-700">{stats.percent}%</span></div><ProgressBar value={stats.percent} /></div><button type="button" onClick={onOpen} className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 py-3 text-sm font-semibold text-white hover:bg-indigo-800">{stats.done > 0 ? "Continue learning" : "Explore course"}<ArrowRight size={16} /></button></div></article>;
}

