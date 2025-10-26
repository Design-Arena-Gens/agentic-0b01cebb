import { NextRequest, NextResponse } from 'next/server';
import { GMAIL_SCOPES, getOAuthClient, getRedirectUri } from '@/lib/google';

export async function GET(request: NextRequest) {
  try {
    const origin = request.nextUrl.origin;
    const redirectUri = getRedirectUri(origin);
    const client = getOAuthClient(redirectUri);
    const state = crypto.randomUUID();

    const authUrl = client.generateAuthUrl({
      access_type: 'offline',
      scope: GMAIL_SCOPES,
      prompt: 'consent',
      include_granted_scopes: true,
      state,
    });

    const response = NextResponse.redirect(authUrl);
    response.cookies.set({
      name: 'oauth_state',
      value: state,
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      path: '/',
      maxAge: 60 * 5,
    });
    return response;
  } catch (error) {
    console.error('Failed to start Google OAuth', error);
    return NextResponse.redirect(
      `${request.nextUrl.origin}/?authError=google_oauth_failed`
    );
  }
}
