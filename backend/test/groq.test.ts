import assert from "node:assert/strict";
import { test } from "node:test";
import { z } from "zod";
import { createGroqAdapter } from "../src/ai/groq.js";

test("Groq adapter retries character dialogue with another configured key", async () => {
  const usedKeys: string[] = [];
  let systemPrompt = "";
  const adapter = createGroqAdapter({
    AI_MODEL: "test-model",
    GROQ_API_KEY_1: "primary-test-key",
    GROQ_API_KEY_2: "backup-test-key",
    GROQ_API_KEY_3: "unused-test-key",
  }, async (_input, init) => {
    const authorization = new Headers(init?.headers).get("Authorization");
    usedKeys.push(authorization ?? "");
    const body = JSON.parse(String(init?.body)) as { messages: Array<{ role: string; content: string }> };
    systemPrompt = body.messages.find((message) => message.role === "system")?.content ?? "";
    if (authorization === "Bearer primary-test-key") return new Response(null, { status: 429 });
    return new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify({ ok: true }) } }] }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  });

  const result = await adapter.completeJson({
    purpose: "character_dialogue",
    system: "Classify safely",
    context: { messageAr: "question" },
    schema: z.object({ ok: z.boolean() }).strict(),
  });

  assert.deepEqual(result, { ok: true });
  assert.deepEqual(usedKeys, ["Bearer primary-test-key", "Bearer backup-test-key"]);
  assert.match(systemPrompt, /you may provide role-based advice/);
});
