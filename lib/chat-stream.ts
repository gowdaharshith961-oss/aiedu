export type ChatStreamEvent =
  | { type: "text"; text: string }
  | { type: "reset"; reason: "fallback" }
  | { type: "done"; model: string }
  | { type: "error"; code: string; error: string; requestId: string };

export class ChatStreamProtocolError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ChatStreamProtocolError";
  }
}

function parseEvent(block: string): ChatStreamEvent | null {
  const data = block
    .split("\n")
    .filter((line) => line.startsWith("data:"))
    .map((line) => line.slice(5).trim())
    .join("\n");
  if (!data) return null;

  let value: unknown;
  try {
    value = JSON.parse(data);
  } catch {
    throw new ChatStreamProtocolError("The tutor sent malformed stream data.");
  }
  if (!value || typeof value !== "object" || !("type" in value)) {
    throw new ChatStreamProtocolError("The tutor sent an incomplete stream event.");
  }

  if (value.type === "text" && "text" in value && typeof value.text === "string") {
    return { type: "text", text: value.text };
  }
  if (value.type === "reset" && "reason" in value && value.reason === "fallback") {
    return { type: "reset", reason: "fallback" };
  }
  if (value.type === "done" && "model" in value && typeof value.model === "string") {
    return { type: "done", model: value.model };
  }
  if (
    value.type === "error" && "code" in value && typeof value.code === "string" &&
    "error" in value && typeof value.error === "string" &&
    "requestId" in value && typeof value.requestId === "string"
  ) {
    return { type: "error", code: value.code, error: value.error, requestId: value.requestId };
  }
  throw new ChatStreamProtocolError("The tutor sent an unsupported stream event.");
}

export class ChatStreamParser {
  private buffer = "";

  push(chunk: string): ChatStreamEvent[] {
    this.buffer = (this.buffer + chunk).replace(/\r\n/g, "\n");
    const blocks = this.buffer.split("\n\n");
    this.buffer = blocks.pop() ?? "";
    return blocks.map(parseEvent).filter((event): event is ChatStreamEvent => event !== null);
  }

  finish(): ChatStreamEvent[] {
    const remaining = this.buffer;
    this.buffer = "";
    if (!remaining.trim()) return [];
    const event = parseEvent(remaining);
    return event ? [event] : [];
  }
}
