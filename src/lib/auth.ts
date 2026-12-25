import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { queryOne } from './db';
import type { UserRow } from './types';

const SESSION_COOKIE = 'gd_session';
const SECRET_KEY = new TextEncoder().encode(
  process.env.AUTH_SECRET || 'go-daddy-infra-demo-secret-key-change-in-prod-2026'
);

export interface SessionPayload {
  userId: number;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
  name: string;
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET_KEY);
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET_KEY);
    if (!payload.userId || !payload.email || !payload.role) return null;
    return {
      userId: Number(payload.userId),
      email: String(payload.email),
      role: payload.role === 'ADMIN' ? 'ADMIN' : 'CUSTOMER',
      name: String(payload.name || ''),
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(payload: SessionPayload) {
  const token = await signSessionToken(payload);
  cookies().set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearSessionCookie() {
  cookies().delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<UserRow | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const payload = await verifySessionToken(token);
  if (!payload) return null;
  const user = await queryOne<UserRow>('SELECT * FROM users WHERE id = ?', [payload.userId]);
  return user;
}

export async function requireUser(): Promise<UserRow> {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}

export async function requireAdmin(): Promise<UserRow> {
  const user = await getSessionUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  if (user.role !== 'ADMIN') {
    throw new Error('FORBIDDEN');
  }
  return user;
}
