import { ObjectId, type Db } from "mongodb";
import { owner } from "../auth/identity.js";
export const fixtureId = "65f2a1b3c4d5e6f7a8b9c101";
const fixture = {
  _id: new ObjectId(fixtureId),
  userId: new ObjectId(owner),
  simulationId: new ObjectId("65f2a1b3c4d5e6f7a8b9c001"),
  scenarioVersion: 1,
  status: "DISCOVERING",
  currentStep: "discover",
  currentDecisionVersion: 0,
  createdAt: new Date("2026-12-15T15:00:00Z"),
  updatedAt: new Date("2026-12-15T15:00:00Z"),
  simulation: {
    slug: "student-budget",
    titleAr: "إدارة ميزانية منظمة طلابية",
    roleAr: "عضو اللجنة المالية",
    decisionType: "budget_allocation",
    stepLabelAr: "وزّع الميزانية",
  },
};
export type ReadSession = (id: string) => Promise<typeof fixture | null>;
export async function developmentSessions(db: Db): Promise<ReadSession> {
  const collection = db.collection<typeof fixture>("m1_access_test");
  await collection.updateOne(
    { _id: fixture._id },
    { $setOnInsert: fixture },
    { upsert: true },
  );
  return async (id) =>
    id.toLowerCase() === fixtureId
      ? collection.findOne({ _id: new ObjectId(id) })
      : null;
}
