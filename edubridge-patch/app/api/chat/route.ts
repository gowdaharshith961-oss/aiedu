import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

type IncomingMessage = {
  role?: unknown;
  content?: unknown;
};

const SYSTEM_INSTRUCTION = `
You are EduBridge AI, a friendly, patient educational tutor for students who may have limited access to learning resources.

Teaching principles:
- Explain concepts in clear, simple language suitable for a school student.
- Break difficult ideas into small steps and use familiar everyday examples.
- Encourage questions and never shame or mock a learner.
- When a learner is solving a problem, guide them with hints and reasoning, not just the final answer.
- Create short practice quizzes when asked and explain the correct answers.
- Reply in the language requested by the student.
- Keep answers organized, readable, and age-appropriate.
- Be honest when uncertain; do not invent facts or pretend to know a student's school syllabus.

Privacy: Do not ask for a student's full name, address, phone number, passwords, or other unnecessary personal information.
`;

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "Gemini API key not found. Check the .env.local file in your project folder." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const rawMessages: IncomingMessage[] = Array.isArray(body?.messages)
      ? body.messages
      : [];

    const messages = rawMessages
      .filter(
        (message) =>
          (message.role === "user" || message.role === "assistant") &&
          typeof message.content === "string"
      )
      .slice(-10)
      .map((message) => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text: (message.content as string).slice(0, 3000) }],
      }));

    if (
      messages.length === 0 ||
      messages[messages.length - 1].role !== "user"
    ) {
      return NextResponse.json(
        { error: "Please type a question before sending." },
        { status: 400 }
      );
    }

    const language = ["English", "ಕನ್ನಡ", "हिन्दी"].includes(body?.language)
      ? body.language
      : "English";

    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: "gemini-3.8-flash",
      contents: messages,
      config: {
        systemInstruction: `${SYSTEM_INSTRUCTION}\nReply in ${language}.`,
        maxOutputTokens: 800,
      },
    });

    const reply = response.text?.trim();
    if (!reply) {
      return NextResponse.json(
        { error: "The AI did not return a text answer. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("EduBridge Gemini API error:", error);
    const message = error instanceof Error ? error.message : "";

    if (/429|RESOURCE_EXHAUSTED|quota/i.test(message)) {
      return NextResponse.json(
        { error: "The Gemini free-tier limit may have been reached. Please try again later." },
        { status: 429 }
      );
    }

    if (/API_KEY_INVALID|invalid api key|PERMISSION_DENIED/i.test(message)) {
      return NextResponse.json(
        { error: "Gemini rejected the API key. Check that your key in .env.local is correct and enabled." },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: "The AI service is temporarily unavailable. Check the terminal for details." },
      { status: 500 }
    );
  }
}
