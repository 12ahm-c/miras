import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const text = z.string().trim().min(1);
const id = z.string().regex(/^[a-z0-9][a-z0-9_-]{1,79}$/);
const metadata = z.object({
  simulationNumber: z.number().int().min(1).max(6),
  slug: id,
  version: z.number().int().positive(),
}).strict();
const resource = z.object({ key: id, labelAr: text, value: z.number().finite().nonnegative(), unitAr: text }).strict();
const visibleConstraint = z.object({ key: id, labelAr: text }).strict();
const item = z.object({ key: id, titleAr: text, requestedAmount: z.number().finite().nonnegative().optional() }).strict();
const screen = z.object({
  key: id,
  titleAr: text,
  panels: z.array(z.object({ key: id, titleAr: text }).strict()).min(1),
}).strict();
const step = z.object({
  number: z.number().int().min(1).max(8),
  titleAr: text,
  screenKey: id,
  actionsAr: z.array(text).min(1),
  userFields: z.array(z.object({ key: id, labelAr: text, type: z.enum(["text", "amount", "choice", "checkbox"]) }).strict()),
  exitConditions: z.array(text).min(1),
}).strict();
const budgetRules = z.object({
  totalBudget: z.number().finite().positive(),
  committedAmount: z.number().finite().nonnegative(),
  minReserve: z.number().finite().nonnegative(),
  eventReduction: z.number().finite().nonnegative().default(0),
  allocations: z.array(z.object({
    initiativeKey: id,
    threshold: z.number().finite().nonnegative(),
    variants: z.array(z.object({ variantKey: id, amount: z.number().finite().nonnegative() }).strict()).min(1),
  }).strict()).min(1),
}).strict();

const aSchema = z.object({
  metadata,
  simulation: z.object({
    titleAr: text,
    titleFr: text,
    descriptionAr: text,
    roleAr: text,
    durationMinutes: z.object({ min: z.number().positive(), max: z.number().positive() }).strict().refine((v) => v.max >= v.min),
    skills: z.array(text).min(1),
    decisionType: z.enum(["budget_allocation", "initiative_selection", "shared_space_schedule", "event_plan", "urgent_response", "complaint_procedure"]),
    stepLabelAr: text,
  }).strict(),
  decisionConfig: z.record(z.string(), z.unknown()).optional(),
  contextAr: text,
  briefingAr: text,
  objectiveAr: text,
  deadlineAr: text,
  visibleInformation: z.array(z.object({ key: id, descriptionAr: text }).strict()).min(1),
  discoverableInformation: z.array(z.object({ factId: id, sourceCharacterKey: id, descriptionAr: text }).strict()).min(1),
  resources: z.array(resource).min(1),
  visibleConstraints: z.array(visibleConstraint).min(1),
  itemsToExamine: z.array(item).min(1),
  screens: z.array(screen).length(4),
  steps: z.array(step).length(8).refine((xs) => xs.every((x, i) => x.number === i + 1)),
  exitConditions: z.object({
    discoverToDecide: z.object({ requiredFactIds: z.array(id), minimumFacts: z.number().int().nonnegative().default(0) }).strict(),
  }).strict(),
  rules: z.object({ budget: budgetRules.optional() }).strict(),
  validationRules: z.array(z.object({ ruleCode: id, descriptionAr: text, field: z.string().optional() }).strict()).min(1),
  events: z.array(z.object({ id, titleAr: text, descriptionAr: text, trigger: z.record(z.string(), z.unknown()).refine((x) => Object.keys(x).length > 0) }).strict()),
  consequences: z.array(z.object({ id, trigger: z.string().min(1), descriptionAr: text }).strict()).min(1),
  revisionConditions: z.array(text).min(1),
  outcomes: z.array(z.object({ id, titleAr: text, descriptionAr: text }).strict()).min(1),
  report: z.object({ titleAr: text, sections: z.array(z.object({ key: id, titleAr: text, criteria: z.array(text).min(1) }).strict()).min(1) }).strict(),
  transferTest: z.record(z.string(), z.unknown()).refine((x) => Object.keys(x).length > 0),
  acceptanceCriteria: z.array(text).min(1),
}).strict();

const character = z.object({
  key: id,
  nameAr: text,
  roleAr: text,
  avatarUrl: z.string().optional(),
  avatarKey: id.optional(),
  active: z.boolean().default(true),
  knownFacts: z.array(z.object({ factId: id, category: id, textAr: text }).strict()).min(1),
  unknownTopics: z.array(text).min(1),
  interests: z.array(text).min(1),
  questionTemplates: z.array(z.object({ id, messageAr: z.string().trim().min(3).max(1000), replyAr: text, factIds: z.array(id) }).strict()).min(1),
  objections: z.array(z.object({ id, conditionAr: text, ruleRef: id, messageAr: text, affectedItems: z.array(id) }).strict()),
  objectionCriteria: z.array(text).min(1),
  expectedResponses: z.array(text).min(1),
  acceptanceCriteria: z.array(text).min(1),
  clarificationCriteria: z.array(text).min(1),
  modificationCriteria: z.array(text).min(1),
  followUpPrompts: z.array(text).min(1),
  dialogueLimits: z.array(text).min(1),
  outOfScopeReplyAr: text,
  suggestedRedirects: z.array(z.object({ characterKey: id, messageAr: text }).strict()),
}).strict().refine((c) => !!c.avatarKey || !!c.avatarUrl, { message: "avatarKey ou avatarUrl requis" });
const bSchema = z.object({ metadata, characters: z.array(character).min(2) }).strict();

export type ScenarioA = z.infer<typeof aSchema>;
export type ScenarioB = z.infer<typeof bSchema>;
export type ScenarioPair = { a: ScenarioA; b: ScenarioB };
export type SourceManifest = {
  aPath: string;
  bPath: string;
  aSha256: string;
  bSha256: string;
  aSections: Record<string, string>;
  bSections: Record<string, string>;
};

export function validatePair(aValue: unknown, bValue: unknown) {
  const a = aSchema.safeParse(aValue);
  const b = bSchema.safeParse(bValue);
  const issues: string[] = [];
  if (!a.success) issues.push(...a.error.issues.map((i) => `A ${i.path.join(".") || "document"}: ${i.message}`));
  if (!b.success) issues.push(...b.error.issues.map((i) => `B ${i.path.join(".") || "document"}: ${i.message}`));
  if (a.success && b.success) {
    if (a.data.metadata.slug !== b.data.metadata.slug) issues.push("A/B metadata.slug: les identifiants ne correspondent pas");
    if (a.data.metadata.version !== b.data.metadata.version) issues.push("A/B metadata.version: les versions ne correspondent pas");
    if (a.data.metadata.simulationNumber !== b.data.metadata.simulationNumber) issues.push("A/B metadata.simulationNumber: les numéros ne correspondent pas");
    const characters = new Map(b.data.characters.map((c) => [c.key, c]));
    const characterKeys = [...characters.keys()];
    if (new Set(characterKeys).size !== characterKeys.length) issues.push("B characters.key: clé de personnage en double");
    const bFactIds = b.data.characters.flatMap((c) => c.knownFacts.map((f) => f.factId));
    if (new Set(bFactIds).size !== bFactIds.length) issues.push("B characters.knownFacts.factId: identifiant de fait en double");
    for (const character of b.data.characters) {
      for (const template of character.questionTemplates) {
        for (const factId of template.factIds) if (!character.knownFacts.some((f) => f.factId === factId)) issues.push(`B characters.${character.key}.questionTemplates.${template.id}: fait ${factId} absent du personnage`);
      }
      for (const redirect of character.suggestedRedirects) if (!characters.has(redirect.characterKey)) issues.push(`B characters.${character.key}.suggestedRedirects: personnage ${redirect.characterKey} absent`);
    }
    for (const fact of a.data.discoverableInformation) {
      const source = characters.get(fact.sourceCharacterKey);
      if (!source || !source.knownFacts.some((x) => x.factId === fact.factId)) issues.push(`A discoverableInformation.${fact.factId}: fait non défini dans B pour ${fact.sourceCharacterKey}`);
    }
    for (const factId of a.data.exitConditions.discoverToDecide.requiredFactIds) if (!a.data.discoverableInformation.some((x) => x.factId === factId)) issues.push(`A exitConditions.discoverToDecide: fait requis ${factId} absent`);
    const screenKeys = a.data.screens.map((x) => x.key);
    if (new Set(screenKeys).size !== screenKeys.length) issues.push("A screens.key: clé d’écran en double");
    for (const item of a.data.steps) if (!screenKeys.includes(item.screenKey)) issues.push(`A steps.${item.number}: écran ${item.screenKey} absent`);
    if (a.data.simulation.decisionType === "budget_allocation" && !a.data.rules.budget) issues.push("A rules.budget: requis pour budget_allocation");
    if (a.data.rules.budget) {
      const ruleKeys = a.data.rules.budget.allocations.map((x) => x.initiativeKey);
      if (new Set(ruleKeys).size !== ruleKeys.length) issues.push("A rules.budget.allocations: initiativeKey en double");
      if (a.data.itemsToExamine.some((x) => !ruleKeys.includes(x.key))) issues.push("A itemsToExamine: clé absente des règles budgétaires");
      if (a.data.rules.budget.allocations.some((rule) => new Set(rule.variants.map((x) => x.variantKey)).size !== rule.variants.length)) issues.push("A rules.budget.allocations: variantKey en double");
    }
  }
  return { valid: issues.length === 0, issues, a: a.success ? a.data : undefined, b: b.success ? b.data : undefined };
}

function hasHeading(content: Buffer, heading: string) {
  const escaped = heading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`^#{1,6}\\s+${escaped}\\s*$`, "im").test(content.toString("utf8"));
}

export async function readSourcePair(aPath: string, bPath: string, normalizedPath: string) {
  const [aBytes, bBytes, normalized] = await Promise.all([readFile(aPath), readFile(bPath), readFile(normalizedPath, "utf8").then(JSON.parse)]);
  const pair = normalized as { a?: unknown; b?: unknown; sourceManifest?: Partial<SourceManifest> };
  const manifestValue = z.object({ aSections: z.record(z.string(), text), bSections: z.record(z.string(), text) }).safeParse(pair.sourceManifest);
  if (!manifestValue.success) return { issues: ["sourceManifest: références de rubriques A/B absentes"], pair: undefined, manifest: undefined };
  const manifest: SourceManifest = {
    aPath: path.basename(aPath), bPath: path.basename(bPath),
    aSha256: createHash("sha256").update(aBytes).digest("hex"), bSha256: createHash("sha256").update(bBytes).digest("hex"),
    ...manifestValue.data,
  };
  const aCanonical = manifest.aPath.match(/^Simulation_(\d+)_([A-Za-z0-9_]+)_AR\.md$/);
  const bCanonical = manifest.bPath.match(/^Simulation_(\d+)_([A-Za-z0-9_]+)_Characters_AR\.md$/);
  const issues: string[] = [];
  if (!aCanonical || !bCanonical || aCanonical[1] !== bCanonical[1] || aCanonical[2] !== bCanonical[2]) issues.push("sourceManifest: noms A/B hors convention ou identifiants différents du cahier § 21.2");
  const saved = pair.sourceManifest as Record<string, unknown>;
  if (saved.aPath !== manifest.aPath || saved.bPath !== manifest.bPath || saved.aSha256 !== manifest.aSha256 || saved.bSha256 !== manifest.bSha256) issues.push("sourceManifest: noms et empreintes SHA-256 des fichiers A/B non concordants");
  for (const [field, heading] of Object.entries(manifest.aSections)) if (!hasHeading(aBytes, heading)) issues.push(`A ${field}: rubrique Markdown introuvable (${heading})`);
  for (const [field, heading] of Object.entries(manifest.bSections)) if (!hasHeading(bBytes, heading)) issues.push(`B ${field}: rubrique Markdown introuvable (${heading})`);
  for (const key of ["simulation", "contextAr", "briefingAr", "objectiveAr", "deadlineAr", "visibleInformation", "discoverableInformation", "resources", "visibleConstraints", "itemsToExamine", "screens", "steps", "exitConditions", "rules", "validationRules", "events", "consequences", "revisionConditions", "outcomes", "report", "transferTest", "acceptanceCriteria"]) if (!manifest.aSections[key]) issues.push(`A sourceManifest: rubrique source requise absente (${key})`);
  for (const key of ["characters", "knownFacts", "unknownTopics", "interests", "questionTemplates", "objections", "objectionCriteria", "expectedResponses", "acceptanceCriteria", "clarificationCriteria", "modificationCriteria", "followUpPrompts", "dialogueLimits", "suggestedRedirects"]) if (!manifest.bSections[key]) issues.push(`B sourceManifest: rubrique source requise absente (${key})`);
  if (issues.length) return { issues, pair: undefined, manifest };
  const checked = validatePair(pair.a, pair.b);
  return { ...checked, issues: [...issues, ...checked.issues], valid: checked.valid && !issues.length, pair: checked.valid && !issues.length ? { a: checked.a!, b: checked.b! } : undefined, manifest };
}
