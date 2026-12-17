import { z } from "zod";

export const localUri = "mongodb://127.0.0.1:27017";
const required = z.string().trim().min(1);
const optionalSecret = z.string().trim().min(1).optional();
const config = z
  .object({
    NODE_ENV: z.enum(["development", "production"]),
    PORT: z.coerce.number().int().min(1).max(65535),
    MONGODB_URI: required.refine((value) => {
      if (value === localUri) return true;
      try {
        const url = new URL(value);
        return (
          url.protocol === "mongodb+srv:" &&
          url.hostname.endsWith(".mongodb.net") &&
          !url.search &&
          !url.hash
        );
      } catch {
        return false;
      }
    }),
    MONGODB_DB_NAME: z.literal("miras"),
    // Kept as a compatibility fallback for existing local environments.
    AI_PROVIDER_API_KEY: optionalSecret,
    GROQ_API_KEY_1: optionalSecret,
    GROQ_API_KEY_2: optionalSecret,
    GROQ_API_KEY_3: optionalSecret,
    AI_MODEL: required,
    CLIENT_ORIGIN: required.refine((value) => {
      try {
        return value === new URL(value).origin && /^https?:/.test(value);
      } catch {
        return false;
      }
    }),
  })
  .superRefine((env, ctx) => {
    if (!env.AI_PROVIDER_API_KEY && !env.GROQ_API_KEY_1 && !env.GROQ_API_KEY_2 && !env.GROQ_API_KEY_3) {
      ctx.addIssue({ code: "custom", path: ["GROQ_API_KEY_1"], message: "a server-side Groq key is required" });
    }
    if (env.NODE_ENV === "production") {
      for (const key of ["MONGODB_URI", "CLIENT_ORIGIN"] as const) {
        if (
          key === "MONGODB_URI"
            ? env[key] === localUri
            : !env[key].startsWith("https://")
        )
          ctx.addIssue({ code: "custom", path: [key], message: "invalid" });
      }
    }
  });
export function settings(input: NodeJS.ProcessEnv) {
  const result = config.safeParse(input);
  if (!result.success)
    throw new Error(
      "Configuration invalide — " +
        [...new Set(result.error.issues.map((i) => i.path[0]))].join(", "),
    );
  return result.data;
}
