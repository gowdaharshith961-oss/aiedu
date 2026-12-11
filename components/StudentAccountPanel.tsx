"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { onAuthStateChanged, signInWithCustomToken, signOut, type User } from "firebase/auth";
import { ArrowLeft, BookOpen, LoaderCircle, LogOut, ShieldCheck, UserRound } from "lucide-react";
import { firebaseAuth, isFirebaseConfigured } from "../lib/firebase-client";

type StudentProfile = {
  username: string;
  displayName: string;
  email: string;
  phone: string;
  profileComplete: boolean;
};
type QuizAttempt = { id: string; subject: string; score: number; total: number; percentage: number; createdAt?: string | null };

export default function StudentAccountPanel() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [mode, setMode] = useState<"register" | "login">("register");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [completed, setCompleted] = useState<string[]>([]);
  const [attempts, setAttempts] = useState<QuizAttempt[]>([]);
  const [averageScore, setAverageScore] = useState(0);

  const loadStudentData = useCallback(async (nextUser: User) => {
    const token = await nextUser.getIdToken();
    const [profileResponse, progressResponse] = await Promise.all([
      fetch("/api/profile", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
      fetch("/api/progress", { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
    ]);
    if (profileResponse.ok) {
      const profileData = await profileResponse.json();
      setProfile(profileData.profile ?? null);
      setDisplayName(profileData.profile?.displayName ?? "");
      setEmail(profileData.profile?.email ?? "");
      setPhone(profileData.profile?.phone ?? "");
    }
    if (progressResponse.ok) {
      const progress = await progressResponse.json();
      setCompleted(Array.isArray(progress.completedLessonIds) ? progress.completedLessonIds : []);
      setAttempts(Array.isArray(progress.quizAttempts) ? progress.quizAttempts : []);
      setAverageScore(Number(progress.summary?.averageScore) || 0);
    }
  }, []);

  useEffect(() => {
    if (!firebaseAuth) { setLoadingProfile(false); return; }
    return onAuthStateChanged(firebaseAuth, async (nextUser) => {
      setUser(nextUser);
      setError("");
      if (!nextUser) {
        setProfile(null); setCompleted([]); setAttempts([]); setAverageScore(0); setLoadingProfile(false);
        return;
      }
      setLoadingProfile(true);
      try { await loadStudentData(nextUser); }
      catch (caught) { setError(caught instanceof Error ? caught.message : "Could not load your student profile."); }
      finally { setLoadingProfile(false); }
    });
  }, [loadStudentData]);

  async function submitCredentials(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!firebaseAuth) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const normalizedUsername = username.trim().toLowerCase();
      const response = await fetch(mode === "register" ? "/api/auth/register" : "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: normalizedUsername, password }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.customToken !== "string") throw new Error(data.error || "Could not sign in. Please try again.");
      await signInWithCustomToken(firebaseAuth, data.customToken);
      setUsername(normalizedUsername);
      setPassword("");
      if (!data.needsProfile) {
        window.location.replace("/");
        return;
      }
      setNotice("Account created. Complete your learner profile below.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to complete your account request.");
    } finally { setBusy(false); }
  }

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    setBusy(true); setError(""); setNotice("");
    try {
      const token = await user.getIdToken();
      const response = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ displayName, email, phone }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Could not save your profile.");
      await loadStudentData(user);
      setNotice("Your learner profile has been saved. Opening your learning space…");
      window.location.replace("/");
    } catch (caught) { setError(caught instanceof Error ? caught.message : "Could not save your profile."); }
    finally { setBusy(false); }
  }

  async function logout() {
    if (!firebaseAuth) return;
    setBusy(true);
    try { await signOut(firebaseAuth); setNotice("You have been signed out."); }
    catch { setError("Could not sign out. Please try again."); }
    finally { setBusy(false); }
  }

  if (!isFirebaseConfigured || !firebaseAuth) {
    return <main className="mx-auto max-w-2xl p-6 md:p-10"><Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700"><ArrowLeft size={16}/> Back to learning</Link><div className="rounded-3xl border border-amber-200 bg-white p-7 shadow-sm"><ShieldCheck className="mb-4 text-amber-600" size={30}/><h1 className="text-2xl font-extrabold text-slate-900">Student accounts need Firebase setup</h1><p className="mt-3 text-sm leading-6 text-slate-600">The username login is ready in the code, but Firebase is not configured for this deployment yet. Follow <strong>FIREBASE_SETUP.md</strong> and add the required Firebase settings before deploying.</p></div></main>;
  }

  if (loadingProfile && user) return <main className="mx-auto max-w-2xl p-8 text-center text-sm text-slate-500"><LoaderCircle className="mx-auto mb-3 animate-spin"/> Loading your learner profile…</main>;

  return (
    <main className="mx-auto max-w-4xl p-6 md:p-10">
      <Link href="/" className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700"><ArrowLeft size={16}/> Back to learning</Link>
      <div className="grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
        <section className="rounded-3xl bg-indigo-700 p-7 text-white">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15"><UserRound size={25}/></div>
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-200">EduBridge AI</p>
          <h1 className="mt-3 text-2xl font-extrabold">Your learning, saved wherever you go.</h1>
          <p className="mt-3 text-sm leading-6 text-indigo-100">Create an account using only a username and password. Your name completes your learner profile. Email and phone are optional.</p>
          {user && <div className="mt-6 rounded-2xl bg-white/10 p-4"><p className="text-xs text-indigo-100">Signed in as</p><p className="mt-1 font-semibold">{profile?.displayName || "Profile not completed"}</p><p className="mt-1 text-xs text-indigo-100">@{profile?.username || username}</p><button onClick={() => void logout()} disabled={busy} className="mt-4 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-indigo-700"><LogOut size={14}/> Sign out</button></div>}
        </section>
        <section className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm">
          {!user ? (
            <>
              <div className="mb-5 flex rounded-xl bg-slate-100 p-1"><button type="button" onClick={() => { setMode("register"); setError(""); setNotice(""); }} className={`flex-1 rounded-lg py-2 text-sm font-bold ${mode === "register" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500"}`}>Create account</button><button type="button" onClick={() => { setMode("login"); setError(""); setNotice(""); }} className={`flex-1 rounded-lg py-2 text-sm font-bold ${mode === "login" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-500"}`}>Log in</button></div>
              <h2 className="text-xl font-extrabold text-slate-900">{mode === "register" ? "Create your student account" : "Welcome back"}</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">No email or phone number is needed to create or access your account.</p>
              <form onSubmit={submitCredentials} className="mt-5 space-y-4">
                <div><label className="mb-1 block text-xs font-semibold text-slate-600">Username</label><input value={username} onChange={(event) => setUsername(event.target.value)} required minLength={3} maxLength={20} autoCapitalize="none" autoComplete="username" pattern="[A-Za-z0-9._-]{3,20}" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400" placeholder="e.g. learner123"/><p className="mt-1 text-[10px] text-slate-400">3–20 characters: letters, numbers, dot, underscore or hyphen.</p></div>
                <div><label className="mb-1 block text-xs font-semibold text-slate-600">Password</label><input type="password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} maxLength={128} autoComplete={mode === "register" ? "new-password" : "current-password"} className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400" placeholder="At least 8 characters"/></div>
                {error && <p className="rounded-xl bg-rose-50 p-3 text-xs leading-5 text-rose-700">{error}</p>}
                {notice && <p className="rounded-xl bg-emerald-50 p-3 text-xs leading-5 text-emerald-700">{notice}</p>}
                <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50">{busy ? <LoaderCircle size={17} className="animate-spin"/> : null}{busy ? "Please wait…" : mode === "register" ? "Create account" : "Log in"}</button>
              </form>
              <p className="mt-4 text-[11px] leading-5 text-amber-700">Important: because email is optional, password recovery by email is not available. Keep your username and password safe.</p>
            </>
          ) : profile?.profileComplete !== true ? (
            <>
              <h2 className="text-xl font-extrabold text-slate-900">Complete your learner profile</h2>
              <p className="mt-1 text-xs leading-5 text-slate-500">Your account is created. Add your name to finish setup. Email and phone are optional.</p>
              <form onSubmit={saveProfile} className="mt-5 space-y-4">
                <div><label className="mb-1 block text-xs font-semibold text-slate-600">Your name <span className="text-rose-600">*</span></label><input value={displayName} onChange={(event) => setDisplayName(event.target.value)} required minLength={2} maxLength={80} autoComplete="name" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400" placeholder="Enter your name"/></div>
                <div><label className="mb-1 block text-xs font-semibold text-slate-600">Email address (optional)</label><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} maxLength={254} autoComplete="email" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400" placeholder="you@example.com"/></div>
                <div><label className="mb-1 block text-xs font-semibold text-slate-600">Phone number (optional)</label><input type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} maxLength={24} autoComplete="tel" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-400" placeholder="+91…"/></div>
                {error && <p className="rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</p>}
                <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50">{busy ? <LoaderCircle size={17} className="animate-spin"/> : null}Save profile</button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-xl font-extrabold text-slate-900">Your learning record</h2>
              <p className="mt-1 text-xs text-slate-500">Welcome, {profile.displayName}. Your progress is stored in your student account.</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-indigo-50 p-4"><BookOpen className="mb-2 text-indigo-700"/><p className="text-2xl font-extrabold text-slate-900">{completed.length}</p><p className="text-xs text-slate-500">Lessons completed</p></div>
                <div className="rounded-2xl bg-emerald-50 p-4"><p className="mb-2 text-emerald-700 text-lg font-bold">%</p><p className="text-2xl font-extrabold text-slate-900">{averageScore}%</p><p className="text-xs text-slate-500">Average quiz score</p></div>
              </div>
              <h3 className="mb-3 mt-6 font-bold text-slate-900">Recent quiz attempts</h3>
              {attempts.length ? <div className="space-y-2">{attempts.slice(0, 8).map((item) => <div key={item.id} className="flex items-center justify-between rounded-xl border border-slate-100 p-3 text-sm"><span className="text-slate-600 capitalize">{item.subject}</span><strong className="text-indigo-700">{item.score}/{item.total} · {item.percentage}%</strong></div>)}</div> : <p className="text-sm text-slate-400">Your quiz results will appear here after your first quiz.</p>}
              {notice && <p className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-700">{notice}</p>}
            </>
          )}
        </section>
      </div>
      <p className="mt-5 text-center text-xs text-slate-500">Administrator? <Link href="/?admin=1" className="font-semibold text-indigo-700 hover:underline">Sign in here</Link>.</p>
      <p className="mt-5 text-center text-[11px] text-slate-400">Student passwords are hashed server-side and are never visible to administrators. Admins can see learning activity, scores and profile details the student chooses to provide.</p>
    </main>
  );
}
