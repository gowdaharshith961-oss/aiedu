"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { onAuthStateChanged, signInWithCustomToken, signOut, type User } from "firebase/auth";
import { BookOpen, LoaderCircle, LogOut, ShieldCheck, UserRound, Sparkles } from "lucide-react";
import { firebaseAuth, isFirebaseConfigured } from "../lib/firebase-client";

type StudentProfile = {
  username: string;
  displayName: string;
  profileComplete: boolean;
};

type QuizAttempt = {
  id: string;
  subject: string;
  score: number;
  total: number;
  percentage: number;
  createdAt?: string | null;
};

export default function StudentAccountPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [mode, setMode] = useState<"register" | "login">("register");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [completed, setCompleted] = useState<string[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [averageScore, setAverageScore] = useState(0);

  const loadStudentData = useCallback(async (nextUser: User) => {
    const token = await nextUser.getIdToken();
    const headers = { Authorization: `Bearer ${token}` };
    const [profileResponse, progressResponse] = await Promise.all([
      fetch("/api/profile", { headers, cache: "no-store" }),
      fetch("/api/progress", { headers, cache: "no-store" }),
    ]);

    if (profileResponse.ok) {
      const profileData = await profileResponse.json();
      setProfile(profileData.profile ?? null);
    } else {
      throw new Error("Could not load your student profile. Please sign in again.");
    }

    if (progressResponse.ok) {
      const progress = await progressResponse.json();
      setCompleted(Array.isArray(progress.completedLessonIds) ? progress.completedLessonIds : []);
      setAttempts(Array.isArray(progress.quizAttempts) ? progress.quizAttempts : []);
      setAverageScore(Number(progress.summary?.averageScore) || 0);
    }
  }, []);

  useEffect(() => {
    if (!firebaseAuth) {
      setLoadingProfile(false);
      return;
    }

    return onAuthStateChanged(firebaseAuth, async (nextUser) => {
      setUser(nextUser);
      setError("");

      if (!nextUser) {
        setProfile(null);
        setCompleted([]);
        setAttempts([]);
        setAverageScore(0);
        setLoadingProfile(false);
        return;
      }

      setLoadingProfile(true);
      try {
        await loadStudentData(nextUser);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : "Could not load your student profile.");
      } finally {
        setLoadingProfile(false);
      }
    });
  }, [loadStudentData]);

  async function submitCredentials(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!firebaseAuth) return;

    setBusy(true);
    setError("");
    setNotice("");

    try {
      const normalizedUsername = username.trim().toLowerCase();
      const response = await fetch(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: normalizedUsername, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.customToken !== "string") {
        throw new Error(data.error || "Could not sign in. Please try again.");
      }

      await signInWithCustomToken(firebaseAuth, data.customToken);
      setPassword("");
      // Registration and login both go directly to the authenticated application.
      window.location.replace("/");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to complete your account request.");
      setBusy(false);
    }
  }

  async function logout() {
    if (!firebaseAuth) return;
    setBusy(true);
    setError("");
    try {
      await signOut(firebaseAuth);
      setNotice("You have been signed out.");
    } catch {
      setError("Could not sign out. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!isFirebaseConfigured || !firebaseAuth) {
    return (
      <main className="edubridge-auth-scene flex min-h-screen items-center justify-center p-6">
        <div className="edubridge-glass-panel max-w-xl rounded-3xl border p-8">
          <ShieldCheck className="mb-4 text-amber-600" size={30} />
          <h1 className="text-2xl font-extrabold text-slate-900">Student accounts are not configured</h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">Firebase configuration is missing from this deployment. The application administrator needs to check the Firebase environment settings.</p>
          <p className="mt-5 text-sm text-slate-600">Administrator? <Link href="/?admin=1" className="font-semibold text-indigo-700 hover:underline">Sign in here</Link>.</p>
        </div>
      </main>
    );
  }

  if (loadingProfile && user) {
    return (
      <main className="edubridge-auth-scene flex min-h-screen items-center justify-center p-8 text-sm text-slate-600">
        <div className="edubridge-glass-panel flex items-center gap-3 rounded-2xl border px-5 py-4">
          <LoaderCircle className="animate-spin text-indigo-600" size={20} /> Loading your learning record…
        </div>
      </main>
    );
  }

  return (
    <main className="edubridge-auth-scene edubridge-page-enter mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center p-5 md:p-10">
      <div className="mb-6 text-sm font-bold tracking-wide text-indigo-700">
        EduBridge AI <span className="font-normal text-slate-500">· Learning without limits</span>
      </div>

      <div className="grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
        <section className="edubridge-auth-brand flex flex-col justify-center rounded-3xl p-7 text-white md:p-9">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15">
            <UserRound size={25} />
          </div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-200">EduBridge AI</p>
          <h1 className="mt-3 text-3xl font-extrabold leading-tight">Your learning, saved wherever you go.</h1>
          <p className="mt-4 text-sm leading-6 text-indigo-100">Learn at your own pace with your personal AI tutor, interactive quizzes and shared learning library.</p>
          <div className="mt-7 flex items-center gap-2 text-xs font-semibold text-indigo-100">
            <Sparkles size={15} /> Learning without limits
          </div>
          {user && (
            <div className="mt-7 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
              <p className="text-xs text-indigo-100">Signed in as</p>
              <p className="mt-1 font-semibold">{profile?.displayName || profile?.username || username}</p>
              <p className="mt-1 text-xs text-indigo-100">@{profile?.username || username}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/" className="rounded-xl bg-white px-4 py-2 text-xs font-bold text-indigo-700">Open learning app</Link>
                <button type="button" onClick={() => void logout()} disabled={busy} className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">
                  <LogOut size={14} /> Sign out
                </button>
              </div>
            </div>
          )}
        </section>

        <section className="edubridge-glass-panel rounded-3xl border border-white/70 bg-white/90 p-7 shadow-xl md:p-8">
          {!user ? (
            <>
              <div className="mb-6 flex rounded-xl bg-slate-100/90 p-1">
                <button type="button" onClick={() => { setMode("register"); setError(""); setNotice(""); }} className={`flex-1 rounded-lg py-2.5 text-sm font-bold transition ${mode === "register" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>Create account</button>
                <button type="button" onClick={() => { setMode("login"); setError(""); setNotice(""); }} className={`flex-1 rounded-lg py-2.5 text-sm font-bold transition ${mode === "login" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500 hover:text-slate-800"}`}>Log in</button>
              </div>

              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Student access</p>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900">{mode === "register" ? "Create your account" : "Welcome back"}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">Use your username and password to {mode === "register" ? "join" : "continue"} your learning journey.</p>

              <form onSubmit={submitCredentials} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="student-username" className="mb-1.5 block text-xs font-semibold text-slate-700">Username</label>
                  <input id="student-username" name="username" value={username} onChange={(event) => setUsername(event.target.value)} required minLength={3} maxLength={20} autoCapitalize="none" autoComplete="username" pattern="[A-Za-z0-9._-]{3,20}" className="w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3.5 text-sm outline-none transition focus:border-indigo-400" placeholder="Enter your username" />
                  <p className="mt-1.5 text-[10px] text-slate-400">3–20 characters: letters, numbers, dot, underscore or hyphen.</p>
                </div>

                <div>
                  <label htmlFor="student-password" className="mb-1.5 block text-xs font-semibold text-slate-700">Password</label>
                  <input id="student-password" name="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} maxLength={128} autoComplete={mode === "register" ? "new-password" : "current-password"} className="w-full rounded-xl border border-slate-200 bg-white/90 px-4 py-3.5 text-sm outline-none transition focus:border-indigo-400" placeholder="Enter your password" />
                  {mode === "register" && <p className="mt-1.5 text-[10px] text-slate-400">Use at least 8 characters.</p>}
                </div>

                {error && <p role="alert" className="rounded-xl border border-rose-100 bg-rose-50 p-3 text-xs leading-5 text-rose-700">{error}</p>}
                {notice && <p role="status" className="rounded-xl border border-emerald-100 bg-emerald-50 p-3 text-xs leading-5 text-emerald-700">{notice}</p>}

                <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
                  {busy && <LoaderCircle size={17} className="animate-spin" />}
                  {busy ? "Please wait…" : mode === "register" ? "Create account" : "Log in"}
                </button>
              </form>

              <p className="mt-5 text-[11px] leading-5 text-slate-500">Keep your username and password safe. Password recovery is not available without a recovery contact.</p>
            </>
          ) : (
            <>
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Your account</p>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900">Your learning record</h2>
              <p className="mt-2 text-sm text-slate-500">Welcome, {profile?.displayName || profile?.username || username}. Your progress is saved to your student account.</p>

              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-indigo-50 p-4"><BookOpen className="mb-2 text-indigo-700" /><p className="text-2xl font-extrabold text-slate-900">{completed.length}</p><p className="text-xs text-slate-500">Lessons completed</p></div>
                <div className="rounded-2xl bg-emerald-50 p-4"><p className="mb-2 text-lg font-bold text-emerald-700">%</p><p className="text-2xl font-extrabold text-slate-900">{averageScore}%</p><p className="text-xs text-slate-500">Average quiz score</p></div>
              </div>

              <h3 className="mb-3 mt-7 font-bold text-slate-900">Recent quiz attempts</h3>
              {attempts.length ? (
                <div className="space-y-2">{attempts.slice(0, 8).map((item) => <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-100 bg-white/70 p-3 text-sm"><span className="capitalize text-slate-600">{item.subject}</span><strong className="text-indigo-700">{item.score}/{item.total} · {item.percentage}%</strong></div>)}</div>
              ) : <p className="text-sm text-slate-400">Your quiz results will appear here after your first quiz.</p>}
              {notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">{notice}</p>}
              {error && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}
              <Link href="/" className="mt-6 flex w-full items-center justify-center rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white">Continue to learning</Link>
            </>
          )}
        </section>
      </div>

      <p className="mt-6 text-center text-xs text-slate-500">Administrator? <Link href="/?admin=1" className="font-semibold text-indigo-700 hover:underline">Sign in here</Link>.</p>
      <p className="mt-3 text-center text-[11px] text-slate-400">Student passwords are hashed securely and are never visible to administrators.</p>
    </main>
  );
}