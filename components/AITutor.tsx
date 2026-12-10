"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bot,
  BookOpen,
  Lightbulb,
  LoaderCircle,
  MessageCircle,
  RotateCcw,
  Send,
  Sparkles,
  UserRound,
} from "lucide-react";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type AITutorProps = {
  language: string;
};

const suggestions = [
  "Explain photosynthesis in simple words",
  "Help me solve 12 × 8 step by step",
  "Teach me five useful English words",
  "Give me a short science quiz",
];

const welcomeMessage: ChatMessage = {
  role: "assistant",
  content:
    "Hello, learner! 👋 I'm your EduBridge AI tutor. Ask me anything about your studies. I'll explain it step by step, use simple examples, and help you understand. What shall we learn today?",
};

export default function AITutor({ language }: AITutorProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([welcomeMessage]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(rawText: string) {
    const question = rawText.trim();
    if (!question || loading) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: "user", content: question },
    ];
    setMessages(nextMessages);
    setDraft("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages.slice(-10), language }),
      });

      const data: { reply?: string; error?: string } = await response.json();
      if (!response.ok || !data.reply) {
        throw new Error(data.error || "The tutor could not answer. Please try again.");
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.reply as string },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Unable to connect to the tutor. Check your internet connection and try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function startNewChat() {
    setMessages([welcomeMessage]);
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

      <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
              <Bot size={23} />
            </div>
            <div>
              <h3 className="font-bold text-slate-900">EduBridge AI Tutor</h3>
              <p className="text-xs text-emerald-600">
                <span className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-500" />
                Ready to help · {language}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={startNewChat}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-500 hover:bg-slate-50 disabled:opacity-50"
          >
            <RotateCcw size={14} /> New chat
          </button>
        </div>

        <div
          className="h-[430px] space-y-5 overflow-y-auto bg-[#fafbff] p-5 md:p-7"
          aria-live="polite"
          aria-label="Chat messages"
        >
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
                    type="button"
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
              maxLength={3000}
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
            AI can make mistakes. Verify important academic information. Do not share private personal details.
          </p>
        </div>
      </section>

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
      <div className="sr-only" aria-label="Tutor status">
        <MessageCircle />
      </div>
    </div>
  );
}
