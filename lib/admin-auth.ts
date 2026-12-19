import crypto from 'crypto';
import type { NextRequest } from 'next/server';

export const ADMIN_SESSION_COOKIE = 'cp9_admin_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getAdminSecret(): string | null {
  const secret = process.env.ADMIN_SECRET_KEY;
  return secret && secret.trim().length > 0 ? secret.trim() : null;
}

function sha256(value: string): Buffer {
  return crypto.createHash('sha256').update(value).digest();
}

function safeEqual(a: string, b: string): boolean {
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}

function signExpiry(expiresAt: number, secret: string): string {
  return crypto
    .createHmac('sha256', secret)
    .update(String(expiresAt))
    .digest('hex');
}

export function isAdminConfigured(): boolean {
  return getAdminSecret() !== null;
}

export function verifyAdminPassword(password: string): boolean {
  const secret = getAdminSecret();
  if (!secret || !password) return false;
  return safeEqual(password, secret);
}

export function createAdminSessionValue(): string {
  const secret = getAdminSecret();
  if (!secret) {
    throw new Error('ADMIN_SECRET_KEY is not configured.');
  }
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const sig = signExpiry(expiresAt, secret);
  return `${expiresAt}.${sig}`;
}

export function verifyAdminSessionValue(value: string | undefined): boolean {
  const secret = getAdminSecret();
  if (!secret || !value) return false;

  const parts = value.split('.');
  if (parts.length !== 2) return false;

  const [expiresRaw, providedSig] = parts;
  const expiresAt = Number(expiresRaw);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) {
    return false;
  }

  const expectedSig = signExpiry(expiresAt, secret);
  return safeEqual(providedSig, expectedSig);
}

export function verifyAdminRequest(request: NextRequest): boolean {
  const secret = getAdminSecret();
  if (!secret) return false;

  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (safeEqual(token, secret)) return true;
  }

  const cookieValue = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionValue(cookieValue);
}
