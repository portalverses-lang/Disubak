import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { CSRF_COOKIE_NAME, createCsrfTokenFromSecret } from '@/lib/serverStore';

export async function GET() {
  const cookieStore = await cookies();
  let secret = cookieStore.get(CSRF_COOKIE_NAME)?.value;

  if (!secret) {
    secret = crypto.randomBytes(32).toString('hex');
  }

  const csrfToken = createCsrfTokenFromSecret(secret);
  const response = NextResponse.json({ csrfToken });

  response.cookies.set(CSRF_COOKIE_NAME, secret, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: 24 * 60 * 60,
  });

  return response;
}

