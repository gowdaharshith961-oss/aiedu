import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdmin } from "../../../../lib/firebase-admin";
import { isAdminRequest } from "../../../../lib/admin-session";
import { GEMINI_HTTP_TIMEOUT_MS } from "../../../../lib/gemini-config";

export const maxDuration = 90;
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.8-flash";

function errorStatus(error: unknown): number | null {
  if (!error || typeof error !== "object") return null;
  const value = error as { status?: unknown; code?: unknown; message?: unknown };
  if (typeof value.status === "number") return value.status;
  if (typeof value.code === "number" && value.code >= 400) return value.code;
  if (typeof value.message === "string") {
    const match = value.message.match(/\b(400|401|403|404|408|429|500|502|503|504|529)\b/);
    if (match) return Number(match[1]);
  }
  return null;
}

async function checkGeminiModel(apiKey: string, model: string) {
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}`,
      {
        method: "GET",
        headers: { "x-goog-api-key": apiKey },
        cache: "no-store",
        signal: AbortSignal.timeout(GEMINI_HTTP_TIMEOUT_MS),
      },
    );
    return {
      ok: response.ok,
      status: response.status,
      message: response.ok ? "API key accepted and model is listed." : "Google could not confirm access to this model.",
    };
  } catch {
    return { ok: false, status: 0, message: "Could not reach the Gemini API before the metadata-check timeout." };
  }
}

async function checkFirebase() {
  try {
    await getFirebaseAdmin().db.collection("courses").limit(1).get();
    return { ok: true, message: "Firebase Admin credentials accepted; Firestore read succeeded." };
  } catch (error) {
    console.error("Admin health Firebase check failed:", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
    return { ok: false, message: "Firebase Admin credentials or Firestore access failed." };
  }
}

export async function GET(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json(
      { error: "Administrator sign-in is required." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const firebase = await checkFirebase();
  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const primaryModel = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  const fallbackModel = (process.env.GEMINI_FALLBACK_MODEL || FALLBACK_MODEL).trim();
  if (!apiKey) {
    return NextResponse.json({
      ok: false,
      firebase,
      gemini: { configured: false, ok: false, message: "GEMINI_API_KEY is missing from the server environment." },
    }, { headers: { "Cache-Control": "no-store" } });
  }

  const [primary, fallback] = await Promise.all([
    checkGeminiModel(apiKey, primaryModel),
    checkGeminiModel(apiKey, fallbackModel),
  ]);
  const geminiOk = primary.ok || fallback.ok;
  return NextResponse.json({
    ok: firebase.ok && geminiOk,
    firebase,
    gemini: {
      configured: true,
      ok: geminiOk,
      primary: { model: primaryModel, ...primary },
      fallback: { model: fallbackModel, ...fallback },
      note: "This GET check confirms model metadata access only. Use the Test AI Tutor button to verify actual text generation.",
    },
    checkedAt: new Date().toISOString(),
  }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  if (!isAdminRequest(request)) {
    return NextResponse.json(
      { error: "Administrator sign-in is required." },
      { status: 401, headers: { "Cache-Control": "no-store" } },
    );
  }

  const firebase = await checkFirebase();
  const apiKey = process.env.GEMINI_API_KEY?.trim() || "";
  const primaryModel = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  const fallbackModel = (process.env.GEMINI_FALLBACK_MODEL || FALLBACK_MODEL).trim();
  if (!apiKey) {
    return NextResponse.json({
      ok: false,
      firebase,
      gemini: { ok: false, configured: false, checks: [], message: "GEMINI_API_KEY is missing from the server environment." },
    }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  const checks: Array<{ model: string; ok: boolean; status: number | null; latencyMs: number; message: string }> = [];
  let activeModel = "";
  for (const model of [...new Set([primaryModel, fallbackModel])]) {
    const startedAt = Date.now();
    try {
      const client = new GoogleGenAI({
        apiKey,
        httpOptions: {
          timeout: GEMINI_HTTP_TIMEOUT_MS,
          retryOptions: {
            attempts: 1,
          },
        },
      });
      const thinkingConfig = model === DEFAULT_MODEL
        ? { thinkingLevel: ThinkingLevel.MINIMAL }
        : model === FALLBACK_MODEL
          ? { thinkingLevel: ThinkingLevel.LOW }
          : undefined;
      const result = await client.models.generateContent({
        model,
        contents: "Reply with exactly the word READY.",
        config: {
          maxOutputTokens: 8,
          ...(thinkingConfig ? { thinkingConfig } : {}),
        },
      });
      const text = result.text?.trim() || "";
      if (!text) throw new Error("Google returned no text for the generation test.");
      checks.push({ model, ok: true, status: 200, latencyMs: Date.now() - startedAt, message: "A real Gemini text-generation request succeeded." });
      activeModel = model;
      break;
    } catch (error) {
      const status = errorStatus(error);
      checks.push({
        model,
        ok: false,
        status,
        latencyMs: Date.now() - startedAt,
        message: status ? `Gemini generation failed with HTTP ${status}.` : "Gemini generation failed due to a timeout or connection error.",
      });
      console.error("Admin AI generation diagnostic failed:", { model, status, name: error instanceof Error ? error.name : "UnknownError" });
    }
  }

  const geminiOk = Boolean(activeModel);
  const ok = firebase.ok && geminiOk;
  return NextResponse.json({
    ok,
    checkedAt: new Date().toISOString(),
    firebase,
    gemini: {
      ok: geminiOk,
      configured: true,
      primaryModel,
      activeModel: activeModel || null,
      degraded: geminiOk && activeModel !== primaryModel,
      checks,
      message: geminiOk
        ? activeModel === primaryModel
          ? "Primary Gemini model generated a test response."
          : "Primary model failed, but the fallback model generated a test response."
        : "Neither Gemini model generated a test response.",
    },
  }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
