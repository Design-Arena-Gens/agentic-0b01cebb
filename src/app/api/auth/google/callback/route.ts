import { NextRequest, NextResponse } from 'next/server';
import { getOAuthClient, getRedirectUri, type TokenSet } from '@/lib/google';
import {
  createClearedTokenCookie,
  createTokenCookie,
} from '@/lib/token-store';

function clearOauthStateCookie(response: NextResponse) {
  response.cookies.set({
    name: 'oauth_state',
    value: '',
    path: '/',
    maxAge: 0,
  });
}

export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const origin = url.origin;
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const storedState = request.cookies.get('oauth_state')?.value;

  if (!code) {
    return NextResponse.redirect(`${origin}/?authError=missing_code`);
  }
  if (!storedState || storedState !== state) {
    return NextResponse.redirect(`${origin}/?authError=invalid_state`);
  }

  try {
    const redirectUri = getRedirectUri(origin);
    const client = getOAuthClient(redirectUri);
    const { tokens } = await client.getToken(code);
    if (!tokens?.access_token) {
      throw new Error('No access token returned by Google.');
    }

    const response = NextResponse.redirect(`${origin}/?connected=1`);
    const tokenCookie = await createTokenCookie(tokens as TokenSet);
    clearOauthStateCookie(response);
    response.cookies.set(
      tokenCookie.name,
      tokenCookie.value,
      tokenCookie.attributes
    );
    return response;
  } catch (error) {
    console.error('Google OAuth callback failed', error);
    const response = NextResponse.redirect(
      `${origin}/?authError=token_exchange_failed`
    );
    clearOauthStateCookie(response);
    const cleared = createClearedTokenCookie();
    response.cookies.set(cleared.name, cleared.value, cleared.attributes);
    return response;
  }
}
