const base = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "");

export type ApiEnvelope<T> = { success: boolean; data: T; error: null | { code: string; message: string }; meta: unknown };
export type SimulationCard = {
  _id: string; slug: string; titleAr: string; titleFr: string; descriptionAr: string;
  roleAr: string; durationMinutes: { min: number; max: number }; skills: string[];
  scenarioVersion: number; status: "published";
};
export type Snapshot = {
  session: { _id: string; currentStep: "discover" | "decide" | "review" | "result"; scenarioVersion: number; status: string };
  simulation: { titleAr: string; slug: string; roleAr: string; stepLabelAr: string; decisionType: string };
  navigation: { canAccessDiscover: boolean; canAccessDecide: boolean; canAccessReview: boolean; canAccessResult: boolean };
};
export type CharacterCard = { key: string; nameAr: string; roleAr: string; avatarKey?: string; avatarUrl?: string; questionTemplates: Array<{ id: string; messageAr: string }> };
export type Discovery = {
  contextAr: string; briefingAr: string; objectiveAr: string; deadlineAr: string;
  resources: Array<{ key: string; labelAr: string; value: number; unitAr: string }>;
  visibleConstraints: Array<{ key: string; labelAr: string }>;
  itemsToExamine: Array<{ key: string; titleAr: string; requestedAmount?: number }>;
  characters: CharacterCard[];
  discoveredFacts: Array<{ factId: string; sourceCharacterKey: string; sourceNameAr: string; category: string; textAr: string; discoveredAt: string }>;
};
export type FactJournal = { facts: Discovery["discoveredFacts"]; totalCount: number };
export type Decision = {
  sessionStatus: string; decisionType: string; currentVersionNumber: number;
  activeConstraints: { totalBudget: number; committedAmount: number; minReserve: number; applicableCap: number; eventApplied: boolean };
  latestDecision: null | { payload: Record<string, unknown> & { allocations?: Array<{ initiativeKey: string; amount: number; variantKey: string }> }; justification: { criteriaAr: string; evidenceUsed: string[]; tradeoffsAr: string } };
  itemsToExamine: Discovery["itemsToExamine"];
  allocationOptions: Array<{ initiativeKey: string; threshold: number; variants: Array<{ variantKey: string; amount: number }> }>;
  decisionConfig: Record<string, unknown>;
  resources: Discovery["resources"];
  visibleConstraints: Discovery["visibleConstraints"];
  discoveredFacts: Discovery["discoveredFacts"];
};
export type Validation = {
  isValid: boolean;
  calculatedState: { totalBudget: number; committedAmount: number; afterCommitments: number; minReserve: number; applicableCap: number; totalAllocated: number; remainingReserve: number; initiativeStatuses: Array<{ initiativeKey: string; status: string; threshold: number }> };
  violations: Array<{ ruleCode: string; field: string; messageAr: string }>;
};
export type ReviewStatus = "pending" | "accepted" | "clarification_requested" | "modification_requested";
export type ReviewProposal = { decisionVersion: number; fieldLabelAr: string; beforeAr: string; afterAr: string; impactAr: string; proposedPayload: Record<string, unknown>; proposedJustification?: { criteriaAr: string; evidenceUsed: string[]; tradeoffsAr: string }; factsToDiscover?: Array<{ factId: string; sourceNameAr: string; textAr: string }>; validation: { isValid: boolean; violations: Array<{ ruleCode: string; messageAr: string }>; calculatedState: Record<string, unknown> }; createdAt: string };
export type Review = {
  sessionStatus: string;
  decisionVersion: number;
  activeEvent: null | { eventId: string; titleAr: string; applicableCap?: number };
  meetingProgress: { totalParticipants: number; acceptedCount: number; pendingCount: number; modificationRequestedCount: number };
  blockingReasons?: string[];
  acknowledgedConstraints: Array<{ interactionId: string; decisionVersion: number; characterKey: string; nameAr: string; constraintAr: string; createdAt: string }>;
  activeInteraction: null | {
    _id: string; characterKey: string; nameAr: string; roleAr: string; avatarUrl?: string;
    status: ReviewStatus; messageAr: string; basis: Array<{ ruleCode: string; labelAr: string }>;
    affectedItems: string[]; followUpCount: number; userResponseAr: string | null;
    userDisposition?: "accepted_as_constraint" | "proposal_applied" | null; proposal?: ReviewProposal | null;
  };
  participantsSummary: Array<{
    interactionId: string; characterKey: string; nameAr: string; roleAr?: string;
    status: ReviewStatus; reactivatedOnCurrentVersion: boolean; summaryAr?: string;
    messageAr?: string; basis?: Array<{ ruleCode: string; labelAr: string }>;
    fieldLabelAr?: string; reasonAr?: string; actionAr?: string;
    userDisposition?: "accepted_as_constraint" | "proposal_applied" | null;
    proposal?: ReviewProposal | null;
  }>;
};
export type Result = {
  sessionStatus: string;
  canApprove: boolean;
  blockingReasons: string[];
  approvalJustificationAr?: string | null;
  finalDecision: null | {
    versionNumber: number; decisionType: string;
    payload: Record<string, unknown> & { allocations?: Array<{ initiativeKey: string; titleAr?: string; amount: number; variantKey?: string }> };
    justification: { criteriaAr: string; evidenceUsed: string[]; tradeoffsAr: string };
    calculatedState?: Record<string, unknown>;
  };
  partyValidations: Array<{ characterKey: string; nameAr: string; status: ReviewStatus }>;
  modificationsSummary: Array<{ fromVersion: number; toVersion: number; changeReason: string; summaryAr: string }>;
  outcome: null | {
    resourcesConsumed: number; remainingReserve: number; executedItems: string[];
    reducedItems: string[]; deferredItems: string[]; objectiveCoverage?: number;
    metrics: Record<string, number | string | boolean>;
  };
  supportsTransferTest?: boolean;
};
export type Report = {
  _id?: string; sessionId?: string;
  skillIndicators: Record<string, { observed: boolean; evidenceCount?: number }>;
  observations: Array<{
    indicatorKey: string; observedActionAr: string; relatedRuleOrInfoAr: string;
    producedEffectAr: string; concreteImprovementAr: string; fullCommentAr?: string;
  }>;
  decisionOutcome: Result["outcome"];
  transferCompleted: boolean; generatedAt: string;
  transferResult?: null | { submittedAt: string; feedbackAr: string; observedTransferIndicators: string[] };
};
// `options` remains source-defined: the canonical transfer-test schema is still open.
export type TransferTest = {
  sessionStatus: string;
  transferTest: Record<string, unknown>;
  alreadySubmitted: boolean;
  previousResult: Report["transferResult"];
};
export type DecisionVersion = {
  _id?: string; versionNumber: number; decisionType: string;
  payload: Record<string, unknown> & { allocations?: Array<{ initiativeKey: string; amount: number; variantKey: string }> };
  justification: { criteriaAr: string; evidenceUsed: string[]; tradeoffsAr: string };
  calculatedState: { totalAllocated: number; remainingReserve: number; applicableCap?: number };
  changeReason: "initial" | "event_adaptation" | "review_revision"; createdAt: string;
};
export type SaveDecisionVersionResult = {
  decisionVersion: DecisionVersion;
  triggeredEvent: null | { triggered: boolean; eventId: string; titleAr: string; descriptionAr: string; updatedConstraints: { applicableCap: number } };
  session: { status: string; currentStep: Snapshot["session"]["currentStep"]; currentDecisionVersion: number };
};

function auth(identity: string): HeadersInit {
  const hostToken = (window as Window & { MIRAS_AUTH_TOKEN?: string }).MIRAS_AUTH_TOKEN;
  const token = identity || hostToken || "";
  return token ? { Authorization: `Bearer ${token}` } : {};
}
async function request<T>(path: string, identity = "", init: RequestInit = {}): Promise<{ data: T; meta: unknown }> {
  const headers = new Headers(auth(identity));
  if (init.body) headers.set("Content-Type", "application/json");
  new Headers(init.headers).forEach((value, key) => headers.set(key, value));
  const response = await fetch(base + path, { ...init, headers, cache: "no-store" });
  const body = await response.json() as ApiEnvelope<T>;
  if (!response.ok || !body.success) {
    const code = body.error?.code ?? "NETWORK_ERROR";
    if (response.status === 401 && code === "AUTH_REQUIRED") window.dispatchEvent(new Event("miras:auth-expired"));
    throw new Error(code);
  }
  return { data: body.data, meta: body.meta };
}
export type AuthUser = { id: string; name: string; email: string };
export async function registerAccount(input: { name: string; email: string; password: string }) {
  return (await request<{ token: string; user: AuthUser }>("/api/auth/register", "", { method: "POST", body: JSON.stringify(input) })).data;
}
export async function loginAccount(input: { email: string; password: string }) {
  return (await request<{ token: string; user: AuthUser }>("/api/auth/login", "", { method: "POST", body: JSON.stringify(input) })).data;
}
export async function loadCurrentUser(token: string, signal?: AbortSignal) {
  return (await request<{ user: AuthUser }>("/api/auth/me", token, { signal })).data.user;
}
export async function logoutAccount(token: string) {
  return request<{ loggedOut: boolean }>("/api/auth/logout", token, { method: "POST", body: "{}" });
}
export async function listSimulations(signal?: AbortSignal) {
  return (await request<SimulationCard[]>("/api/simulations", "", { signal })).data;
}
export async function createSession(slug: string, identity: string) {
  return (await request<{ session: { _id: string } }>(`/api/simulations/${encodeURIComponent(slug)}/sessions`, identity, { method: "POST", body: "{}" })).data.session;
}
export async function loadSession(id: string, identity: string, signal?: AbortSignal) {
  return (await request<Snapshot>(`/api/sessions/${encodeURIComponent(id)}`, identity, { signal })).data;
}
export async function loadDiscovery(id: string, identity: string, signal?: AbortSignal) {
  return (await request<Discovery>(`/api/sessions/${encodeURIComponent(id)}/discovery`, identity, { signal })).data;
}
export async function loadFacts(id: string, identity: string, characterKey?: string, signal?: AbortSignal) {
  const query = characterKey ? `?characterKey=${encodeURIComponent(characterKey)}` : "";
  return (await request<FactJournal>(`/api/sessions/${encodeURIComponent(id)}/facts${query}`, identity, { signal })).data;
}
export async function askCharacter(id: string, identity: string, characterKey: string, messageAr: string, templateId?: string, language: "en" | "ar" = "en") {
    return (await request<{ characterKey: string; replyAr: string; reply: string; newlyDiscoveredFacts: Discovery["discoveredFacts"]; outOfKnowledgeScope: boolean }>(
    `/api/sessions/${encodeURIComponent(id)}/characters/${encodeURIComponent(characterKey)}/messages`, identity,
      { method: "POST", body: JSON.stringify({ ...(templateId ? { templateId } : {}), messageAr, language }) },
  )).data;
}
export async function loadDecision(id: string, identity: string, signal?: AbortSignal) {
  return (await request<Decision>(`/api/sessions/${encodeURIComponent(id)}/decision/current`, identity, { signal })).data;
}
export async function validateDecision(id: string, identity: string, body: unknown) {
  return (await request<Validation>(`/api/sessions/${encodeURIComponent(id)}/decision/validate`, identity, { method: "POST", body: JSON.stringify(body) })).data;
}
export async function saveDecisionVersion(id: string, identity: string, body: {
  decisionType: string; payload: NonNullable<Decision["latestDecision"]>["payload"];
  justification: NonNullable<Decision["latestDecision"]>["justification"];
  changeReason: DecisionVersion["changeReason"];
}) {
  return (await request<SaveDecisionVersionResult>(`/api/sessions/${encodeURIComponent(id)}/decision/versions`, identity, { method: "POST", body: JSON.stringify(body) })).data;
}
export async function loadDecisionVersions(id: string, identity: string, signal?: AbortSignal) {
  return (await request<{ versions: DecisionVersion[] }>(`/api/sessions/${encodeURIComponent(id)}/decision/versions`, identity, { signal })).data;
}
export async function changeStep(id: string, identity: string, targetStep: string) {
  return (await request<{ session: { currentStep: Snapshot["session"]["currentStep"]; status: string } }>(
    `/api/sessions/${encodeURIComponent(id)}/step`, identity, { method: "PATCH", body: JSON.stringify({ targetStep }) },
  )).data.session;
}
export async function loadReview(id: string, identity: string, signal?: AbortSignal) {
  return (await request<Review>(`/api/sessions/${encodeURIComponent(id)}/review/current`, identity, { signal })).data;
}
export async function acceptReviewConstraint(id: string, identity: string, interactionId: string) {
  return (await request<{ recorded: boolean; constraintAr: string; characterKey: string }>(`/api/sessions/${encodeURIComponent(id)}/review/${encodeURIComponent(interactionId)}/constraint`, identity, { method: "POST" })).data;
}
export async function prepareReviewProposal(id: string, identity: string, interactionId: string) {
  return (await request<{ proposal: ReviewProposal }>(`/api/sessions/${encodeURIComponent(id)}/review/${encodeURIComponent(interactionId)}/proposal`, identity, { method: "POST" })).data;
}
export async function applyReviewProposal(id: string, identity: string, interactionId: string) {
  return (await request<{ decisionVersion: number; status: string; currentStep: string; validation: { isValid: boolean; violations: Array<{ ruleCode: string; messageAr: string }> } }>(`/api/sessions/${encodeURIComponent(id)}/review/${encodeURIComponent(interactionId)}/apply`, identity, { method: "POST" })).data;
}
export async function respondToReview(id: string, identity: string, interactionId: string, userResponseAr: string) {
  return (await request(`/api/sessions/${encodeURIComponent(id)}/review/${encodeURIComponent(interactionId)}/respond`, identity, {
    method: "POST", body: JSON.stringify({ userResponseAr }),
  })).data;
}
export async function followUpReview(id: string, identity: string, interactionId: string, messageAr: string) {
  return (await request(`/api/sessions/${encodeURIComponent(id)}/review/${encodeURIComponent(interactionId)}/follow-up`, identity, {
    method: "POST", body: JSON.stringify({ messageAr }),
  })).data;
}
export async function loadResult(id: string, identity: string, signal?: AbortSignal) {
  return (await request<Result>(`/api/sessions/${encodeURIComponent(id)}/result`, identity, { signal })).data;
}
export async function approveResult(id: string, identity: string, finalJustificationAr: string) {
  return (await request(`/api/sessions/${encodeURIComponent(id)}/approve`, identity, {
    method: "POST", body: JSON.stringify({ finalJustificationAr }),
  })).data;
}
export async function executeResult(id: string, identity: string) {
  return (await request(`/api/sessions/${encodeURIComponent(id)}/execute`, identity, {
    method: "POST", body: JSON.stringify({}),
  })).data;
}
export async function loadReport(id: string, identity: string, signal?: AbortSignal) {
  return (await request<Report>(`/api/sessions/${encodeURIComponent(id)}/report`, identity, { signal })).data;
}
export async function loadTransferTest(id: string, identity: string) {
  return (await request<TransferTest>(`/api/sessions/${encodeURIComponent(id)}/transfer-test`, identity)).data;
}
export async function answerTransferTest(id: string, identity: string, answer: { selectedOptionKey?: string; justificationAr: string }) {
  return (await request<{ transferResult: NonNullable<Report["transferResult"]>; session: { status: string; completedAt: string } }>(
    `/api/sessions/${encodeURIComponent(id)}/transfer-test/answer`, identity,
    { method: "POST", body: JSON.stringify(answer) },
  )).data;
}
