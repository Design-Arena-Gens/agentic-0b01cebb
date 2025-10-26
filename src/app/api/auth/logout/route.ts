import { NextResponse } from 'next/server';
import { createClearedTokenCookie } from '@/lib/token-store';

export async function POST() {
  const response = NextResponse.json({ success: true });
  const cleared = createClearedTokenCookie();
  response.cookies.set(cleared.name, cleared.value, cleared.attributes);
  response.cookies.set('oauth_state', '', { path: '/', maxAge: 0 });
  return response;
}
