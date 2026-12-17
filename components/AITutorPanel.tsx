"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, BookOpen, LoaderCircle, RotateCcw, Send, Sparkles, UserRound } from "lucide-react";
import { getIdToken, type User } from "firebase/auth";
import Link from "next/link";
import { ChatStreamParser } from "../lib/chat-stream";
import MarkdownMessage from "./MarkdownMessage";

type Language = "English" | "ಕನ್ನಡ" | "हिन्दी";
type Subject = "math" | "science" | "english" | "general";
type Message = { role: "user" | "assistant"; content: string };

const subjectOptions: { id: Subject; label: Record<Language, string>; description: Record<Language, string> }[] = [
  { id: "math", label: { English: "Mathematics", "ಕನ್ನಡ": "ಗಣಿತ", "हिन्दी": "गणित" }, description: { English: "Numbers, calculations and problem solving", "ಕನ್ನಡ": "ಸಂಖ್ಯೆಗಳು, ಲೆಕ್ಕಾಚಾರ ಮತ್ತು ಸಮಸ್ಯೆ ಪರಿಹಾರ", "हिन्दी": "संख्याएँ, गणना और समस्या समाधान" } },
  { id: "science", label: { English: "Science", "ಕನ್ನಡ": "ವಿಜ್ಞಾನ", "हिन्दी": "विज्ञान" }, description: { English: "Nature, biology, physics and chemistry", "ಕನ್ನಡ": "ಪ್ರಕೃತಿ, ಜೀವಶಾಸ್ತ್ರ, ಭೌತಶಾಸ್ತ್ರ ಮತ್ತು ರಸಾಯನಶಾಸ್ತ್ರ", "हिन्दी": "प्रकृति, जीवविज्ञान, भौतिकी और रसायन" } },
  { id: "english", label: { English: "English", "ಕನ್ನಡ": "ಇಂಗ್ಲಿಷ್", "हिन्दी": "अंग्रेज़ी" }, description: { English: "Grammar, vocabulary, reading and writing", "ಕನ್ನಡ": "ವ್ಯಾಕರಣ, ಪದಸಂಪತ್ತು, ಓದು ಮತ್ತು ಬರವಣಿಗೆ", "हिन्दी": "व्याकरण, शब्दावली, पढ़ना और लिखना" } },
  { id: "general", label: { English: "General learning", "ಕನ್ನಡ": "ಸಾಮಾನ್ಯ ಕಲಿಕೆ", "हिन्दी": "सामान्य शिक्षा" }, description: { English: "A question that does not fit one subject", "ಕನ್ನಡ": "ನಿರ್ದಿಷ್ಟ ವಿಷಯಕ್ಕೆ ಸೇರದ ಪ್ರಶ್ನೆ", "हिन्दी": "ऐसा प्रश्न जो किसी एक विषय तक सीमित न हो" } },
];

export default function AITutorPanel({ language, studentUser, profileComplete }: { language: Language; studentUser: User | null; profileComplete: boolean }) {
  const [subject, setSubject] = useState<Subject | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [retryQuestion, setRetryQuestion] = useState<string | null>(null);
  const [streamingText, setStreamingText] = useState("");
  const activeRequest = useRef<AbortController | null>(null);

  useEffect(() => () => activeRequest.current?.abort(), []);



  async function sendMessage(text: string, isRetry = false) {
    const question = text.trim();
    if (!question || loading || !subject) return;
    if (!studentUser) { setError("Log in to use the AI Tutor and save this activity to your learner record."); return; }
    const updated = isRetry ? messages : [...messages, { role: "user" as const, content: question }];
    if (!isRetry) setMessages(updated);
    setDraft(""); setLoading(true); setError(""); setStreamingText("");
    setRetryQuestion(null);
    const abortController = new AbortController();
    activeRequest.current = abortController;
    try {
      const token = await getIdToken(studentUser);
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ messages: updated.slice(-10), language, subject }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        const data: unknown = await response.json().catch(() => ({}));
        const message = data && typeof data === "object" && "error" in data && typeof data.error === "string"
          ? data.error
          : "The tutor could not answer. Please try again.";
        const requestId = data && typeof data === "object" && "requestId" in data && typeof data.requestId === "string"
          ? data.requestId
          : response.headers.get("X-Request-ID");
        const code = data && typeof data === "object" && "code" in data && typeof data.code === "string"
          ? data.code
          : "REQUEST_FAILED";
        throw new Error(`${message} (${code}${requestId ? ` · Reference: ${requestId}` : ""})`);
      }
      if (!response.body) throw new Error("The tutor returned an empty response. Please try again.");
      if (!response.headers.get("content-type")?.toLowerCase().includes("text/event-stream")) {
        throw new Error("The tutor returned an unexpected response. Please try again.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      const parser = new ChatStreamParser();
      let streamedReply = "";
      let completed = false;
      const handleEvent = (event: ReturnType<ChatStreamParser["push"]>[number]) => {
        switch (event.type) {
          case "text":
            streamedReply += event.text;
            setStreamingText(streamedReply);
            break;
          case "reset":
            streamedReply = "";
            setStreamingText("");
            break;
          case "done":
            completed = true;
            break;
          case "error":
            throw new Error(`${event.error} (${event.code} · Reference: ${event.requestId})`);
        }
      };

      try {
        while (!completed) {
          const { value, done } = await reader.read();
          if (done) break;
          for (const event of parser.push(decoder.decode(value, { stream: true }))) {
            handleEvent(event);
            if (completed) break;
          }
        }
        if (!completed) {
          for (const event of parser.push(decoder.decode())) handleEvent(event);
          for (const event of parser.finish()) handleEvent(event);
        }
      } catch (streamError) {
        await reader.cancel(streamError);
        throw streamError;
      }
      if (!completed || !streamedReply.trim()) throw new Error("The tutor response ended before it was complete. Please try again.");
      setMessages((current) => [...current, { role: "assistant", content: streamedReply.trim() }]);
      setStreamingText("");
      setRetryQuestion(null);
    } catch (caught) {
      setStreamingText("");
      setError(caught instanceof Error && caught.name === "AbortError"
        ? "Response stopped. You can try again."
        : caught instanceof Error ? caught.message : "Unable to connect. Please try again.");
      setRetryQuestion(question);
    } finally {
      if (activeRequest.current === abortController) activeRequest.current = null;
      setLoading(false);
    }
  }

  const selected = subjectOptions.find((item) => item.id === subject);
  const prompts = subject === "math"
    ? ["Explain fractions with an example", "Help me solve an equation step by step"]
    : subject === "science"
      ? ["Explain photosynthesis in simple words", "What is the difference between mass and weight?"]
      : subject === "english"
        ? ["Teach me five useful English words", "Explain nouns and verbs with examples"]
        : ["Help me make a study timetable", "Explain how to prepare for an exam"];

  return (
    <div className="mx-auto max-w-[1100px] p-5 md:p-9">
      <div className="mb-7"><div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600"><Sparkles size={17}/> YOUR PERSONAL AI TEACHER</div><h2 className="text-3xl font-extrabold text-slate-900">Meet your learning buddy.</h2><p className="mt-2 text-sm text-slate-500">Choose a subject first. Your tutor will focus its explanations on that subject.</p></div>
      {!studentUser ? <section className="rounded-3xl border border-indigo-100 bg-white p-7"><Bot className="mb-3 text-indigo-600" size={30}/><h3 className="text-xl font-extrabold text-slate-900">Sign in to start learning</h3><p className="mt-2 text-sm text-slate-500">Create a student account to use the AI Tutor and keep a personal record of your learning activity.</p><Link href="/account" className="mt-5 inline-flex rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white">Log in or create account</Link></section>
      : !profileComplete ? <section className="rounded-3xl border border-amber-200 bg-white p-7"><Bot className="mb-3 text-amber-600" size={30}/><h3 className="text-xl font-extrabold text-slate-900">Complete your learner profile first</h3><p className="mt-2 text-sm text-slate-500">Add your name to activate the AI Tutor and start saving your learning history. Email and phone are optional.</p><Link href="/account" className="mt-5 inline-flex rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white">Complete profile</Link></section>
      : !subject ? <section className="rounded-3xl border border-slate-200 bg-white p-6 md:p-8"><div className="mb-5 flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700"><Bot size={23}/></div><div><h3 className="font-bold text-slate-900">Which subject would you like help with?</h3><p className="text-xs text-slate-500">Select one to begin your tutoring session.</p></div></div><div className="grid gap-3 sm:grid-cols-2">{subjectOptions.map((item) => <button key={item.id} type="button" onClick={() => { setSubject(item.id); setMessages([]); }} className="rounded-2xl border border-slate-200 p-5 text-left transition hover:border-indigo-300 hover:bg-indigo-50"><div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700"><BookOpen size={20}/></div><p className="font-bold text-slate-900">{item.label[language]}</p><p className="mt-1 text-xs leading-5 text-slate-500">{item.description[language]}</p></button>)}</div></section>
      : <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5"><div className="flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700"><Bot size={23}/></div><div><h3 className="font-bold text-slate-900">EduBridge AI Tutor</h3><p className="text-xs text-emerald-600">● Ready to help · {selected?.label[language]}</p></div></div><div className="flex gap-2"><button type="button" onClick={() => { setMessages([]); setDraft(""); setError(""); setRetryQuestion(null); }} disabled={loading} className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-500 hover:bg-slate-50 disabled:opacity-50"><RotateCcw size={14}/> New chat</button><button type="button" onClick={() => { setSubject(null); setMessages([]); setDraft(""); setError(""); setRetryQuestion(null); }} disabled={loading} className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-indigo-700 hover:bg-indigo-50">Change subject</button></div></div>
        <div className="h-[430px] space-y-5 overflow-y-auto bg-[#fafbff] p-5 md:p-7" aria-live="polite">
          {(messages.length === 0 ? [{ role: "assistant" as const, content: `Hello! I'm ready to help you with ${selected?.label[language]}. Ask a question or try one of the suggestions below.` }] : messages).map((message, index) => <div key={`${index}-${message.role}`} className={`flex gap-3 ${message.role === "user" ? "flex-row-reverse" : "flex-row"}`}><div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${message.role === "user" ? "bg-slate-200 text-slate-700" : "bg-indigo-100 text-indigo-700"}`}>{message.role === "user" ? <UserRound size={18}/> : <Bot size={19}/>}</div><div className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-7 ${message.role === "user" ? "rounded-tr-sm bg-indigo-600 text-white" : "rounded-tl-sm border border-slate-200 bg-white text-slate-700"}`}>{message.role === "assistant" ? <MarkdownMessage content={message.content}/> : <p className="whitespace-pre-wrap">{message.content}</p>}</div></div>)}
          {streamingText && <div className="flex gap-3"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700"><Bot size={19}/></div><div className="max-w-[88%] rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 text-sm leading-7 text-slate-700"><MarkdownMessage content={streamingText}/></div></div>}
          {loading && !streamingText && <div className="flex items-center gap-3 text-sm text-slate-500"><Bot size={20} className="text-indigo-600"/><LoaderCircle size={17} className="animate-spin"/> Your tutor is thinking…</div>}
          {loading && <button type="button" onClick={() => activeRequest.current?.abort()} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50">Stop response</button>}
        </div>
        <div className="border-t border-slate-100 bg-white p-5">{messages.length === 0 && <div className="mb-4 flex flex-wrap gap-2">{prompts.map((prompt) => <button type="button" key={prompt} onClick={() => void sendMessage(prompt)} disabled={loading} className="rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-600 hover:border-indigo-300 hover:bg-indigo-50">{prompt}</button>)}</div>}
          {error && <div role="alert" className="mb-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800"><span className="min-w-0 flex-1">{error}</span>{retryQuestion && <button type="button" disabled={loading} onClick={() => void sendMessage(retryQuestion, true)} className="rounded-lg bg-rose-700 px-3 py-2 font-bold text-white disabled:opacity-50">Try again</button>}</div>}
          <form onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); void sendMessage(draft); }} className="flex items-end gap-3"><textarea value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); void sendMessage(draft); } }} placeholder="Ask a question about this subject…" rows={2} maxLength={2500} className="min-w-0 flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:bg-white"/><button type="submit" disabled={loading || !draft.trim()} aria-label="Send message" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white disabled:opacity-40"><Send size={19}/></button></form>
          <p className="mt-3 text-center text-[10px] text-slate-400">AI can make mistakes. Verify important academic information. Your chat text is not stored in the admin analytics.</p>
        </div>
      </section>}
    </div>
  );
}
