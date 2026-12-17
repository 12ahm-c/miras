export type Verify = (token: string) => string | undefined | Promise<string | undefined>;
export const owner = "65f2a1b3c4d5e6f7a8b9c901";
const identities = new Map([
  ["m1-test-a", { id: owner, expires: Infinity }],
  ["m1-test-b", { id: "65f2a1b3c4d5e6f7a8b9c902", expires: Infinity }],
  ["m1-expired", { id: owner, expires: 0 }],
]);
// Only valid for the isolated, loopback development fixture.
export const testIdentity: Verify = (token) => {
  const entry = identities.get(token);
  return entry && entry.expires > Date.now() ? entry.id : undefined;
};
