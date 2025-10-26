import { google } from 'googleapis';
import type { OAuth2Client } from 'google-auth-library';

export const GMAIL_SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/userinfo.email',
  'openid',
];

export type TokenSet = {
  access_token: string;
  refresh_token?: string;
  scope?: string;
  expiry_date?: number;
  token_type?: string;
  id_token?: string;
};

export function getRedirectUri(origin?: string) {
  const configured = process.env.GOOGLE_REDIRECT_URI;
  if (configured) {
    return configured;
  }
  if (!origin && typeof window !== 'undefined') {
    return `${window.location.origin}/api/auth/google/callback`;
  }
  const safeOrigin = origin ?? process.env.NEXT_PUBLIC_APP_URL;
  if (!safeOrigin) {
    throw new Error(
      'Missing NEXT_PUBLIC_APP_URL environment variable. Set it to your deployment URL.'
    );
  }
  return `${safeOrigin.replace(/\/$/, '')}/api/auth/google/callback`;
}

export function getOAuthClient(redirectUri?: string): OAuth2Client {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Google OAuth credentials are not configured.');
  }

  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

export function getGmailClient(auth: OAuth2Client) {
  return google.gmail({ version: 'v1', auth });
}
