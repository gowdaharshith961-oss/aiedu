"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDownToLine, BookOpen, Bot, Command, GraduationCap, Layers3, Search, Settings, Trophy, ClipboardList, Home } from "lucide-react";
import type { LearningCourse } from "../lib/learning-catalog";

export type SearchDestination = {
  page: "Overview" | "My Learning" | "AI Tutor" | "Practice & Quizzes" | "Achievements" | "Settings";
  courseId?: string;
  moduleId?: string;
  lessonId?: string;
};

type Result = {
  key: string;
  title: string;
  category: string;
  context: string;
  searchText: string;
  destination: SearchDestination;
  icon: "course" | "module" | "lesson" | "resource" | "feature";
};

const featureResults: Result[] = [
  { key: "feature-overview", title: "Overview", category: "Feature", context: "Your student workspace", searchText: "home dashboard overview workspace", destination: { page: "Overview" }, icon: "feature" },
  { key: "feature-learning", title: "My Learning", category: "Feature", context: "Courses, modules and lessons", searchText: "learning courses modules lessons library", destination: { page: "My Learning" }, icon: "feature" },
  { key: "feature-tutor", title: "AI Tutor", category: "Feature", context: "Ask a study question", searchText: "ai tutor chat assistant help", destination: { page: "AI Tutor" }, icon: "feature" },
  { key: "feature-quizzes", title: "Practice & Quizzes", category: "Feature", context: "Test what you have learned", searchText: "practice quizzes test questions", destination: { page: "Practice & Quizzes" }, icon: "feature" },
  { key: "feature-achievements", title: "Achievements", category: "Feature", context: "Your learning milestones", searchText: "achievements badges awards milestones", destination: { page: "Achievements" }, icon: "feature" },
  { key: "feature-settings", title: "Settings", category: "Feature", context: "Language and study preferences", searchText: "settings preferences language goal", destination: { page: "Settings" }, icon: "feature" },
];

function buildResults(courses: LearningCourse[]): Result[] {
  const results = [...featureResults];
  for (const course of courses) {
    results.push({ key: `course:${course.id}`, title: course.title, category: "Course", context: course.description, searchText: `${course.title} ${course.subject} ${course.description}`, destination: { page: "My Learning", courseId: course.id }, icon: "course" });
    for (const resource of course.resources) {
      results.push({ key: `resource:${course.id}:${resource.url}`, title: resource.title, category: "Study material", context: `${course.title} · course resource`, searchText: `${resource.title} ${course.title} ${resource.kind} study material pdf`, destination: { page: "My Learning", courseId: course.id }, icon: "resource" });
    }
    for (const courseModule of course.modules) {
      results.push({ key: `module:${course.id}:${courseModule.id}`, title: courseModule.title, category: "Module", context: `${course.title} · ${courseModule.description}`, searchText: `${courseModule.title} ${courseModule.description} ${course.title} ${course.subject}`, destination: { page: "My Learning", courseId: course.id, moduleId: courseModule.id }, icon: "module" });
      for (const lesson of courseModule.lessons) {
        results.push({ key: `lesson:${course.id}:${lesson.id}`, title: lesson.title, category: "Lesson", context: `${course.title} · ${courseModule.title}`, searchText: `${lesson.title} ${lesson.summary} ${lesson.sections.map((section) => `${section.heading} ${section.body}`).join(" ")} ${lesson.resources.map((resource) => resource.title).join(" ")} ${course.title} ${courseModule.title}`, destination: { page: "My Learning", courseId: course.id, moduleId: courseModule.id, lessonId: lesson.id }, icon: "lesson" });
        for (const resource of lesson.resources) {
          results.push({ key: `resource:${course.id}:${lesson.id}:${resource.url}`, title: resource.title, category: "Study material", context: `${course.title} · ${courseModule.title} · ${lesson.title}`, searchText: `${resource.title} ${course.title} ${courseModule.title} ${lesson.title} ${resource.kind} study material pdf`, destination: { page: "My Learning", courseId: course.id, moduleId: courseModule.id, lessonId: lesson.id }, icon: "resource" });
        }
      }
    }
  }
  return results;
}

function ResultIcon({ kind }: { kind: Result["icon"] }) {
  if (kind === "course") return <GraduationCap size={17} />;
  if (kind === "module") return <Layers3 size={17} />;
  if (kind === "lesson") return <BookOpen size={17} />;
  if (kind === "resource") return <ArrowDownToLine size={17} />;
  return <Search size={17} />;
}

export default function GlobalSearch({ courses, onSelect }: { courses: LearningCourse[]; onSelect: (destination: SearchDestination) => void }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);
  const results = useMemo(() => buildResults(courses), [courses]);
  const matches = useMemo(() => {
    const term = query.trim().toLocaleLowerCase();
    if (!term) return results.filter((result) => result.category === "Feature").slice(0, 5);
    const terms = term.split(/\s+/).filter(Boolean);
    return results.filter((result) => {
      const text = `${result.title} ${result.category} ${result.context} ${result.searchText}`.toLocaleLowerCase();
      return terms.every((part) => text.includes(part));
    }).slice(0, 8);
  }, [query, results]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen(true);
        requestAnimationFrame(() => (window.matchMedia("(max-width: 639px)").matches ? mobileInputRef.current : inputRef.current)?.focus());
      } else if (event.key === "Escape") {
        setOpen(false);
        inputRef.current?.blur();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  function choose(result: Result) {
    onSelect(result.destination);
    setQuery("");
    setOpen(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => matches.length ? (index + 1) % matches.length : 0);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => matches.length ? (index - 1 + matches.length) % matches.length : 0);
    } else if (event.key === "Enter" && open && matches[activeIndex]) {
      event.preventDefault();
      choose(matches[activeIndex]);
    }
  }

  const suggestions = query ? matches : matches.filter((result) => result.title === "My Learning" || result.title === "AI Tutor");
  return <div ref={rootRef} className="relative w-10 shrink-0 sm:w-full sm:max-w-[min(40vw,300px)] lg:max-w-md">
    <button type="button" onClick={() => { setOpen(true); requestAnimationFrame(() => mobileInputRef.current?.focus()); }} aria-label="Search courses, lessons, topics and features" className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 sm:hidden"><Search size={17} /></button>
    <label className="hidden h-10 items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-slate-400 transition focus-within:border-indigo-300 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-100 sm:flex"><Search size={16} className="shrink-0" /><input ref={inputRef} value={query} onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); setOpen(true); }} onKeyDown={handleKeyDown} role="combobox" aria-expanded={open} aria-controls="global-search-results" aria-autocomplete="list" placeholder="Search courses, lessons, topics and features..." className="min-w-0 flex-1 bg-transparent text-xs text-slate-800 outline-none placeholder:text-slate-400" /><kbd className="hidden items-center gap-1 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-400 md:inline-flex"><Command size={10} /> K</kbd></label>
    {open && <div id="global-search-results" role="listbox" className="fixed left-3 right-3 top-[80px] z-50 max-h-[min(70vh,520px)] w-auto overflow-y-auto sm:absolute sm:left-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[min(92vw,460px)] rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_18px_48px_rgba(23,27,50,.16)]"><label className="mb-2 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 sm:hidden"><Search size={15} className="shrink-0 text-slate-400" /><input ref={mobileInputRef} value={query} onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setActiveIndex(0); setOpen(true); }} onKeyDown={handleKeyDown} placeholder="Search courses, lessons, topics and features..." aria-label="Search courses, lessons, topics and features" className="w-full bg-transparent text-sm text-slate-800 outline-none placeholder:text-slate-400" /></label>{suggestions.length ? <><p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[.14em] text-slate-400">{query ? "Search results" : "Quick access"}</p>{suggestions.map((result, index) => <button key={result.key} type="button" role="option" aria-selected={index === activeIndex} onMouseEnter={() => setActiveIndex(index)} onClick={() => choose(result)} className={`flex w-full items-start gap-3 rounded-xl px-3 py-3 text-left transition ${index === activeIndex ? "bg-indigo-50" : "hover:bg-slate-50"}`}><span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${result.category === "Feature" ? "bg-white text-indigo-700" : "bg-slate-100 text-slate-600"}`}>{result.category === "Feature" ? <FeatureIcon title={result.title} /> : <ResultIcon kind={result.icon} />}</span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-3"><span className="truncate text-sm font-semibold text-slate-900">{result.title}</span><span className="shrink-0 text-[10px] font-medium text-slate-400">{result.category}</span></span><span className="mt-1 block truncate text-xs text-slate-500">{result.context}</span></span></button>)}</> : <div className="px-4 py-8 text-center"><Search className="mx-auto text-slate-300" size={24} /><p className="mt-3 text-sm font-semibold text-slate-700">No matching courses or features</p><p className="mt-1 text-xs text-slate-500">Try another course, lesson, topic or feature.</p></div>}<div className="mt-1 flex items-center justify-between border-t border-slate-100 px-3 pt-2 text-[10px] text-slate-400"><span>Use ↑ ↓ to move · Enter to open</span><span>Esc to close</span></div></div>}
  </div>;
}

function FeatureIcon({ title }: { title: string }) {
  if (title === "AI Tutor") return <Bot size={17} />;
  if (title === "Practice & Quizzes") return <ClipboardList size={17} />;
  if (title === "Achievements") return <Trophy size={17} />;
  if (title === "Settings") return <Settings size={17} />;
  if (title === "Overview") return <Home size={17} />;
  return <GraduationCap size={17} />;
}
