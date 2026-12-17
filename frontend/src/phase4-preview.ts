import type { Decision, FactJournal, Report, Result, Review, TransferTest } from "./api";

const decision: Decision = {
  sessionStatus: "REVIEWING", decisionType: "budget_allocation", currentVersionNumber: 2,
  activeConstraints: { totalBudget: 12000, committedAmount: 1500, minReserve: 1000, applicableCap: 8500, eventApplied: true },
  latestDecision: { payload: { allocations: [
    { initiativeKey: "event", amount: 5000, variantKey: "full" },
    { initiativeKey: "training", amount: 3000, variantKey: "full" },
    { initiativeKey: "volunteer", amount: 2500, variantKey: "reduced" },
    { initiativeKey: "onboarding", amount: 0, variantKey: "deferred" },
  ] }, justification: { criteriaAr: "حافظت على الحد الأدنى للمبادرات الممولة مع إظهار أثر التأجيل.", evidenceUsed: ["fact_budget_available", "fact_event_minimum"], tradeoffsAr: "أجلت تهيئة الأعضاء الجدد وسجلت أثر ذلك." } },
  itemsToExamine: [
    { key: "event", titleAr: "فعالية مفتوحة للطلاب", requestedAmount: 5000 },
    { key: "training", titleAr: "برنامج تدريبي للأعضاء", requestedAmount: 3000 },
    { key: "volunteer", titleAr: "مبادرة تطوعية", requestedAmount: 4000 },
    { key: "onboarding", titleAr: "استقبال وتهيئة الأعضاء الجدد", requestedAmount: 2500 },
  ],
  allocationOptions: [
    { initiativeKey: "event", threshold: 3000, variants: [{ variantKey: "full", amount: 5000 }, { variantKey: "reduced", amount: 3000 }, { variantKey: "deferred", amount: 0 }] },
    { initiativeKey: "training", threshold: 1800, variants: [{ variantKey: "full", amount: 3000 }, { variantKey: "reduced", amount: 1800 }, { variantKey: "deferred", amount: 0 }] },
    { initiativeKey: "volunteer", threshold: 2500, variants: [{ variantKey: "full", amount: 4000 }, { variantKey: "reduced", amount: 2500 }, { variantKey: "deferred", amount: 0 }] },
    { initiativeKey: "onboarding", threshold: 1500, variants: [{ variantKey: "full", amount: 2500 }, { variantKey: "reduced", amount: 1500 }, { variantKey: "deferred", amount: 0 }] },
  ], decisionConfig: {}, resources: [], visibleConstraints: [], discoveredFacts: [],
};

const review: Review = {
  sessionStatus: "REVIEWING", decisionVersion: 2,
  activeEvent: { eventId: "support_delay", titleAr: "تأخر جزء من الدعم المتوقع", applicableCap: 8500 },
  meetingProgress: { totalParticipants: 5, acceptedCount: 1, pendingCount: 3, modificationRequestedCount: 1 },
  acknowledgedConstraints: [],
  activeInteraction: {
    _id: "preview_interaction", characterKey: "treasurer", nameAr: "أمين الصندوق", roleAr: "مسؤول الحسابات والقيود المالية",
    status: "modification_requested", messageAr: "بعد تأخر الدعم، بلغ التوزيع 10,500 وحدة وتجاوز سقف 8,500 بمقدار 2,000 وحدة. هل يمكن تخفيض الفعالية إلى نسختها المصغرة لحماية الاحتياطي؟",
    basis: [{ ruleCode: "POST_EVENT_CAP", labelAr: "بعد الالتزامات والاحتياطي، سقف التوزيع بعد الحدث 8,500 وحدة." }],
    affectedItems: ["event", "total_allocation"], followUpCount: 0, userResponseAr: null,
    proposal: { decisionVersion: 2, fieldLabelAr: "فعالية مفتوحة للطلاب — النسخة المصغرة", beforeAr: "5,000 وحدة — النسخة الكاملة", afterAr: "3,000 وحدة — النسخة المصغرة", impactAr: "يخفض إجمالي التوزيع 2,000 وحدة إلى 8,500 بالضبط؛ تبقى الفعالية قابلة للتنفيذ بنطاق مصغر، ويظل احتياطي 1,000 وحدة محفوظًا.", proposedPayload: { allocations: [{ initiativeKey: "event", amount: 3000, variantKey: "reduced" }, { initiativeKey: "training", amount: 3000, variantKey: "full" }, { initiativeKey: "volunteer", amount: 2500, variantKey: "reduced" }, { initiativeKey: "onboarding", amount: 0, variantKey: "deferred" }] }, validation: { isValid: true, violations: [], calculatedState: { applicableCap: 8500, totalAllocated: 8500, remainingReserve: 1000 } }, createdAt: "2026-12-17T17:00:00.000Z" },
  },
  participantsSummary: [
    { interactionId: "preview_1", characterKey: "president", nameAr: "رئيسة المنظمة", status: "accepted", reactivatedOnCurrentVersion: true, messageAr: "أؤيد الخطة لأنها توازن بين دعم المبادرات وحفظ الاحتياطي، وتوضح ما سيؤجل منها هذا الفصل." },
    { interactionId: "preview_2", characterKey: "treasurer", nameAr: "أمين الصندوق", status: "modification_requested", reactivatedOnCurrentVersion: true },
    { interactionId: "preview_3", characterKey: "event_lead", nameAr: "مسؤولة الفعالية", status: "pending", reactivatedOnCurrentVersion: true },
    { interactionId: "preview_4", characterKey: "training_coordinator", nameAr: "منسق التدريب", status: "pending", reactivatedOnCurrentVersion: true },
    { interactionId: "preview_5", characterKey: "volunteer_lead", nameAr: "منسقة المتطوعين", status: "pending", reactivatedOnCurrentVersion: true },
  ],
};

const facts: FactJournal = { totalCount: 2, facts: [
  { factId: "fact_budget_available", sourceCharacterKey: "treasurer", sourceNameAr: "أمين الصندوق", category: "budget", textAr: "المتاح للتوزيع قبل المستجد 9,500 وحدة، وينخفض السقف بعد تأخر الدعم مع حفظ الاحتياطي.", discoveredAt: "2026-12-15T15:05:00Z" },
  { factId: "fact_event_minimum", sourceCharacterKey: "event_lead", sourceNameAr: "مسؤولة الفعالية", category: "threshold", textAr: "النسخة المصغرة للفعالية قابلة للتنفيذ من 3,000 وحدة.", discoveredAt: "2026-12-15T15:06:00Z" },
] };

const result: Result = {
  sessionStatus: "REVIEWING", canApprove: false, blockingReasons: ["اعتراض سقف الميزانية لم يُحسم بعد؛ لا اعتماد ولا تنفيذ قبل معالجة الاعتراض ومراجعة بقية الأعضاء."],
  finalDecision: null,
  partyValidations: review.participantsSummary.map(({ characterKey, nameAr, status }) => ({ characterKey, nameAr, status })),
  modificationsSummary: [],
  outcome: null,
};

const indicatorKeys = ["informationGathering", "evidenceUsage", "alternativesAnalysis", "criteriaDefinition", "resourceAndConstraintCompliance", "stakeholderCoordination", "justificationClarity", "tradeoffIdentification", "changeAdaptation", "consequenceCommunication", "decisionRevision"];
const report: Report = {
  skillIndicators: Object.fromEntries(indicatorKeys.map((key) => [key, { observed: key === "informationGathering" || key === "evidenceUsage", evidenceCount: key === "informationGathering" ? 2 : key === "evidenceUsage" ? 1 : 0 }])),
  observations: [{ indicatorKey: "informationGathering", observedActionAr: "طلبت معرفة الحد الأدنى لتكلفة التدريب قبل تثبيت المبلغ.", relatedRuleOrInfoAr: "الحد الأدنى الموثق لتنفيذ التدريب.", producedEffectAr: "أظهرت المعلومة أثرها في مراجعة التوزيع.", concreteImprovementAr: "في تجربة لاحقة، تحقّق أيضًا ممن سيتولى تنفيذ النسخة المختصرة." }],
  decisionOutcome: result.outcome, transferCompleted: false, generatedAt: "2026-12-16T12:00:00.000Z", transferResult: null,
};
const transferTest: TransferTest = {
  sessionStatus: "REPORT_READY", alreadySubmitted: false, previousResult: null,
  transferTest: {
    contextAr: "فريق طلابي جديد لديه ميزانية صغيرة ومبادرة واحدة وطلبات متنافسة.",
    questionAr: "ما المعيار الأول الذي ستعتمده لتوزيع الميزانية الصغيرة؟ ولماذا؟",
    format: "structured_plus_justification",
    options: [
      { optionKey: "minimum_requirements", labelAr: "تأمين الحد الأدنى للمتطلبات قبل تمويل الأنشطة الثانوية." },
      { optionKey: "equal_distribution", labelAr: "توزيع المبلغ بالتساوي على جميع الطلبات." },
    ],
  },
};

export const phase4Preview = { decision, review, facts, result, report, transferTest };
