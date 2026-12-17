"use client";

import { useState } from "react";
import { Activity, CheckCircle2, LoaderCircle, RefreshCw, XCircle } from "lucide-react";

type GeminiCheck = {
  model: string;
  ok: boolean;
  status: number | null;
  latencyMs: number;
  message: string;
};
type HealthResult = {
  ok?: boolean;
  error?: string;
  firebase?: { ok: boolean; message: string };
  gemini?: {
    ok: boolean;
    configured?: boolean;
    primaryModel?: string;
    activeModel?: string | null;
    degraded?: boolean;
    message?: string;
    checks?: GeminiCheck[];
  };
};

export default function AdminHealthPanel() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<HealthResult | null>(null);
  const [requestError, setRequestError] = useState("");

  async function runDiagnostic() {
    setLoading(true);
    setRequestError("");
    try {
      const response = await fetch("/api/admin/health", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        cache: "no-store",
      });
      const data = await response.json().catch(() => ({})) as HealthResult;
      setResult(data);
      if (!response.ok && !data.gemini && !data.firebase) {
        setRequestError(data.error || `Health check failed (${response.status}).`);
      }
    } catch (error) {
      setRequestError(error instanceof Error ? error.message : "Could not contact the health-check endpoint.");
      setResult(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="mb-6 rounded-3xl border border-slate-200 bg-white p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700"><Activity size={22} /></div>
          <div>
            <h3 className="font-bold text-slate-900">Live service diagnostics</h3>
            <p className="mt-1 text-xs text-slate-500">Tests Firestore and sends a real, tiny Gemini generation request.</p>
          </div>
        </div>
        <button type="button" onClick={() => void runDiagnostic()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-indigo-700 disabled:opacity-50">
          {loading ? <LoaderCircle size={15} className="animate-spin" /> : <RefreshCw size={15} />}
          {loading ? "Testing servicesâ€¦" : "Test AI Tutor"}
        </button>
      </div>

      {requestError && <p role="alert" className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{requestError}</p>}
      {result && (
        <div className="mt-5 space-y-3" aria-live="polite">
          <div className={`rounded-xl border p-3 text-xs ${result.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800" : "border-amber-200 bg-amber-50 text-amber-900"}`}>
            <p className="flex items-center gap-2 font-bold">{result.ok ? <CheckCircle2 size={16} /> : <XCircle size={16} />}{result.ok ? "Core services passed" : "One or more service checks failed"}</p>
            {result.firebase && <p className="mt-2">Firestore: {result.firebase.ok ? "PASS" : "FAIL"} â€” {result.firebase.message}</p>}
            {result.gemini && <p className="mt-1">AI Tutor: {result.gemini.ok ? "PASS" : "FAIL"} â€” {result.gemini.message}</p>}
            {result.gemini?.degraded && <p className="mt-1 font-semibold">The primary model failed; EduBridge is currently relying on its fallback model.</p>}
            {result.gemini?.activeModel && <p className="mt-1">Responding model: {result.gemini.activeModel}</p>}
          </div>
          {result.gemini?.checks?.map((check) => (
            <div key={check.model} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 px-3 py-2 text-xs">
              <span className="font-semibold text-slate-700">{check.model}</span>
              <span className={check.ok ? "text-emerald-700" : "text-rose-700"}>{check.ok ? "PASS" : `FAIL${check.status ? ` Â· HTTP ${check.status}` : ""}`} Â· {(check.latencyMs / 1000).toFixed(1)}s</span>
              <span className="w-full text-slate-500">{check.message}</span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}