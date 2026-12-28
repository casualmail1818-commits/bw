import "server-only";

import { createHmac, createHash, timingSafeEqual } from "node:crypto";

export const AUTH_COOKIE_NAME = "birthday_session";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 5;
const attempts = new Map<string, { count: number; expiresAt: number }>();

function getSecret() {
  return process.env.BIRTHDAY_COOKIE_SECRET;
}

function sign(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

export function authIsConfigured() {
  return Boolean(process.env.BIRTHDAY_PASSCODE && getSecret());
}

export function checkPasscode(input: string) {
  const expected = process.env.BIRTHDAY_PASSCODE;
  if (!expected) return false;

  const inputHash = createHash("sha256").update(input).digest();
  const expectedHash = createHash("sha256").update(expected).digest();
  return timingSafeEqual(inputHash, expectedHash);
}

export function createSignedSession() {
  const secret = getSecret();
  if (!secret) throw new Error("BIRTHDAY_COOKIE_SECRET is not configured");

  const issuedAt = Date.now();
  const expiresAt = issuedAt + SESSION_MAX_AGE_SECONDS * 1000;
  const payload = `${issuedAt}.${expiresAt}`;
  return `${payload}.${sign(payload, secret)}`;
}

export function verifySignedSession(value?: string) {
  const secret = getSecret();
  if (!secret || !value) return false;

  const parts = value.split(".");
  if (parts.length !== 3) return false;

  const [issuedAt, expiresAt, suppliedSignature] = parts;
  const payload = `${issuedAt}.${expiresAt}`;
  const expectedSignature = sign(payload, secret);

  if (
    suppliedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(
      Buffer.from(suppliedSignature),
      Buffer.from(expectedSignature),
    )
  ) {
    return false;
  }

  const expiresAtMs = Number(expiresAt);
  return Number.isFinite(expiresAtMs) && expiresAtMs > Date.now();
}

export function isRateLimited(key: string) {
  const now = Date.now();
  for (const [storedKey, entry] of attempts) {
    if (entry.expiresAt <= now) attempts.delete(storedKey);
  }

  const current = attempts.get(key);

  if (!current || current.expiresAt <= now) {
    attempts.set(key, { count: 1, expiresAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }

  if (current.count >= RATE_LIMIT_MAX_ATTEMPTS) return true;

  current.count += 1;
  return false;
}

export function getRequestKey(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  const direct = forwarded?.split(",")[0]?.trim();
  return direct || request.headers.get("x-real-ip") || "unknown";
}

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict" as const,
  path: "/",
  maxAge: SESSION_MAX_AGE_SECONDS,
};
