import dotenv from "dotenv";
import { MongoClient } from "mongodb";
import { settings, localUri } from "./config.js";
import { createGroqAdapter } from "./ai/groq.js";
import { createAccountAuth } from "./auth/accounts.js";
import { createRepository, ensureCollectionsAndIndexes } from "./db/repository.js";
import { app } from "./routes/app.js";

dotenv.config({ quiet: true });

function startupDiagnostic(error: unknown) {
  const message = error instanceof Error ? error.message : "";
  if (/server selection timed out|timed out after/i.test(message)) {
    return "MongoDB connection timed out. Check the Atlas cluster status, allowlist this computer's current public IP in Atlas Network Access, and confirm outbound access on port 27017.";
  }
  if (/querySrv|ENOTFOUND|EAI_AGAIN/i.test(message)) {
    return "MongoDB Atlas DNS lookup failed. Check the cluster hostname and DNS connection.";
  }
  if (/authentication failed|bad auth/i.test(message)) {
    return "MongoDB authentication failed. Check the database user's credentials and permissions.";
  }
  if (/TLS|SSL|certificate/i.test(message)) {
    return "MongoDB TLS connection failed. Check the system clock and certificate trust.";
  }
  if (error instanceof Error) return `MongoDB connection or startup failed (${error.name}).`;
  return "MongoDB connection or startup failed.";
}

async function start() {
  const env = settings(process.env);
  if (env.NODE_ENV !== "development") throw Error("Production requires the host identity verifier");
  const client = new MongoClient(env.MONGODB_URI, {
    tls: env.MONGODB_URI !== localUri,
    serverSelectionTimeoutMS: 5000,
  });
  try {
    const db = client.db(env.MONGODB_DB_NAME);
    await db.command({ ping: 1 });
    await ensureCollectionsAndIndexes(db);
    const accountAuth = createAccountAuth(db);
    const repository = createRepository(client, db, createGroqAdapter(env));
    const server = app(env.CLIENT_ORIGIN, accountAuth.verify, repository, accountAuth).listen(env.PORT, "localhost", () => {
      console.log(`Local MIRAS API listening on port ${env.PORT}`);
    });
    server.on("error", () => {
      console.error("API port unavailable");
      process.exit(1);
    });
  } catch (error) {
    await client.close().catch(() => undefined);
    throw Error(startupDiagnostic(error));
  }
}

start().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
