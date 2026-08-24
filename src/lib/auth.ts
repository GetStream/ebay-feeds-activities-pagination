import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(scrypt) as (
  password: string,
  salt: string,
  keylen: number,
) => Promise<Buffer>;

const KEYLEN = 32;

/**
 * Demo-grade credential hashing. The digest is stored on the Stream user's
 * `custom` data, which is readable by anyone with app credentials - fine for a
 * showcase, not a substitute for a real identity provider.
 */
export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const derived = await scryptAsync(password, salt, KEYLEN);
  return `scrypt:${salt}:${derived.toString("hex")}`;
}

export async function verifyPassword(
  password: string,
  stored: unknown,
): Promise<boolean> {
  if (typeof stored !== "string") return false;
  const [scheme, salt, digest] = stored.split(":");
  if (scheme !== "scrypt" || !salt || !digest) return false;

  const derived = await scryptAsync(password, salt, KEYLEN);
  const expected = Buffer.from(digest, "hex");
  if (expected.length !== derived.length) return false;
  return timingSafeEqual(derived, expected);
}

/** Stream user ids allow letters, digits, `@`, `_` and `-` only. */
export function toUserId(username: string): string {
  return username.trim().toLowerCase().replace(/[^a-z0-9@_-]+/g, "-").replace(/^-+|-+$/g, "");
}

export function validateCredentials(username: string, password: string) {
  const id = toUserId(username);
  if (id.length < 3) return "Username must be at least 3 characters (letters, numbers, - or _).";
  if (id.length > 60) return "Username must be 60 characters or fewer.";
  if (password.length < 6) return "Password must be at least 6 characters.";
  return null;
}
