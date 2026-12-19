"use client";

import { ArrowLeft, ChevronRight, Home } from "lucide-react";
import type { LearningCourse, LearningLesson, LearningModule } from "../lib/learning-catalog";

export type WorkspacePage = "Overview" | "My Learning" | "AI Tutor" | "Practice & Quizzes" | "Achievements" | "Settings";

type Crumb = { label: string; onClick?: () => void };

export default function AppNavigation({ page, course, module, lesson, onBack, onNavigate, onOpenCourse, onOpenModule }: {
  page: WorkspacePage;
  course: LearningCourse | null;
  module: LearningModule | null;
  lesson: LearningLesson | null;
  onBack: () => void;
  onNavigate: (page: WorkspacePage) => void;
  onOpenCourse: (courseId: string) => void;
  onOpenModule: (courseId: string, moduleId: string) => void;
}) {
  const crumbs: Crumb[] = [{ label: "Workspace", onClick: () => onNavigate("Overview") }];
  if (page !== "Overview") crumbs.push({ label: page, onClick: page === "My Learning" && course ? () => onNavigate("My Learning") : undefined });
  if (course) {
    crumbs.push({ label: course.title, onClick: module || lesson ? () => onOpenCourse(course.id) : undefined });
    if (module && lesson) crumbs.push({ label: module.title, onClick: () => onOpenModule(course.id, module.id) });
    if (lesson) crumbs.push({ label: lesson.title });
  }
  const hasBack = page !== "Overview" || course !== null;

  return <nav aria-label="Breadcrumb" className="flex items-center gap-3 border-b border-slate-200 bg-white/80 px-4 py-2.5 sm:px-8 lg:px-10">
    <button type="button" onClick={onBack} disabled={!hasBack} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700 disabled:pointer-events-none disabled:opacity-0"><ArrowLeft size={15} /> <span className="hidden sm:inline">Back</span></button>
    <span className="h-4 w-px shrink-0 bg-slate-200" />
    <ol className="flex min-w-0 items-center gap-1 overflow-x-auto text-xs text-slate-500">{crumbs.map((crumb, index) => <li key={`${crumb.label}-${index}`} className="flex shrink-0 items-center gap-1"><span className="text-slate-300">{index > 0 && <ChevronRight size={13} />}</span>{crumb.onClick ? <button type="button" onClick={crumb.onClick} className="inline-flex max-w-40 items-center gap-1 truncate hover:text-indigo-700">{index === 0 && <Home size={12} />}{crumb.label}</button> : <span aria-current="page" className={`max-w-48 truncate ${index === crumbs.length - 1 ? "font-semibold text-slate-800" : ""}`}>{crumb.label}</span>}</li>)}</ol>
  </nav>;
}
