import { z } from "zod";
import { validateBudget } from "./budget.js";
import type { ScenarioA } from "../scenarios/schema.js";

const text = z.string().trim().min(1).max(2000);
const reasoningText = z.string().trim().max(2000);
const common = z.object({
  decisionType: z.string().min(1),
  payload: z.record(z.string(), z.unknown()),
  justification: z.object({
    criteriaAr: reasoningText,
    evidenceUsed: z.array(z.string().min(1)).max(40),
    tradeoffsAr: reasoningText,
  }).strict(),
}).strict();
const slot = z.enum(["A", "B", "C", "D"]);
const sharedPayload = z.object({
  groupSlots: z.object({ userOrg: slot, otherOrg: slot, club: slot }).strict(),
  agreements: z.object({ userOrg: z.boolean(), otherOrg: z.boolean(), club: z.boolean(), facilities: z.boolean() }).strict(),
  supervisorConfirmed: z.boolean(),
  projectorConfirmed: z.boolean(),
  equipmentLocked: z.boolean(),
  handoffResponsible: reasoningText,
  resetPlan: reasoningText,
  contingencyAr: reasoningText,
}).strict();
const urgentPayload = z.object({
  option: z.enum(["annex", "small", "postpone"]),
  safeHold: z.boolean(),
  attendees: z.number().int().min(0).max(24),
  activityAdapted: z.boolean(),
  materialsReady: z.boolean(),
  budgetConfirmed: z.boolean(),
  leaderApproval: z.boolean(),
  participantConsent: z.boolean(),
  effectAcknowledged: z.boolean(),
  participantPlanAr: z.string().trim().max(1000).default(""),
  participantsNotified: z.boolean(),
  fallbackAr: reasoningText,
}).strict();

type Violation = { ruleCode: string; field: string; messageAr: string };
type Justification = { criteriaAr: string; evidenceUsed: string[]; tradeoffsAr: string };
type Normalized = { decisionType: string; payload: Record<string, unknown>; justification: Justification };
type Checked = { schemaError: false; unavailable: false; isValid: boolean; calculatedState: Record<string, unknown>; violations: Violation[]; normalized: Normalized };
type Failed = { schemaError: true } | { schemaError: false; unavailable: true };

function checked(a: ScenarioA, input: ReturnType<typeof common.parse>, violations: Violation[], calculatedState: Record<string, unknown>): Checked {
  return { schemaError: false, unavailable: false, isValid: violations.length === 0, calculatedState: { ...calculatedState, isValid: violations.length === 0 }, violations, normalized: input as Normalized };
}
function addMissingFacts(violations: Violation[], ids: string[], discovered: Set<string>) {
  for (const factId of ids) if (!discovered.has(factId)) violations.push({ ruleCode: "INFORMATION_REQUIRED", field: "justification.evidenceUsed", messageAr: `استكشف المعلومة «${factId}» من الشخصية المختصة قبل تثبيت القرار.` });
}
function checkEvidence(violations: Violation[], evidence: string[], discovered: Set<string>) {
  if (evidence.some((factId) => !discovered.has(factId))) violations.push({ ruleCode: "UNKNOWN_EVIDENCE", field: "justification.evidenceUsed", messageAr: "استخدم معلومات اكتشفتها في هذه الجلسة فقط." });
  if (new Set(evidence).size !== evidence.length) violations.push({ ruleCode: "DUPLICATE_EVIDENCE", field: "justification.evidenceUsed", messageAr: "لا تكرر المعلومة نفسها في قائمة الأدلة." });
  if (evidence.length < 2) violations.push({ ruleCode: "EVIDENCE_REQUIRED", field: "justification.evidenceUsed", messageAr: "اختر دليلين على الأقل من المعلومات المكتشفة." });
}
function requireEvidence(violations: Violation[], evidence: string[], requiredFactIds: string[]) {
  for (const factId of requiredFactIds) if (!evidence.includes(factId)) {
    violations.push({ ruleCode: "DECISION_EVIDENCE_REQUIRED", field: "justification.evidenceUsed", messageAr: `أضف المعلومة «${factId}» إلى الأدلة التي بنيت عليها القرار.` });
  }
}

export function validateScenarioDecision(a: ScenarioA, eventApplied: boolean, discoveredFactIds: string[], rawInput: unknown): Checked | Failed | ReturnType<typeof validateBudget> {
  const parsed = common.safeParse(rawInput);
  if (!parsed.success) return { schemaError: true };
  const input = parsed.data;
  if (input.decisionType !== a.simulation.decisionType) return { schemaError: false, unavailable: true };
  if (a.simulation.decisionType === "budget_allocation") return validateBudget(a, eventApplied, discoveredFactIds, rawInput);

  const discovered = new Set(discoveredFactIds);
  const violations: Violation[] = [];
  if (!input.justification.criteriaAr.trim()) violations.push({ ruleCode: "CRITERIA_REQUIRED", field: "justification.criteriaAr", messageAr: "اكتب معيارًا واحدًا على الأقل يوضح سبب اختيار هذا القرار." });
  if (!input.justification.tradeoffsAr.trim()) violations.push({ ruleCode: "TRADEOFFS_REQUIRED", field: "justification.tradeoffsAr", messageAr: "اكتب المفاضلة أو الأثر المتوقع لهذا القرار." });
  checkEvidence(violations, input.justification.evidenceUsed, discovered);
  if (a.simulation.decisionType === "shared_space_schedule") {
    const parsedPayload = sharedPayload.safeParse(input.payload);
    if (!parsedPayload.success) return { schemaError: true };
    const payload = parsedPayload.data;
    addMissingFacts(violations, ["other_org_tuesday_b", "club_equipment_access", "facility_registration"], discovered);
    requireEvidence(violations, input.justification.evidenceUsed, ["other_org_tuesday_b", "club_equipment_access", "facility_registration"]);
    const slots = Object.values(payload.groupSlots);
    if (new Set(slots).size !== slots.length) violations.push({ ruleCode: "SLOT_COLLISION", field: "payload.groupSlots", messageAr: "اسند لكل مجموعة فترة مختلفة؛ حجز القاعة لا يقبل التداخل." });
    if (Object.values(payload.agreements).some((agreed) => !agreed)) violations.push({ ruleCode: "PARTY_CONSENT", field: "payload.agreements", messageAr: "لا تعتمد الجدول قبل موافقة المجموعات المتأثرة ومسؤول المرافق." });
    if (!payload.equipmentLocked) violations.push({ ruleCode: "EQUIPMENT_UNPROTECTED", field: "payload.equipmentLocked", messageAr: "أكد بقاء معدات النادي في مكانها وإغلاق الخزانة." });
    if (!payload.handoffResponsible.trim() || !payload.resetPlan.trim()) violations.push({ ruleCode: "HANDOFF_UNDEFINED", field: "payload.handoffResponsible", messageAr: "حدد من يستلم القاعة ويعيدها وكيف توثق حالتها." });
    if (!payload.contingencyAr.trim()) violations.push({ ruleCode: "CONTINGENCY_REQUIRED", field: "payload.contingencyAr", messageAr: "حدد بديلًا إذا تعذر الموعد المتفق عليه." });
    if (payload.groupSlots.userOrg === "C") violations.push({ ruleCode: "PROJECTOR_UNAVAILABLE", field: "payload.groupSlots.userOrg", messageAr: "منظمتك تحتاج جهاز العرض، ولم يثبت توفره في الفترة C؛ استخدم A أو تحقق من B أو D." });
    if (payload.groupSlots.userOrg === "B" || payload.groupSlots.userOrg === "D") {
      addMissingFacts(violations, ["facility_projector_other"], discovered);
      if (!payload.projectorConfirmed) violations.push({ ruleCode: "PROJECTOR_UNCONFIRMED", field: "payload.projectorConfirmed", messageAr: "تحقق من عمل جهاز العرض في الفترة البديلة." });
    }
    if (!payload.supervisorConfirmed) violations.push({ ruleCode: "SUPERVISOR_REQUIRED", field: "payload.supervisorConfirmed", messageAr: "منظمتك قد تستقبل 18 شخصًا؛ أكد وجود المشرف المعتمد." });
    return checked(a, { ...input, payload }, violations, {
      decisionSummaryAr: "جدول استخدام القاعة", chosenSlots: payload.groupSlots,
      acceptedParties: Object.entries(payload.agreements).filter(([, agreed]) => agreed).map(([party]) => party),
      equipmentSecured: payload.equipmentLocked, handoffResponsible: payload.handoffResponsible,
      masteryAcquired: violations.length === 0,
    });
  }
  if (a.simulation.decisionType === "urgent_response") {
    const parsedPayload = urgentPayload.safeParse(input.payload);
    if (!parsedPayload.success) return { schemaError: true };
    const payload = parsedPayload.data;
    addMissingFacts(violations, ["main_room_closed", "approval_authority", "confirmed_attendance"], discovered);
    if (!payload.safeHold) violations.push({ ruleCode: "SAFETY_HOLD_REQUIRED", field: "payload.safeHold", messageAr: "أوقف توجيه المشاركين إلى القاعة المغلقة وأبلغ الفريق فورًا." });
    if (!payload.participantsNotified) violations.push({ ruleCode: "PARTICIPANTS_NOT_NOTIFIED", field: "payload.participantsNotified", messageAr: "حدد إشعارًا واضحًا للمشاركين عن المكان أو الموعد الجديد." });
    if (!payload.fallbackAr.trim()) violations.push({ ruleCode: "FALLBACK_REQUIRED", field: "payload.fallbackAr", messageAr: "حدد إجراءً بديلًا إذا تعذر تنفيذ اختيارك." });
    let expectedAttendees = payload.attendees;
    let cost = 0;
    let roomLabel = "";
    if (payload.option === "annex") {
      addMissingFacts(violations, ["annex_room", "workshop_goal", "adaptation_cost_time", "emergency_budget", "access_needs"], discovered);
      requireEvidence(violations, input.justification.evidenceUsed, ["annex_room", "emergency_budget", "approval_authority", "access_needs"]);
      roomLabel = "القاعة الملحقة";
      expectedAttendees = 18;
      cost = 120;
      if (payload.attendees !== 18) violations.push({ ruleCode: "ATTENDANCE_MISMATCH", field: "payload.attendees", messageAr: "عدد الحضور المؤكد للقاعة الملحقة هو 18 مشاركًا." });
      if (payload.attendees > 24) violations.push({ ruleCode: "CAPACITY_EXCEEDED", field: "payload.attendees", messageAr: "تتسع القاعة الملحقة لـ24 شخصًا فقط." });
      if (!payload.activityAdapted) violations.push({ ruleCode: "PROJECTOR_UNAVAILABLE", field: "payload.activityAdapted", messageAr: "القاعة الملحقة بلا جهاز إسقاط؛ عدّل العرض إلى بطاقات ولوحة ورقية." });
      if (!payload.materialsReady) violations.push({ ruleCode: "MATERIALS_NOT_READY", field: "payload.materialsReady", messageAr: "أكد تجهيز المواد البديلة خلال 15 دقيقة قبل بدء النشاط." });
      if (!payload.budgetConfirmed || !payload.leaderApproval) violations.push({ ruleCode: "SPENDING_NOT_APPROVED", field: "payload.budgetConfirmed", messageAr: "صرف 120 وحدة يحتاج تأكيد مسؤول الميزانية وموافقة رئيسة المنظمة." });
    } else if (payload.option === "small") {
      addMissingFacts(violations, ["small_room", "confirmed_attendance", "access_needs"], discovered);
      requireEvidence(violations, input.justification.evidenceUsed, ["small_room", "confirmed_attendance", "access_needs", "approval_authority"]);
      roomLabel = "القاعة الصغيرة";
      if (payload.attendees > 16) violations.push({ ruleCode: "CAPACITY_EXCEEDED", field: "payload.attendees", messageAr: "القاعة الصغيرة تتسع لـ16 شخصًا، وعدد الحضور المؤكد 18." });
      if (!payload.participantConsent) violations.push({ ruleCode: "ATTENDANCE_NOT_AGREED", field: "payload.participantConsent", messageAr: "لا تستبعد مشاركين اعتباطيًا؛ تواصل مع المتأثرين وسجل موافقتهم على خطة الحضور." });
      if (payload.attendees < 18 && !payload.effectAcknowledged) violations.push({ ruleCode: "ATTENDANCE_IMPACT_OMITTED", field: "payload.effectAcknowledged", messageAr: "اذكر أثر خفض الحضور على من لن تتسع لهم القاعة الصغيرة." });
      if (!payload.participantPlanAr.trim()) violations.push({ ruleCode: "PARTICIPANT_PLAN_REQUIRED", field: "payload.participantPlanAr", messageAr: "اكتب كيف ستتواصل مع المشاركين المتأثرين وتعالج أثر السعة قبل اعتماد القاعة الصغيرة." });
      if (!payload.leaderApproval) violations.push({ ruleCode: "LEADER_APPROVAL_REQUIRED", field: "payload.leaderApproval", messageAr: "تغيير مكان النشاط يحتاج اعتماد رئيسة المنظمة." });
    } else {
      addMissingFacts(violations, ["postponement_attendance"], discovered);
      requireEvidence(violations, input.justification.evidenceUsed, ["postponement_attendance", "approval_authority"]);
      roomLabel = "الموعد البديل في القاعة الرئيسية بعد الفحص";
      expectedAttendees = 14;
      if (payload.attendees !== 14) violations.push({ ruleCode: "POSTPONEMENT_ATTENDANCE", field: "payload.attendees", messageAr: "الموعد البديل يناسب 14 من أصل 18 مشاركًا مؤكدًا." });
      if (!payload.effectAcknowledged) violations.push({ ruleCode: "PARTICIPANT_IMPACT_OMITTED", field: "payload.effectAcknowledged", messageAr: "اذكر أثر غياب الأربعة الذين لا يستطيعون حضور الموعد البديل." });
      if (!payload.participantPlanAr.trim()) violations.push({ ruleCode: "PARTICIPANT_PLAN_REQUIRED", field: "payload.participantPlanAr", messageAr: "اكتب كيف ستتواصل مع الأربعة الذين لا يستطيعون الحضور وما الخطوة التي ستتخذها بشأن أثر الغياب." });
      if (!payload.leaderApproval) violations.push({ ruleCode: "LEADER_APPROVAL_REQUIRED", field: "payload.leaderApproval", messageAr: "التأجيل يحتاج اعتماد رئيسة المنظمة وإبلاغ المشاركين." });
    }
    return checked(a, { ...input, payload }, violations, {
      decisionSummaryAr: roomLabel, chosenOption: payload.option,
      expectedAttendees, resourcesConsumed: cost, remainingReserve: payload.option === "annex" ? 60 : 180,
      participantImpactAr: payload.option === "postpone" ? "أربعة من الحضور المؤكد لا يستطيعون الحضور في الموعد البديل." : "تمت مراعاة عدد الحضور المؤكد واحتياجات الوصول.",
      masteryAcquired: violations.length === 0,
    });
  }
  return { schemaError: false, unavailable: true };
}
