import { NextRequest, NextResponse } from "next/server";

type IncomingMessage = { role?: unknown; content?: unknown };
type GeminiResponse = {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> }; finishReason?: string }>;
  error?: { message?: string; status?: string; code?: number };
};

const DEFAULT_MODEL = "gemini-3.8-flash";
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
  return NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return errorResponse(
      "Gemini is not configured. Open E:\\edubridge-ai\\.env.local and add GEMINI_API_KEY=your_key, make sure the file is not named .env.local.txt, then restart npm run dev.",
      503,
    );
  }

  let body: { messages?: unknown; language?: unknown };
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

  // Gemini conversation contents must begin with a user turn. This also protects
  // against accidentally sending the visual welcome message as conversation history.
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length || messages[messages.length - 1].role !== "user") {
    return errorResponse("Please type a question before sending it to your tutor.", 400);
  }

  const language = ["English", "ಕನ್ನಡ", "हिन्दी"].includes(String(body.language))
    ? String(body.language)
    : "English";
  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim();
  if (!/^gemini-[A-Za-z0-9._-]+$/.test(model)) {
    return errorResponse("GEMINI_MODEL is not a valid Gemini model name. Check .env.local.", 500);
  }

  try {
    const googleResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: `${SYSTEM_INSTRUCTION}\nAnswer in ${language}.` }],
          },
          contents: messages,
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 800,
          },
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(45000),
      },
    );

    const result = (await googleResponse.json().catch(() => ({}))) as GeminiResponse;
    if (!googleResponse.ok) {
      const providerMessage = result.error?.message || "No error details were returned by Google.";
      const providerStatus = result.error?.status || "";
      console.error("Gemini API rejected the request:", googleResponse.status, providerStatus, providerMessage);

      if (googleResponse.status === 400) {
        return errorResponse(`Gemini could not process this request. Check the conversation and model configuration. Details: ${providerMessage}`, 400);
      }
      if (googleResponse.status === 401 || googleResponse.status === 403) {
        return errorResponse(`Google rejected this API key or project access. Check that this key belongs to a Gemini API-enabled AI Studio project and that the project has access to ${model}. Details: ${providerMessage}`, googleResponse.status);
      }
      if (googleResponse.status === 404) {
        return errorResponse(`The Gemini model '${model}' was not found or is unavailable to this project. Set GEMINI_MODEL to an available model in .env.local. Details: ${providerMessage}`, 404);
      }
      if (googleResponse.status === 429) {
        return errorResponse(`The Gemini usage limit was reached. Check the AI Studio rate limits for this project and try later. Details: ${providerMessage}`, 429);
      }
      if (googleResponse.status >= 500) {
        return errorResponse(`Google's Gemini service is temporarily unavailable. Try again in a moment. Details: ${providerMessage}`, 503);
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

    return NextResponse.json({ reply }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("EduBridge chat route error:", error);
    if (error instanceof Error && error.name === "TimeoutError") {
      return errorResponse("The AI tutor took too long to respond. Check your internet connection and try again.", 504);
    }
    return errorResponse("The AI tutor could not connect to Gemini. Check your internet connection and the PowerShell terminal for details.", 502);
  }
}
