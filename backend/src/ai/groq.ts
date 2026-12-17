import { z, type ZodType } from "zod";
import { ApiError } from "../modules/errors.js";

const endpoint = "https://api.groq.com/openai/v1/chat/completions";
const completionEnvelope = z.object({
  choices: z.array(z.object({ message: z.object({ content: z.string().nullable() }).passthrough() }).passthrough()).min(1),
}).passthrough();

export type AiPurpose =
  | "character_dialogue" | "review_dialogue"
  | "review_analysis" | "review_follow_up"
  | "report_observation" | "transfer_feedback";

type GroqConfig = {
  AI_MODEL: string;
  AI_PROVIDER_API_KEY?: string;
  GROQ_API_KEY_1?: string;
  GROQ_API_KEY_2?: string;
  GROQ_API_KEY_3?: string;
};

const keyByPurpose: Record<AiPurpose, "GROQ_API_KEY_1" | "GROQ_API_KEY_2" | "GROQ_API_KEY_3"> = {
  character_dialogue: "GROQ_API_KEY_1",
  review_dialogue: "GROQ_API_KEY_1",
  review_analysis: "GROQ_API_KEY_2",
  review_follow_up: "GROQ_API_KEY_2",
  report_observation: "GROQ_API_KEY_3",
  transfer_feedback: "GROQ_API_KEY_3",
};

export function createGroqAdapter(config: GroqConfig, fetcher: typeof fetch = fetch) {
  return {
    async completeJson<T>(input: {
      purpose: AiPurpose;
      system: string;
      context: unknown;
      schema: ZodType<T>;
    }): Promise<T> {
      if (!config.AI_MODEL) throw new ApiError(503, "AI_PROVIDER_UNAVAILABLE");
      const preferred = keyByPurpose[input.purpose];
      const keys = [
        config[preferred],
        config.AI_PROVIDER_API_KEY,
        ...(["GROQ_API_KEY_1", "GROQ_API_KEY_2", "GROQ_API_KEY_3"] as const)
          .filter((name) => name !== preferred)
          .map((name) => config[name]),
      ].filter((key, index, all): key is string => !!key && all.indexOf(key) === index);
      if (!keys.length) throw new ApiError(503, "AI_PROVIDER_UNAVAILABLE");
      const outputInstruction = input.purpose === "character_dialogue"
        ? "Return one JSON object only. Do not invent factual claims; you may provide role-based advice expressly allowed by the task instructions."
        : "Return one JSON object only. Do not add facts or rules absent from the supplied context.";

      let lastError: ApiError = new ApiError(503, "AI_PROVIDER_UNAVAILABLE");
      for (const key of keys) {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 12_000);
        try {
          const response = await fetcher(endpoint, {
            method: "POST",
            headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              model: config.AI_MODEL,
              temperature: 0.2,
              max_tokens: 1200,
              response_format: { type: "json_object" },
              messages: [
                { role: "system", content: `${input.system}\n${outputInstruction}` },
                { role: "user", content: JSON.stringify(input.context) },
              ],
            }),
            signal: controller.signal,
          });
          if (!response.ok) {
            lastError = new ApiError(503, "AI_PROVIDER_UNAVAILABLE");
            continue;
          }

          const envelope = completionEnvelope.safeParse(await response.json());
          const content = envelope.success ? envelope.data.choices[0]?.message.content : null;
          if (!content) {
            lastError = new ApiError(502, "AI_OUTPUT_REJECTED");
            continue;
          }
          let candidate: unknown;
          try { candidate = JSON.parse(content); }
          catch {
            lastError = new ApiError(502, "AI_OUTPUT_REJECTED");
            continue;
          }
          const validated = input.schema.safeParse(candidate);
          if (!validated.success) {
            lastError = new ApiError(502, "AI_OUTPUT_REJECTED");
            continue;
          }
          return validated.data;
        } catch {
          lastError = new ApiError(503, "AI_PROVIDER_UNAVAILABLE");
        } finally {
          clearTimeout(timeout);
        }
      }
      throw lastError;
    },
  };
}

export type GroqAdapter = ReturnType<typeof createGroqAdapter>;
