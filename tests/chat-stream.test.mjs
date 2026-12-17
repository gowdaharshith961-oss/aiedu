import assert from "node:assert/strict";
import test from "node:test";
import { ApiError } from "@google/genai";
import { ChatStreamParser, ChatStreamProtocolError } from "../lib/chat-stream.ts";
import { categorizeGeminiFailure, extractGeminiProviderDiagnostic, getGeminiFailureResponse } from "../lib/gemini-errors.ts";
import { GEMINI_HTTP_TIMEOUT_MS, GEMINI_MINIMUM_HTTP_TIMEOUT_MS } from "../lib/gemini-config.ts";

test("parses split text and completion events", () => {
  const parser = new ChatStreamParser();
  assert.deepEqual(parser.push('data: {"type":"text","text":"Hello"}\r'), []);
  assert.deepEqual(parser.push('\n\r\ndata: {"type":"done","model":"gemini-test"}\n\n'), [
    { type: "text", text: "Hello" },
    { type: "done", model: "gemini-test" },
  ]);
  assert.deepEqual(parser.finish(), []);
});

test("parses an explicit fallback reset", () => {
  const parser = new ChatStreamParser();
  assert.deepEqual(parser.push('data: {"type":"reset","reason":"fallback"}\n\n'), [
    { type: "reset", reason: "fallback" },
  ]);
});

test("surfaces provider errors with a correlation reference", () => {
  const parser = new ChatStreamParser();
  assert.deepEqual(parser.push('data: {"type":"error","code":"GEMINI_TIMEOUT","error":"Try again.","requestId":"req-1"}\n\n'), [
    { type: "error", code: "GEMINI_TIMEOUT", error: "Try again.", requestId: "req-1" },
  ]);
});

test("rejects malformed JSON and unsupported event shapes", () => {
  const malformed = new ChatStreamParser();
  assert.throws(() => malformed.push("data: {broken}\n\n"), ChatStreamProtocolError);

  const unsupported = new ChatStreamParser();
  assert.throws(() => unsupported.push('data: {"type":"done"}\n\n'), ChatStreamProtocolError);
});

test("maps transient fetch TypeErrors to a useful connection error", () => {
  const failure = new TypeError("fetch failed");
  const category = categorizeGeminiFailure(failure, null);
  const response = getGeminiFailureResponse([
    { model: "gemini-test", status: null, providerCode: null, name: failure.name, category, timeToFirstTokenMs: null, generationMs: 10 },
  ]);

  assert.equal(category, "provider_connection");
  assert.equal(response.code, "GEMINI_CONNECTION_FAILED");
  assert.equal(response.message, "The tutor could not connect to the AI service. Check your connection and try again.");
});

test("does not call one 404 plus a connection failure a model-only failure", () => {
  const response = getGeminiFailureResponse([
    { model: "gemini-missing", status: 404, providerCode: 404, name: "ApiError", category: "model_unavailable", timeToFirstTokenMs: null, generationMs: 10 },
    { model: "gemini-test", status: null, providerCode: null, name: "TypeError", category: "provider_connection", timeToFirstTokenMs: null, generationMs: 20 },
  ]);

  assert.equal(response.code, "GEMINI_CONNECTION_FAILED");
});

test("extracts ApiError fields while redacting request text and API keys", () => {
  const privatePrompt = "student's private question";
  const apiKey = "AIzaSyExampleSecretKey012345678901234567";
  const error = new ApiError({
    status: 400,
    message: JSON.stringify({
      error: {
        code: 400,
        message: `Invalid parameter near ${privatePrompt} ${apiKey}`,
        status: "INVALID_ARGUMENT",
        details: [{
          "@type": "type.googleapis.com/google.rpc.BadRequest",
          field: "generation_config.thinking_config",
          description: `Bad value after ${privatePrompt}`,
        }],
      },
    }),
  });
  const diagnostic = extractGeminiProviderDiagnostic(error, [privatePrompt, apiKey]);

  assert.equal(diagnostic.status, 400);
  assert.equal(diagnostic.code, 400);
  assert.equal(diagnostic.statusText, "INVALID_ARGUMENT");
  assert.equal(diagnostic.message?.includes(privatePrompt), false);
  assert.equal(diagnostic.message?.includes(apiKey), false);
  assert.equal(diagnostic.details[0].field, "generation_config.thinking_config");
  assert.equal(diagnostic.details[0].description?.includes(privatePrompt), false);
});

test("does not classify a Gemini 400 request validation error as transient", () => {
  const error = new ApiError({ status: 400, message: JSON.stringify({ error: {
    code: 400,
    message: "Unsupported generation parameter",
    status: "INVALID_ARGUMENT",
  } }) });
  const diagnostic = extractGeminiProviderDiagnostic(error);

  assert.equal(categorizeGeminiFailure(error, diagnostic.status), "provider_bad_request");
  assert.equal(getGeminiFailureResponse([{
    model: "gemini-test",
    status: diagnostic.status,
    providerCode: diagnostic.code,
    providerErrorMessage: diagnostic.message,
    name: error.name,
    category: "provider_bad_request",
    timeToFirstTokenMs: null,
    generationMs: 10,
  }]).code, "GEMINI_REQUEST_INVALID");
});

test("keeps the configured Gemini provider deadline above Google's minimum", () => {
  assert.equal(GEMINI_HTTP_TIMEOUT_MS, 12_000);
  assert.ok(GEMINI_HTTP_TIMEOUT_MS >= GEMINI_MINIMUM_HTTP_TIMEOUT_MS);
  assert.ok(GEMINI_MINIMUM_HTTP_TIMEOUT_MS >= 10_000);
});
