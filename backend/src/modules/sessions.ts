import type { ReadSession } from "../db/sessions.js";
export async function readOwnedSession(
  read: ReadSession,
  id: string,
  userId: string,
) {
  const row = await read(id);
  if (!row) return "SESSION_NOT_FOUND";
  if (row.userId.toHexString() !== userId) return "FORBIDDEN_SESSION_ACCESS";
  // M1 exposes only the initial fixture. No private scenario content is projected.
  const {
    _id,
    simulationId,
    scenarioVersion,
    status,
    currentStep,
    currentDecisionVersion,
    createdAt,
    updatedAt,
    simulation,
  } = row;
  const { slug, titleAr, roleAr, decisionType, stepLabelAr } = simulation;
  return {
    session: {
      _id,
      userId,
      simulationId,
      scenarioVersion,
      status,
      currentStep,
      currentDecisionVersion,
      createdAt,
      updatedAt,
      discoveredFacts: [],
      activeCharacterKey: null,
      eventState: {},
      completedAt: null,
    },
    simulation: { slug, titleAr, roleAr, decisionType, stepLabelAr },
    navigation: {
      canAccessDiscover: true,
      canAccessDecide: false,
      canAccessReview: false,
      canAccessResult: false,
    },
  };
}
