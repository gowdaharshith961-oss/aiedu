import { randomUUID } from "node:crypto";
import { GoogleGenAI, ThinkingLevel, type GenerateContentConfig, type GenerateContentResponse } from "@google/genai";
import { FieldValue } from "firebase-admin/firestore";
import { NextRequest, NextResponse } from "next/server";
import { getFirebaseAdmin } from "../../../lib/firebase-admin";
import { getStudentFromRequest } from "../../../lib/student-token";
import { consumeRateLimits } from "../../../lib/rate-limit";
import { categorizeGeminiFailure, extractGeminiProviderDiagnostic, getGeminiFailureResponse, type GeminiFailure, type GeminiProviderDetail } from "../../../lib/gemini-errors";
import { GEMINI_HTTP_TIMEOUT_MS } from "../../../lib/gemini-config";

export const maxDuration = 30;

type IncomingMessage = { role?: unknown; content?: unknown };
type ChatContent = { role: "user" | "model"; parts: Array<{ text: string }> };
type ProviderFailure = GeminiFailure;

class EmptyGeminiResponseError extends Error {
  status = 502;
}

const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-3.8-flash";
const RETRYABLE_HTTP_STATUSES = [408, 429, 500, 502, 503, 504, 529];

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

function errorResponse(message: string, status: number, code: string, requestId: string, retryAfterSeconds?: number) {
  const response = NextResponse.json(
    { error: message, code, requestId },
    { status, headers: { "Cache-Control": "no-store", "X-Request-ID": requestId } },
  );
  if (retryAfterSeconds !== undefined) response.headers.set("Retry-After", String(retryAfterSeconds));
  return response;
}

function getProviderStatus(error: unknown): number | null {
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

function getProviderCode(error: unknown): string | number | null {
  if (!error || typeof error !== "object") return null;
  const code = (error as { code?: unknown }).code;
  if (typeof code === "number" && Number.isFinite(code)) return code;
  if (typeof code === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(code)) return code;
  return null;
}

function logRequestFailure(details: {
  requestId: string;
  stage: string;
  httpStatus: number;
  category: string;
  requestStartedAt: number;
  model?: string;
  providerStatus?: number | null;
  providerCode?: string | number | null;
  providerErrorMessage?: string | null;
  providerStatusText?: string | null;
  providerDetails?: GeminiProviderDetail[];
  errorName?: string | null;
  timeToFirstTokenMs?: number | null;
  generationMs?: number | null;
}) {
  console.error("EduBridge AI Tutor request failed.", {
    requestId: details.requestId,
    stage: details.stage,
    httpStatus: details.httpStatus,
    model: details.model ?? null,
    category: details.category,
    providerStatus: details.providerStatus ?? null,
    providerCode: details.providerCode ?? null,
    providerErrorMessage: details.providerErrorMessage ?? null,
    providerStatusText: details.providerStatusText ?? null,
    providerDetails: details.providerDetails ?? [],
    errorName: details.errorName ?? null,
    timeToFirstTokenMs: details.timeToFirstTokenMs ?? null,
    generationMs: details.generationMs ?? null,
    totalMs: Date.now() - details.requestStartedAt,
  });
}

function logStageTiming(requestId: string, stage: string, startedAt: number, fields: Record<string, string | number | boolean | null> = {}) {
  console.info("EduBridge AI Tutor stage completed.", {
    requestId,
    stage,
    durationMs: Date.now() - startedAt,
    ...fields,
  });
}

function isRetryableFailure(error: unknown): boolean {
  const status = getProviderStatus(error);
  if (status !== null && RETRYABLE_HTTP_STATUSES.includes(status)) return true;
  return error instanceof Error &&
    ["TimeoutError", "AbortError", "TypeError"].includes(error.name);
}

function createGeminiClient(apiKey: string) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      timeout: GEMINI_HTTP_TIMEOUT_MS,
      retryOptions: {
        attempts: 1,
      },
    },
  });
}

function thinkingLevelForModel(model: string) {
  if (model === DEFAULT_MODEL) return ThinkingLevel.MINIMAL;
  if (model === FALLBACK_MODEL) return ThinkingLevel.LOW;
  return undefined;
}

function streamEvent(controller: ReadableStreamDefaultController<Uint8Array>, event: object) {
  controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(event)}\n\n`));
}

export async function POST(request: NextRequest) {
  const requestId = randomUUID();
  const requestStartedAt = Date.now();
  const reject = (stage: string, message: string, status: number, code: string) => {
    logRequestFailure({ requestId, stage, httpStatus: status, category: code.toLowerCase(), requestStartedAt });
    return errorResponse(message, status, code, requestId);
  };

  let student: Awaited<ReturnType<typeof getStudentFromRequest>>;
  const authenticationStartedAt = Date.now();
  try {
    student = await getStudentFromRequest(request);
    logStageTiming(requestId, "authentication", authenticationStartedAt, { outcome: "success" });
  } catch (error) {
    logStageTiming(requestId, "authentication", authenticationStartedAt, { outcome: "failure" });
    const configurationFailure = error instanceof Error && error.message.includes("Firebase server credentials");
    return reject(
      "student_authentication",
      configurationFailure
        ? "Student authentication is temporarily unavailable. Please try again later."
        : "Please log in to use the AI Tutor.",
      configurationFailure ? 503 : 401,
      configurationFailure ? "FIREBASE_AUTH_UNAVAILABLE" : "STUDENT_AUTH_REQUIRED",
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return reject("gemini_configuration", "The tutor is temporarily unavailable. Please try again later.", 503, "GEMINI_NOT_CONFIGURED");

  const conversationPreparationStartedAt = Date.now();
  let parsedBody: unknown;
  try {
    parsedBody = await request.json();
  } catch {
    return reject("request_parsing", "The chat request was not valid. Please try again.", 400, "INVALID_REQUEST_JSON");
  }
  if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
    return reject("request_parsing", "The chat request was not valid. Please try again.", 400, "INVALID_REQUEST_BODY");
  }
  const body = parsedBody as { messages?: unknown; language?: unknown; subject?: unknown };
  const input = Array.isArray(body.messages) ? body.messages : [];
  const messages: ChatContent[] = input
    .filter((item): item is IncomingMessage => Boolean(item) && typeof item === "object")
    .filter((item) => (item.role === "user" || item.role === "assistant") && typeof item.content === "string")
    .map<ChatContent>((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      parts: [{ text: String(item.content).trim().slice(0, 2500) }],
    }))
    .filter((item) => item.parts[0].text.length > 0)
    .slice(-10);

  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return reject("request_validation", "Please type a question before sending it to your tutor.", 400, "QUESTION_REQUIRED");
  }
  logStageTiming(requestId, "conversation_preparation", conversationPreparationStartedAt, {
    messageCount: messages.length,
    characterCount: messages.reduce((total, message) => total + message.parts[0].text.length, 0),
  });

  const language = ["English", "à²•à²¨à³à²¨à²¡", "à¤¹à¤¿à¤¨à¥à¤¦à¥€"].includes(String(body.language))
    ? String(body.language)
    : "English";
  const subject = ["math", "science", "english", "general"].includes(String(body.subject))
    ? String(body.subject)
    : "general";
  const primaryModel = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  const fallbackModel = (process.env.GEMINI_FALLBACK_MODEL || FALLBACK_MODEL).trim();
  if (!/^gemini-[A-Za-z0-9._-]+$/.test(primaryModel) || !/^gemini-[A-Za-z0-9._-]+$/.test(fallbackModel)) {
    return reject("gemini_configuration", "The tutor is temporarily unavailable. Please try again later.", 503, "GEMINI_MODEL_CONFIGURATION_INVALID");
  }

  let db: ReturnType<typeof getFirebaseAdmin>["db"];
  try {
    const firebase = getFirebaseAdmin();
    db = firebase.db;
    const profileLookupStartedAt = Date.now();
    const profile = await db.collection("users").doc(student.uid).get();
    logStageTiming(requestId, "student_profile_lookup", profileLookupStartedAt, { outcome: profile.exists ? "found" : "missing" });
    if (!profile.exists || profile.data()?.profileComplete !== true) {
      return reject("profile_authorization", "Complete your learner profile before using the AI Tutor.", 403, "STUDENT_PROFILE_INCOMPLETE");
    }
    const rateLimitStartedAt = Date.now();
    const limit = await consumeRateLimits(db, "ai-chat", student.uid, [
      { key: "minute", limit: 10, windowMs: 60_000 },
      { key: "hour", limit: 50, windowMs: 60 * 60_000 },
      { key: "day", limit: 150, windowMs: 24 * 60 * 60_000 },
    ]);
    logStageTiming(requestId, "rate_limiter", rateLimitStartedAt, { outcome: limit.allowed ? "allowed" : "denied" });
    if (!limit.allowed) {
      const message = limit.key === "minute"
        ? "You've reached the short-term AI Tutor limit. Please wait a moment and try again."
        : limit.key === "hour"
          ? "You've reached the hourly AI Tutor limit. Please try again later."
          : "You've reached the daily AI Tutor limit. Please come back later.";
      logRequestFailure({ requestId, stage: "rate_limiting", httpStatus: 429, category: "student_rate_limited", requestStartedAt });
      return errorResponse(message, 429, "STUDENT_RATE_LIMITED", requestId, limit.limit.retryAfterSeconds);
    }
  } catch (error) {
    const category = error instanceof Error && error.message.includes("Firebase server credentials")
      ? "firebase_configuration"
      : "firestore_access";
    return reject("profile_or_rate_limit_store", "The tutor could not verify your learner account. Please try again later.", 503, category === "firebase_configuration" ? "FIREBASE_NOT_CONFIGURED" : "LEARNER_VERIFICATION_UNAVAILABLE");
  }

  let activeGenerator: AsyncGenerator<GenerateContentResponse> | null = null;
  let activeAbortController: AbortController | null = null;
  let cancelled = false;
  const generationStartedAt = Date.now();
  let activeModel: string | null = null;
  let activeModelStartedAt: number | null = null;
  let activeFirstTokenAt: number | null = null;
  const responseStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const failures: ProviderFailure[] = [];
      const modelsToTry = [...new Set([primaryModel, fallbackModel])];
      let selectedModel = "";
      let reply = "";

      for (const [modelIndex, model] of modelsToTry.entries()) {
        if (cancelled) return;
        const startedAt = Date.now();
        activeModel = model;
        activeModelStartedAt = startedAt;
        activeFirstTokenAt = null;
        let modelReply = "";
        try {
          const client = createGeminiClient(apiKey);
          activeAbortController = new AbortController();
          const thinkingLevel = thinkingLevelForModel(model);
          const systemInstruction = `${SYSTEM_INSTRUCTION}\nAnswer in ${language}. The learner selected ${subject} as the study subject. Keep explanations and examples relevant to this subject. If the question is outside this subject, politely guide the learner back to it.`;
          const generationConfig: GenerateContentConfig = {
            abortSignal: activeAbortController.signal,
            systemInstruction,
            maxOutputTokens: 800,
            ...(thinkingLevel ? { thinkingConfig: { thinkingLevel } } : {}),
          };
          const generationRequest = {
            model,
            contents: messages,
            config: generationConfig,
          };
          console.info("EduBridge AI Tutor Gemini request shape.", {
            requestId,
            stage: "gemini_request_validation",
            model,
            contentCount: messages.length,
            contentRoles: messages.map((message) => message.role),
            partCounts: messages.map((message) => message.parts.length),
            textLengths: messages.map((message) => message.parts.map((part) => part.text.length)),
            configKeys: Object.keys(generationConfig),
            systemInstructionType: typeof generationConfig.systemInstruction,
            systemInstructionLength: systemInstruction.length,
            maxOutputTokens: generationConfig.maxOutputTokens,
            thinkingLevel: generationConfig.thinkingConfig?.thinkingLevel ?? null,
            thinkingBudget: generationConfig.thinkingConfig?.thinkingBudget ?? null,
            temperature: generationConfig.temperature ?? null,
            topP: generationConfig.topP ?? null,
            topK: generationConfig.topK ?? null,
            presencePenalty: generationConfig.presencePenalty ?? null,
            frequencyPenalty: generationConfig.frequencyPenalty ?? null,
            abortSignalProvided: Boolean(generationConfig.abortSignal),
          });
          activeGenerator = await client.models.generateContentStream(generationRequest);
          if (cancelled) {
            await activeGenerator.return(undefined);
            return;
          }

          for await (const chunk of activeGenerator) {
            if (cancelled) return;
            const text = chunk.text ?? "";
            if (!text) continue;
            if (activeFirstTokenAt === null) activeFirstTokenAt = Date.now();
            modelReply += text;
            streamEvent(controller, { type: "text", text });
          }
          activeGenerator = null;
          activeAbortController = null;

          if (!modelReply.trim()) throw new EmptyGeminiResponseError("Gemini returned an empty answer.");
          reply = modelReply.trim();
          selectedModel = model;
          console.info("EduBridge AI Tutor generation succeeded.", {
            requestId,
            stage: "gemini_generation",
            httpStatus: 200,
            model,
            category: "success",
            providerStatus: null,
            providerCode: null,
            timeToFirstTokenMs: activeFirstTokenAt === null ? null : activeFirstTokenAt - startedAt,
            generationMs: Date.now() - startedAt,
            totalMs: Date.now() - requestStartedAt,
            usedFallback: model !== primaryModel,
          });
          break;
        } catch (error) {
          if (cancelled) return;
          const providerDiagnostic = extractGeminiProviderDiagnostic(error, [
            apiKey,
            request.headers.get("authorization") ?? "",
            process.env.FIREBASE_SERVICE_ACCOUNT_KEY ?? "",
            process.env.ADMIN_SESSION_SECRET ?? "",
            SYSTEM_INSTRUCTION,
            ...messages.flatMap((message) => message.parts.map((part) => part.text)),
          ]);
          const providerStatus = providerDiagnostic.status ?? getProviderStatus(error);
          const category = error instanceof EmptyGeminiResponseError
            ? "empty_response"
            : categorizeGeminiFailure(error, providerStatus);
          const failure: ProviderFailure = {
            model,
            status: providerStatus,
            providerCode: providerDiagnostic.code ?? getProviderCode(error),
            providerErrorMessage: providerDiagnostic.message,
            providerStatusText: providerDiagnostic.statusText,
            providerDetails: providerDiagnostic.details,
            name: error instanceof Error ? error.name : "UnknownError",
            category,
            timeToFirstTokenMs: activeFirstTokenAt === null ? null : activeFirstTokenAt - startedAt,
            generationMs: Date.now() - startedAt,
          };
          failures.push(failure);
          logRequestFailure({
            requestId,
            stage: "gemini_stream",
            httpStatus: 200,
            category: failure.category,
            requestStartedAt,
            model: failure.model,
            providerStatus: failure.status,
            providerCode: failure.providerCode,
            providerErrorMessage: failure.providerErrorMessage,
            providerStatusText: failure.providerStatusText,
            providerDetails: failure.providerDetails,
            errorName: failure.name,
            timeToFirstTokenMs: failure.timeToFirstTokenMs,
            generationMs: failure.generationMs,
          });
          activeGenerator = null;
          activeAbortController = null;
          if (modelReply.length > 0 && modelIndex < modelsToTry.length - 1) {
            streamEvent(controller, { type: "reset", reason: "fallback" });
            continue;
          }
          if (!isRetryableFailure(error) && failure.status !== 404) break;
        }
      }

      if (cancelled) return;
      if (!reply) {
        const failure = getGeminiFailureResponse(failures);
        logRequestFailure({
          requestId,
          stage: "gemini_generation",
          httpStatus: 200,
          category: failure.code.toLowerCase(),
          requestStartedAt,
          model: activeModel ?? undefined,
          providerStatus: failures.at(-1)?.status,
          providerCode: failures.at(-1)?.providerCode,
          providerErrorMessage: failures.at(-1)?.providerErrorMessage,
          providerStatusText: failures.at(-1)?.providerStatusText,
          providerDetails: failures.at(-1)?.providerDetails,
          errorName: failures.at(-1)?.name,
          timeToFirstTokenMs: activeFirstTokenAt === null || activeModelStartedAt === null
            ? null
            : activeFirstTokenAt - activeModelStartedAt,
          generationMs: Date.now() - generationStartedAt,
        });
        streamEvent(controller, { type: "error", code: failure.code, error: failure.message, requestId });
        controller.close();
        return;
      }

      const activityTrackingStartedAt = Date.now();
      try {
        await Promise.all([
          db.collection("activityEvents").add({
            uid: student.uid,
            type: "ai_question",
            subject,
            createdAt: FieldValue.serverTimestamp(),
          }),
          db.collection("users").doc(student.uid).set(
            { lastActiveAt: FieldValue.serverTimestamp() },
            { merge: true },
          ),
        ]);
        logStageTiming(requestId, "firestore_activity_tracking", activityTrackingStartedAt, { outcome: "success" });
      } catch (trackingError) {
        console.error("Could not record AI Tutor activity.", {
          requestId,
          stage: "activity_tracking",
          category: "firestore_write_failed",
          errorName: trackingError instanceof Error ? trackingError.name : "UnknownError",
          durationMs: Date.now() - activityTrackingStartedAt,
          totalMs: Date.now() - requestStartedAt,
        });
      }
      logStageTiming(requestId, "request_complete", requestStartedAt, { model: selectedModel });
      streamEvent(controller, { type: "done", model: selectedModel });
      controller.close();
    },
    async cancel() {
      cancelled = true;
      console.info("EduBridge AI Tutor stream cancelled.", {
        requestId,
        stage: "client_stream",
        httpStatus: 499,
        model: activeModel,
        category: "client_cancelled",
        providerStatus: null,
        providerCode: null,
        timeToFirstTokenMs: activeFirstTokenAt === null || activeModelStartedAt === null
          ? null
          : activeFirstTokenAt - activeModelStartedAt,
        generationMs: Date.now() - generationStartedAt,
        totalMs: Date.now() - requestStartedAt,
      });
      activeAbortController?.abort();
      await activeGenerator?.return(undefined);
    },
  });

  return new Response(responseStream, {
    headers: {
      "Cache-Control": "no-store, no-transform",
      "Content-Type": "text/event-stream; charset=utf-8",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
      "X-Request-ID": requestId,
    },
  });
}
