import type { APIRequestContext } from '@playwright/test';

const API_BASE = 'http://localhost:3001';

export { API_BASE };

/** Default headers for all Better Auth requests */
const AUTH_HEADERS = {
  origin: 'http://localhost:3001',
};

export interface SignUpParams {
  name: string;
  email: string;
  password: string;
}

export async function signUp(request: APIRequestContext, params: SignUpParams) {
  return request.post(`${API_BASE}/api/auth/sign-up/email`, {
    data: {
      name: params.name,
      email: params.email,
      password: params.password,
    },
  });
}

export async function signIn(request: APIRequestContext, email: string, password: string) {
  return request.post(`${API_BASE}/api/auth/sign-in/email`, {
    data: { email, password },
  });
}

export async function getSession(request: APIRequestContext, headers?: Record<string, string>) {
  return request.get(`${API_BASE}/api/auth/get-session`, {
    headers,
  });
}

export async function sendOtp(request: APIRequestContext, email: string, type: string) {
  return request.post(`${API_BASE}/api/auth/email-otp/send-verification-otp`, {
    data: { email, type },
  });
}

export async function verifyOtp(request: APIRequestContext, email: string, otp: string) {
  return request.post(`${API_BASE}/api/auth/email-otp/verify-email`, {
    data: { email, otp },
  });
}

export async function signOut(request: APIRequestContext) {
  return request.post(`${API_BASE}/api/auth/sign-out`, {
    data: {},
    headers: AUTH_HEADERS,
  });
}

export async function deleteUser(request: APIRequestContext) {
  return request.post(`${API_BASE}/api/auth/delete-user`, {
    data: {},
    headers: AUTH_HEADERS,
  });
}

/**
 * Full registration flow: sign up, get OTP from DB, verify email, sign in.
 * Returns headers with auth cookies for subsequent requests.
 */
export async function registerAndLogin(
  request: APIRequestContext,
  params: SignUpParams,
): Promise<Record<string, string>> {
  await signUp(request, params);

  const otp = getOtpFromDb(params.email);
  await verifyOtp(request, params.email, otp);

  const loginRes = await signIn(request, params.email, params.password);
  const setCookie = loginRes.headers()['set-cookie'];
  const cookies = parseCookies(setCookie);
  return { cookie: cookies };
}

// ── Cookie helpers ────────────────────────────────────────────────────────────

export function parseCookies(setCookieHeader: string | undefined): string {
  if (!setCookieHeader) return '';
  // set-cookie can be multiple values joined by newlines or commas
  return setCookieHeader
    .split(/[,\n]/)
    .map((c) => c.split(';')[0].trim())
    .filter(Boolean)
    .join('; ');
}

// ── DB helpers (re-exported for convenience) ──────────────────────────────────

import { getOtpFromDb, cleanupTestUser } from './db.js';
export { getOtpFromDb, cleanupTestUser };
