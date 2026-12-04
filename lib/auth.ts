import { promisify } from "node:util";
import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { jwtVerify, SignJWT } from "jose";

const scrypt = promisify(scryptCallback);
const usersPath = path.join(process.cwd(), "data", "users.json");
const secret = new TextEncoder().encode(process.env.AUTH_SECRET ?? "development-only-secret-change-me");

export interface StoredUser {
  id: number;
  fullName: string;
  username: string;
  email: string;
  passwordHash: string;
  passwordSalt: string;
}

export type PublicUser = Omit<StoredUser, "passwordHash" | "passwordSalt">;

async function readUsers(): Promise<StoredUser[]> {
  try { return JSON.parse(await readFile(usersPath, "utf8")) as StoredUser[]; } catch { return []; }
}

async function writeUsers(users: StoredUser[]) {
  await mkdir(path.dirname(usersPath), { recursive: true });
  await writeFile(usersPath, JSON.stringify(users, null, 2), "utf8");
}

export function toPublicUser(user: PublicUser | StoredUser): PublicUser {
  return { id: user.id, fullName: user.fullName, username: user.username, email: user.email };
}

export async function findUserByUsername(username: string) { return (await readUsers()).find((user) => user.username === username); }
export async function findUserByEmail(email: string) { return (await readUsers()).find((user) => user.email === email); }
export async function findUserById(id: number) { return (await readUsers()).find((user) => user.id === id); }

export async function createUser(input: Omit<StoredUser, "id" | "passwordHash" | "passwordSalt"> & { password: string }) {
  const users = await readUsers();
  const passwordSalt = randomBytes(16).toString("hex");
  const passwordHash = (await scrypt(input.password, passwordSalt, 64) as Buffer).toString("hex");
  const user: StoredUser = { id: Date.now(), fullName: input.fullName, username: input.username, email: input.email, passwordHash, passwordSalt };
  users.push(user);
  await writeUsers(users);
  return user;
}

export async function verifyPassword(password: string, user: StoredUser) {
  const hash = await scrypt(password, user.passwordSalt, 64) as Buffer;
  return timingSafeEqual(hash, Buffer.from(user.passwordHash, "hex"));
}

export async function signAuthToken(user: PublicUser, type: "access" | "refresh") {
  return new SignJWT({ type, user }).setProtectedHeader({ alg: "HS256" }).setSubject(String(user.id)).setIssuedAt().setExpirationTime(type === "access" ? "15m" : "7d").sign(secret);
}

function isPublicUser(value: unknown): value is PublicUser {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "number" &&
    typeof candidate.fullName === "string" &&
    typeof candidate.username === "string" &&
    typeof candidate.email === "string"
  );
}

export async function verifyAuthToken(token: string, type: "access" | "refresh"): Promise<PublicUser> {
  const { payload } = await jwtVerify(token, secret);
  if (payload.type !== type || typeof payload.sub !== "string") throw new Error("Invalid token");
  const user = await findUserById(Number(payload.sub));
  if (user) return toPublicUser(user);
  if (isPublicUser(payload.user) && String(payload.user.id) === payload.sub) {
    return toPublicUser(payload.user);
  }
  throw new Error("User not found");
}

export function dummyUserToPublicUser(data: { id: number; username: string; email: string; firstName: string; lastName: string }): PublicUser {
  return { id: data.id, fullName: `${data.firstName} ${data.lastName}`, username: data.username, email: data.email };
}
