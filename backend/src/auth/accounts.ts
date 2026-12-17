import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { ObjectId, type Db } from "mongodb";
import { ApiError } from "../modules/errors.js";

type AccountDocument = {
  _id: ObjectId;
  name: string;
  email: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: Date;
};
type AuthSessionDocument = {
  _id: ObjectId;
  tokenHash: string;
  userId: ObjectId;
  createdAt: Date;
  expiresAt: Date;
};
type PublicUser = { id: string; name: string; email: string };
type AuthResult = { token: string; user: PublicUser };

function deriveKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, (error, key) => error ? reject(error) : resolve(key as Buffer));
  });
}
function tokenHash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}
function duplicateKey(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === 11000;
}

export function createAccountAuth(db: Db) {
  const users = db.collection<AccountDocument>("users");
  const sessions = db.collection<AuthSessionDocument>("authSessions");

  async function issueSession(account: AccountDocument): Promise<AuthResult> {
    const token = randomBytes(32).toString("base64url");
    const now = new Date();
    await sessions.insertOne({
      _id: new ObjectId(), tokenHash: tokenHash(token), userId: account._id,
      createdAt: now, expiresAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
    });
    return { token, user: { id: account._id.toHexString(), name: account.name, email: account.email } };
  }

  return {
    async register(input: { name: string; email: string; password: string }): Promise<AuthResult> {
      const email = input.email.trim().toLowerCase();
      const salt = randomBytes(16).toString("base64url");
      const passwordHash = (await deriveKey(input.password, salt)).toString("base64url");
      const account: AccountDocument = {
        _id: new ObjectId(), name: input.name.trim(), email, passwordSalt: salt,
        passwordHash, createdAt: new Date(),
      };
      try { await users.insertOne(account); }
      catch (error) {
        if (duplicateKey(error)) throw new ApiError(409, "EMAIL_ALREADY_REGISTERED");
        throw error;
      }
      return issueSession(account);
    },
    async login(input: { email: string; password: string }): Promise<AuthResult> {
      const email = input.email.trim().toLowerCase();
      const account = await users.findOne({ email });
      const salt = account?.passwordSalt ?? "miras-invalid-account-check";
      const candidate = await deriveKey(input.password, salt);
      if (!account) throw new ApiError(401, "INVALID_CREDENTIALS");
      const expected = Buffer.from(account.passwordHash, "base64url");
      if (candidate.length !== expected.length || !timingSafeEqual(candidate, expected)) {
        throw new ApiError(401, "INVALID_CREDENTIALS");
      }
      return issueSession(account);
    },
    async verify(token: string): Promise<string | undefined> {
      if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return undefined;
      const session = await sessions.findOne({ tokenHash: tokenHash(token), expiresAt: { $gt: new Date() } });
      return session?.userId.toHexString();
    },
    async profile(userId: string): Promise<PublicUser | null> {
      if (!/^[a-f\d]{24}$/i.test(userId)) return null;
      const account = await users.findOne({ _id: new ObjectId(userId) });
      return account ? { id: account._id.toHexString(), name: account.name, email: account.email } : null;
    },
    async logout(token: string) {
      if (/^[A-Za-z0-9_-]{43}$/.test(token)) await sessions.deleteOne({ tokenHash: tokenHash(token) });
    },
  };
}

export type AccountAuth = ReturnType<typeof createAccountAuth>;
