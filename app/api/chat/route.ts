import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdmin } from "../../../lib/firebase-admin";
import { getStudentFromRequest } from "../../../lib/student-token";

type IncomingMessage = { role?: unknown; content?: unknown };
type GeminiResponse = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }>;
  error?: { message?: string; status?: string; code?: number };
};

type GeminiCall = {
  response: Response;
  result: GeminiResponse;
};

const DEFAULT_MODEL = "gemini-3.8-flash";
const FALLBACK_MODEL = "gemini-3.5-flash-lite";
const FAILOVER_DELAY_MS = 700;
const REQUEST_TIMEOUT_MS = 18_000;

const SYSTEM_INSTRUCTION = `
You are EduBridge AI, a friendly, patient educational tutor for school students,
including learners who may have limited access to teachers or learning resources.

Teaching rules:
- Explain concepts in clear, simple language and break hard ideas into steps.
- Use examples from everyday life and check understanding kindly.
- For maths, show the working, not only the final answer.
- Create short practice questions when requested.
- Reply in the selected language.
- Never shame a learner or assume prior knowledge.
- Never request full names, addresses, phone numbers, passwords, or other unnecessary personal information.
- Be honest when unsure. Do not invent textbook page references or claim to know the student's school syllabus.
`;

function errorResponse(message: string, status: number) {
  return NextResponse.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGemini(
  model: string,
  apiKey: string,
  messages: Array<{ role: string; parts: Array<{ text: string }> }>,
  language: string,
  subject: string,
): Promise<GeminiCall> {
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: `${SYSTEM_INSTRUCTION}\nAnswer in ${language}. The learner selected ${subject} as the study subject. Keep explanations and examples relevant to this subject. If the question is outside this subject, politely guide the learner back to it.` }],
        },
        contents: messages,
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 800,
        },
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    },
  );

  const result = (await response.json().catch(() => ({}))) as GeminiResponse;
  return { response, result };
}

export async function POST(request: NextRequest) {
  let student: Awaited<ReturnType<typeof getStudentFromRequest>>;
  try { student = await getStudentFromRequest(request); }
  catch { return errorResponse("Please log in to use the AI Tutor so your learning record can be saved.", 401); }

  try {
    const { db } = getFirebaseAdmin();
    const profile = await db.collection("users").doc(student.uid).get();
    if (!profile.exists || profile.data()?.profileComplete !== true) {
      return errorResponse("Complete your learner profile before using the AI Tutor.", 403);
    }
  } catch (error) {
    console.error("Could not verify the student profile before AI Tutor access:", error);
    return errorResponse("Could not verify your learner profile. Please try again.", 503);
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return errorResponse(
      "Gemini is not configured. Add GEMINI_API_KEY to the server environment variables and redeploy.",
      503,
    );
  }

  let body: { messages?: unknown; language?: unknown; subject?: unknown };
  try {
    body = await request.json();
  } catch {
    return errorResponse("The chat request was not valid JSON. Please refresh and try again.", 400);
  }

  const input = Array.isArray(body.messages) ? body.messages : [];
  const messages = input
    .filter((item): item is IncomingMessage => Boolean(item) && typeof item === "object")
    .filter((item) => (item.role === "user" || item.role === "assistant") && typeof item.content === "string")
    .map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: String(item.content).trim().slice(0, 2500) }],
    }))
    .filter((item) => item.parts[0].text.length > 0)
    .slice(-10);

  // Gemini conversation contents must begin with a user turn.
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return errorResponse("Please type a question before sending it to your tutor.", 400);
  }

  const language = ["English", "ಕನ್ನಡ", "हिन्दी"].includes(String(body.language))
    ? String(body.language)
    : "English";
  const subject = ["math", "science", "english", "general"].includes(String(body.subject)) ? String(body.subject) : "general";
  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  if (!/^gemini-[A-Za-z0-9._-]+$/.test(model)) {
    return errorResponse("GEMINI_MODEL is not a valid Gemini model name.", 500);
  }

  const modelsToTry = model === FALLBACK_MODEL ? [model] : [model, FALLBACK_MODEL];

  try {
    let selectedCall: GeminiCall | null = null;
    let selectedModel = model;

    for (const candidateModel of modelsToTry) {
      selectedModel = candidateModel;
      const call = await callGemini(candidateModel, apiKey, messages, language, subject);
      selectedCall = call;

      if (call.response.ok) break;

      const isTemporaryServerError = call.response.status >= 500;
      const hasAnotherModel = candidateModel !== modelsToTry[modelsToTry.length - 1];

      console.error(
        "Gemini API request failed:",
        candidateModel,
        call.response.status,
        call.result.error?.status || "",
        call.result.error?.message || "No provider details returned.",
      );

      // Only fall back for temporary Google-side server errors. A 401/403,
      // 404, or 429 should be fixed at the API key, model-access, or quota level.
      if (isTemporaryServerError && hasAnotherModel) {
        console.warn(`Gemini is temporarily unavailable; switching to fallback model ${FALLBACK_MODEL}.`);
        await wait(FAILOVER_DELAY_MS);
        continue;
      }
      break;
    }

    if (!selectedCall) {
      return errorResponse("Gemini did not return a response. Please try again.", 502);
    }

    const { response: googleResponse, result } = selectedCall;

    if (!googleResponse.ok) {
      const providerMessage = result.error?.message || "No error details were returned by Google.";
      const providerStatus = result.error?.status || "";
      const modelLabel = selectedModel;

      if (googleResponse.status === 400) {
        return errorResponse(`Gemini could not process this request. Check the conversation and model configuration. Details: ${providerMessage}`, 400);
      }
      if (googleResponse.status === 401 || googleResponse.status === 403) {
        return errorResponse(`Google rejected this API key or project access. Check that this key belongs to a Gemini API-enabled AI Studio project and that the project has access to ${modelLabel}. Details: ${providerMessage}`, googleResponse.status);
      }
      if (googleResponse.status === 404) {
        return errorResponse(`The Gemini model '${modelLabel}' was not found or is unavailable to this project. Check the model name and project access. Details: ${providerMessage}`, 404);
      }
      if (googleResponse.status === 429) {
        return errorResponse(`The Gemini usage limit was reached. Check the AI Studio rate limits for this project and try again later. Details: ${providerMessage}`, 429);
      }
      if (googleResponse.status >= 500) {
        return errorResponse(`Google's Gemini service is temporarily overloaded. EduBridge tried ${model} and the fallback model ${FALLBACK_MODEL}, but both were unavailable. Please try again shortly. Details: ${providerMessage}${providerStatus ? ` (${providerStatus})` : ""}`, 503);
      }
      return errorResponse(`Gemini request failed (${googleResponse.status}). Details: ${providerMessage}`, 502);
    }

    const reply = result.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("\n")
      .trim();

    if (!reply) {
      const finishReason = result.candidates?.[0]?.finishReason;
      return errorResponse(
        finishReason === "SAFETY"
          ? "Gemini could not answer that request because it triggered a safety restriction. Try asking it in a different way."
          : "Gemini returned an empty answer. Please ask your question again.",
        502,
      );
    }

    try {
      const { db } = getFirebaseAdmin();
      await Promise.all([
        db.collection("activityEvents").add({ uid: student.uid, type: "ai_question", subject, createdAt: FieldValue.serverTimestamp() }),
        db.collection("users").doc(student.uid).set({ lastActiveAt: FieldValue.serverTimestamp() }, { merge: true }),
      ]);
    } catch (trackingError) { console.error("Could not record AI Tutor activity:", trackingError); }

    return NextResponse.json({ reply }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("EduBridge chat route error:", error);
    if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) {
      return errorResponse("The AI tutor took too long to respond. Please try again.", 504);
    }
    return errorResponse("The AI tutor could not connect to Gemini. Check Vercel function logs for details.", 502);
  }
}
