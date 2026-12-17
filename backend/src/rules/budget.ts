import { z } from "zod";
import type { ScenarioA } from "../scenarios/schema.js";

export const decisionRequestSchema = z.object({
  decisionType: z.string().min(1),
  payload: z.object({
    allocations: z.array(z.object({
      initiativeKey: z.string().min(1),
      amount: z.number().finite().nonnegative(),
      variantKey: z.string().min(1),
    }).strict()).min(1),
  }).strict(),
  justification: z.object({
    criteriaAr: z.string().trim().min(1).max(2000),
    evidenceUsed: z.array(z.string().min(1)),
    tradeoffsAr: z.string().trim().min(1).max(2000),
  }).strict(),
}).strict();

export function validateBudget(a: ScenarioA, eventApplied: boolean, discoveredFactIds: string[], input: unknown) {
  const request = decisionRequestSchema.safeParse(input);
  if (!request.success) return { schemaError: true as const };
  const { decisionType, payload, justification } = request.data;
  const rules = a.rules.budget;
  if (decisionType !== a.simulation.decisionType || !rules) return { unavailable: true as const };
  const violations: Array<{ ruleCode: string; field: string; messageAr: string }> = [];
  const permittedFacts = new Set(discoveredFactIds);
  const evidence = [...new Set(justification.evidenceUsed)];
  if (evidence.some((fact) => !permittedFacts.has(fact))) violations.push({ ruleCode: "UNKNOWN_EVIDENCE", field: "justification.evidenceUsed", messageAr: "اختر معلومات اكتشفتها في المحاكاة فقط." });
  const ruleByKey = new Map(rules.allocations.map((x) => [x.initiativeKey, x]));
  const seen = new Set<string>();
  for (const allocation of payload.allocations) {
    const rule = ruleByKey.get(allocation.initiativeKey);
    if (!rule) {
      violations.push({ ruleCode: "UNKNOWN_INITIATIVE", field: "payload.allocations", messageAr: "يتضمن التوزيع عنصرًا غير موجود في السيناريو." });
      continue;
    }
    if (seen.has(allocation.initiativeKey)) violations.push({ ruleCode: "DUPLICATE_INITIATIVE", field: "payload.allocations", messageAr: "لا تكرر عنصرًا في الخطة." });
    seen.add(allocation.initiativeKey);
    const variant = rule.variants.find((x) => x.variantKey === allocation.variantKey);
    if (!variant || variant.amount !== allocation.amount) violations.push({ ruleCode: "VARIANT_MISMATCH", field: `payload.allocations.${allocation.initiativeKey}.amount`, messageAr: "المبلغ لا يطابق الخيار المحدد." });
    if (allocation.amount > 0 && allocation.amount < rule.threshold) violations.push({ ruleCode: "BELOW_THRESHOLD", field: `payload.allocations.${allocation.initiativeKey}.amount`, messageAr: `الحد الأدنى لهذا العنصر هو ${rule.threshold}.` });
  }
  for (const rule of rules.allocations) if (!seen.has(rule.initiativeKey)) violations.push({ ruleCode: "ALLOCATION_REQUIRED", field: "payload.allocations", messageAr: "أكمل توزيع جميع العناصر." });
  const totalAllocated = payload.allocations.reduce((sum, x) => sum + x.amount, 0);
  const afterCommitments = rules.totalBudget - rules.committedAmount;
  const applicableCap = afterCommitments - rules.minReserve - (eventApplied ? rules.eventReduction : 0);
  const remainingReserve = afterCommitments - totalAllocated;
  if (totalAllocated > applicableCap) violations.push({ ruleCode: "CAP_EXCEEDED", field: "payload.allocations", messageAr: `إجمالي التوزيع (${totalAllocated}) يتجاوز السقف المتاح (${applicableCap}).` });
  if (remainingReserve < rules.minReserve) violations.push({ ruleCode: "RESERVE_BELOW_MINIMUM", field: "payload.allocations", messageAr: `يجب الحفاظ على احتياطي لا يقل عن ${rules.minReserve}.` });
  const calculatedState = {
    totalBudget: rules.totalBudget,
    committedAmount: rules.committedAmount,
    afterCommitments,
    minReserve: rules.minReserve,
    applicableCap,
    totalAllocated,
    remainingReserve,
    isValid: violations.length === 0,
    initiativeStatuses: rules.allocations.map((rule) => {
      const allocation = payload.allocations.find((x) => x.initiativeKey === rule.initiativeKey)!;
      return { initiativeKey: rule.initiativeKey, status: allocation.amount === 0 ? "deferred" : allocation.amount >= rule.threshold ? "executable" : "below_threshold", threshold: rule.threshold };
    }),
  };
  return { schemaError: false as const, unavailable: false as const, isValid: violations.length === 0, calculatedState, violations, normalized: request.data };
}
