import dotenv from "dotenv";
import path from "node:path";
import { MongoClient } from "mongodb";
import { settings, localUri } from "../src/config.js";
import { ensureCollectionsAndIndexes, publishVersion } from "../src/db/repository.js";
import { readSourcePair } from "../src/scenarios/schema.js";

dotenv.config({ quiet: true });

function argumentsOf(argv: string[]) {
  const result: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const item = argv[i];
    if (item === "--check" || item === "--publish") result[item.slice(2)] = true;
    else if (["--a", "--b", "--data"].includes(item)) result[item.slice(2)] = argv[++i] ?? "";
  }
  return result;
}

async function main() {
  const args = argumentsOf(process.argv.slice(2));
  if ((!args.check && !args.publish) || (args.check && args.publish) || typeof args.a !== "string" || typeof args.b !== "string" || typeof args.data !== "string") {
    console.error("Usage: npm run publish -w backend -- --check|--publish --a Simulation/<A>.md --b Simulation/<B>_Characters_AR.md --data <normalisation.json>");
    process.exitCode = 2;
    return;
  }
  // npm executes workspace scripts from backend/, while the documented source
  // paths are rooted at the project directory.
  const projectRoot = path.resolve(process.cwd(), "..");
  const sourceRoot = path.resolve(projectRoot, "Simulation");
  const aPath = path.resolve(projectRoot, args.a);
  const bPath = path.resolve(projectRoot, args.b);
  if (path.dirname(aPath) !== sourceRoot || path.dirname(bPath) !== sourceRoot) {
    console.error("Les sources A/B doivent être dans le dossier canonique Simulation/.");
    process.exitCode = 2;
    return;
  }
  const checked = await readSourcePair(aPath, bPath, path.resolve(projectRoot, args.data));
  if (!checked.valid || !checked.pair || !checked.manifest) {
    console.error("Paire refusée sans écriture.");
    for (const issue of checked.issues) console.error(`- ${issue}`);
    process.exitCode = 1;
    return;
  }
  console.log(`Paire valide : ${checked.pair.a.metadata.slug} v${checked.pair.a.metadata.version} · ${checked.pair.b.characters.length} personnages.`);
  if (args.check) return;

  const env = settings(process.env);
  if (env.NODE_ENV !== "development") throw Error("La publication depuis ce script est réservée à un environnement de développement.");
  const client = new MongoClient(env.MONGODB_URI, { tls: env.MONGODB_URI !== localUri, serverSelectionTimeoutMS: 5000 });
  try {
    const db = client.db(env.MONGODB_DB_NAME);
    await db.command({ ping: 1 });
    await ensureCollectionsAndIndexes(db);
    const result = await publishVersion(db, client, checked.pair, checked.manifest);
    console.log(result === "unchanged" ? "Version déjà publiée, aucune mutation." : "Version publiée et pointeur activé.");
  } finally { await client.close(); }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : "Échec de validation ou publication.");
  process.exitCode = 1;
});
