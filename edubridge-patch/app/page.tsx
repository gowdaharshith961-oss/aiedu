"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Home,
  BookOpen,
  Bot,
  ClipboardList,
  Trophy,
  Settings,
  Search,
  Bell,
  ArrowRight,
  Play,
  Clock3,
  Flame,
  Target,
  Users,
  Globe2,
  Menu,
  X,
  Send,
  Sparkles,
  CheckCircle2,
  GraduationCap,
  Lightbulb,
  MessageCircle,
  Download,
  BookMarked,
  UserRound,
  LoaderCircle,
  RotateCcw,
} from "lucide-react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const courses = [
  {
    title: "Mathematics",
    subtitle: "Build strong foundations",
    lessons: "12 lessons",
    progress: 68,
    color: "bg-blue-100 text-blue-700",
    icon: Target,
  },
  {
    title: "Science",
    subtitle: "Explore the world around you",
    lessons: "16 lessons",
    progress: 42,
    color: "bg-emerald-100 text-emerald-700",
    icon: Lightbulb,
  },
  {
    title: "English",
    subtitle: "Improve reading and writing",
    lessons: "10 lessons",
    progress: 85,
    color: "bg-orange-100 text-orange-700",
    icon: BookOpen,
  },
];

const navigation = [
  { name: "Overview", icon: Home },
  { name: "My Learning", icon: BookMarked },
  { name: "AI Tutor", icon: Bot },
  { name: "Practice & Quizzes", icon: ClipboardList },
  { name: "Achievements", icon: Trophy },
  { name: "Settings", icon: Settings },
];

const suggestions = [
  "Explain photosynthesis in simple words",
  "Help me solve 12 × 8",
  "Teach me five English words",
  "Give me a science quiz",
];

function AITutorPanel({ language }: { language: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content:
        "Hello, learner! 👋 I'm your EduBridge AI tutor. Ask me anything about your studies. I'll explain it step by step and help you understand. What shall we learn today?",
    },
  ]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const question = text.trim();
    if (!question || loading) return;

    const updatedMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: question },
    ];

    setMessages(updatedMessages);
    setDraft("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages.slice(-10),
          language,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Something went wrong. Please try again.");
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.reply },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Unable to connect to the AI tutor. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function startNewChat() {
    setMessages([
      {
        role: "assistant",
        content: "Hello again! What would you like to learn today?",
      },
    ]);
    setDraft("");
  }

  return (
    <div className="mx-auto max-w-[1100px] p-5 md:p-9">
      <div className="mb-7">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
          <Sparkles size={17} /> YOUR PERSONAL AI TEACHER
        </div>
        <h2 className="text-3xl font-extrabold text-slate-900">
          Meet your learning buddy.
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          No question is too small. Learn at your own pace.
        </p>
      </div>

      <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
              <Bot size={23} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">EduBridge AI Tutor</h3>
              <p className="text-xs text-emerald-600">
                <span className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-500" />
                Ready to help you learn
              </p>
            </div>
          </div>
          <button
            onClick={startNewChat}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-500 hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw size={14} /> New chat
          </button>
        </div>

        <div className="h-[430px] space-y-5 overflow-y-auto bg-[#fafbff] p-5 md:p-7">
          {messages.map((message, index) => (
            <div
              key={`${index}-${message.role}`}
              className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                  message.role === "user"
                    ? "bg-slate-200 text-slate-700"
                    : "bg-indigo-100 text-indigo-700"
                }`}
              >
                {message.role === "user" ? <UserRound size={18} /> : <Bot size={19} />}
              </div>
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-7 ${
                  message.role === "user"
                    ? "rounded-tr-sm bg-indigo-600 text-white"
                    : "rounded-tl-sm border border-slate-200 bg-white text-slate-700"
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex items-center gap-3 text-sm text-slate-500">
              <Bot size={20} className="text-indigo-600" />
              <LoaderCircle size={17} className="animate-spin" />
              Your tutor is thinking...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-slate-100 bg-white p-5">
          {messages.length === 1 && (
            <div className="mb-5">
              <p className="mb-3 text-xs font-bold text-slate-500">TRY ASKING</p>
              <div className="flex flex-wrap gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => void sendMessage(suggestion)}
                    disabled={loading}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-600 transition hover:border-indigo-300 hover:bg-indigo-50 disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              void sendMessage(draft);
            }}
            className="flex items-end gap-3"
          >
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  void sendMessage(draft);
                }
              }}
              placeholder="Ask me anything about your studies..."
              rows={2}
              className="min-w-0 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
            />
            <button
              type="submit"
              disabled={loading || !draft.trim()}
              aria-label="Send message"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={19} />
            </button>
          </form>
          <p className="mt-3 text-center text-[10px] text-slate-400">
            AI can make mistakes. Verify important academic information.
          </p>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <BookOpen className="text-indigo-600" size={23} />
          <div>
            <p className="text-sm font-bold">Learn anything</p>
            <p className="text-xs text-slate-400">Ask questions without hesitation.</p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
          <Lightbulb className="text-orange-500" size={23} />
          <div>
            <p className="text-sm font-bold">Understand better</p>
            <p className="text-xs text-slate-400">Simple explanations and examples.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [active, setActive] = useState("Overview");
  const [query, setQuery] = useState("");
  const [language, setLanguage] = useState("English");
  const [mobileMenu, setMobileMenu] = useState(false);

  const filteredCourses = useMemo(
    () => courses.filter((course) => course.title.toLowerCase().includes(query.toLowerCase())),
    [query]
  );

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-slate-800">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="hidden w-[250px] shrink-0 flex-col border-r border-slate-200 bg-white px-5 py-7 lg:flex">
          <div className="mb-12 flex items-center gap-3 px-2">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-white">
              <GraduationCap size={25} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">
                EduBridge<span className="text-indigo-600"> AI</span>
              </h1>
              <p className="text-[11px] text-slate-400">Learning without limits</p>
            </div>
          </div>

          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
            Learning space
          </p>
          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.name}
                  onClick={() => setActive(item.name)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${
                    active === item.name
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                  {item.name === "AI Tutor" && (
                    <span className="ml-auto rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-bold text-emerald-700">
                      AI
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="mt-auto rounded-2xl bg-indigo-600 p-4 text-white">
            <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
              <Sparkles size={19} />
            </div>
            <p className="text-sm font-bold">Every learner matters.</p>
            <p className="mt-1 text-xs leading-5 text-indigo-100">
              Keep learning, one small step at a time.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-semibold">
              <Globe2 size={14} /> Education for everyone
            </div>
          </div>
        </aside>

        <section className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-5 backdrop-blur md:px-9">
            <div className="flex items-center gap-3">
              <button
                className="rounded-lg p-2 hover:bg-slate-100 lg:hidden"
                onClick={() => setMobileMenu(!mobileMenu)}
                aria-label="Toggle menu"
              >
                {mobileMenu ? <X size={22} /> : <Menu size={22} />}
              </button>
              <div>
                <p className="text-xs text-slate-400">Student workspace</p>
                <p className="text-sm font-bold">{active}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 sm:flex">
                <Search size={16} className="text-slate-400" />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search subjects..."
                  className="w-32 bg-transparent text-xs outline-none md:w-40"
                />
              </div>
              <select
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                className="max-w-[105px] rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs outline-none"
                aria-label="Select language"
              >
                <option>English</option>
                <option>ಕನ್ನಡ</option>
                <option>हिन्दी</option>
              </select>
              <button
                aria-label="Notifications"
                className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
              >
                <Bell size={17} />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500" />
              </button>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-extrabold text-indigo-700">
                S
              </div>
            </div>
          </header>

          {mobileMenu && (
            <div className="absolute left-0 right-0 z-30 border-b border-slate-200 bg-white p-4 shadow-lg lg:hidden">
              {navigation.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    onClick={() => {
                      setActive(item.name);
                      setMobileMenu(false);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm hover:bg-indigo-50"
                  >
                    <Icon size={18} /> {item.name}
                  </button>
                );
              })}
            </div>
          )}

          {active === "AI Tutor" ? (
            <AITutorPanel language={language} />
          ) : (
            <div className="mx-auto max-w-[1350px] p-5 md:p-9">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="mb-2 text-sm font-medium text-indigo-600">
                    WELCOME BACK, LEARNER 👋
                  </p>
                  <h2 className="text-3xl font-extrabold tracking-tight text-slate-900 md:text-4xl">
                    Your journey starts here.
                  </h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Learn at your own pace. Your future is full of possibilities.
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-500">
                  <Globe2 size={15} /> Learning language: {language}
                </div>
              </div>

              <div className="relative mb-8 overflow-hidden rounded-[25px] bg-indigo-700 p-7 text-white md:p-10">
                <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/5" />
                <div className="absolute -bottom-32 right-48 h-72 w-72 rounded-full bg-indigo-500/40" />
                <div className="relative z-10 max-w-xl">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium">
                    <Sparkles size={14} /> YOUR PERSONAL LEARNING SPACE
                  </div>
                  <h3 className="text-2xl font-extrabold leading-tight md:text-3xl">
                    Small steps today.<br />Big achievements tomorrow.
                  </h3>
                  <p className="mt-3 max-w-md text-sm leading-6 text-indigo-100">
                    Explore subjects, practice new skills, and get help whenever you need it. Learning belongs to everyone.
                  </p>
                  <button
                    onClick={() => setActive("My Learning")}
                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
                  >
                    Continue learning <ArrowRight size={17} />
                  </button>
                </div>
              </div>

              <div className="mb-9 grid grid-cols-2 gap-4 xl:grid-cols-4">
                {[
                  { label: "Lessons completed", value: "24", note: "Keep going!", icon: BookOpen, style: "bg-blue-50 text-blue-700" },
                  { label: "Learning streak", value: "5 days", note: "Great consistency", icon: Flame, style: "bg-orange-50 text-orange-600" },
                  { label: "Study time", value: "8.5 hrs", note: "This week", icon: Clock3, style: "bg-emerald-50 text-emerald-700" },
                  { label: "Quiz average", value: "82%", note: "You're improving", icon: Trophy, style: "bg-violet-50 text-violet-700" },
                ].map((stat) => {
                  const Icon = stat.icon;
                  return (
                    <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5">
                      <div className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl ${stat.style}`}>
                        <Icon size={20} />
                      </div>
                      <p className="text-2xl font-extrabold text-slate-900">{stat.value}</p>
                      <p className="mt-1 text-xs font-semibold text-slate-600">{stat.label}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{stat.note}</p>
                    </div>
                  );
                })}
              </div>

              <div className="grid gap-8 xl:grid-cols-[1fr_330px]">
                <div>
                  <div className="mb-5 flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">Your subjects</h3>
                      <p className="mt-1 text-xs text-slate-400">Pick up where you left off.</p>
                    </div>
                    <button
                      onClick={() => setActive("My Learning")}
                      className="flex items-center gap-1 text-xs font-bold text-indigo-600"
                    >
                      View all <ArrowRight size={15} />
                    </button>
                  </div>
                  <div className="space-y-4">
                    {filteredCourses.map((course) => {
                      const Icon = course.icon;
                      return (
                        <div key={course.title} className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-sm">
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                              <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${course.color}`}>
                                <Icon size={23} />
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900">{course.title}</h4>
                                <p className="mt-1 text-xs text-slate-400">{course.subtitle}</p>
                              </div>
                            </div>
                            <span className="text-xs text-slate-400">{course.lessons}</span>
                          </div>
                          <div className="mt-5 flex items-center justify-between text-xs">
                            <span className="text-slate-500">Course progress</span>
                            <span className="font-bold text-indigo-700">{course.progress}%</span>
                          </div>
                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
                            <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: `${course.progress}%` }} />
                          </div>
                          <button
                            onClick={() => setActive("My Learning")}
                            className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-indigo-600 hover:text-indigo-800"
                          >
                            <Play size={13} /> Continue course
                          </button>
                        </div>
                      );
                    })}
                    {filteredCourses.length === 0 && (
                      <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-400">
                        No subjects match your search.
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="rounded-2xl border border-indigo-100 bg-white p-5">
                    <div className="mb-4 flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                        <Bot size={23} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900">AI Learning Buddy</h3>
                        <p className="text-[11px] text-emerald-600">Your personal study companion</p>
                      </div>
                    </div>
                    <p className="text-xs leading-6 text-slate-500">
                      Confused about a topic? Ask questions and learn through simple explanations and examples.
                    </p>
                    <button
                      onClick={() => setActive("AI Tutor")}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-xs font-bold text-white hover:bg-indigo-700"
                    >
                      <MessageCircle size={15} /> Ask your AI tutor
                    </button>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-bold text-slate-900">Daily learning goal</h3>
                      <Target size={19} className="text-emerald-600" />
                    </div>
                    <div className="flex items-end gap-2">
                      <span className="text-3xl font-extrabold text-slate-900">25</span>
                      <span className="pb-1 text-xs text-slate-400">/ 30 minutes</span>
                    </div>
                    <div className="mt-4 h-2 rounded-full bg-slate-100">
                      <div className="h-full w-[83%] rounded-full bg-emerald-500" />
                    </div>
                    <p className="mt-3 text-xs text-slate-500">
                      <CheckCircle2 size={14} className="mr-1 inline text-emerald-600" />
                      Almost there! 5 more minutes.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-emerald-50 p-5">
                    <div className="flex items-center gap-2 text-emerald-800">
                      <Download size={19} />
                      <h3 className="text-sm font-bold">Learn anywhere</h3>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-emerald-700">
                      Access saved lessons even when your internet connection is unavailable.
                    </p>
                    <button
                      onClick={() => setActive("My Learning")}
                      className="mt-3 text-xs font-bold text-emerald-800"
                    >
                      Explore learning resources →
                    </button>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center gap-2">
                      <Users size={19} className="text-violet-600" />
                      <h3 className="text-sm font-bold">Learning together</h3>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-slate-500">
                      Teachers and mentors can help guide your educational journey.
                    </p>
                  </div>
                </div>
              </div>

              <footer className="mt-12 border-t border-slate-200 py-6 text-center text-xs text-slate-400">
                EduBridge AI · Breaking barriers through education.
                <br />
                <span className="mt-1 inline-block">Built for every learner, everywhere.</span>
              </footer>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
