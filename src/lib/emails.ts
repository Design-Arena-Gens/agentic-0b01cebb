import { getOAuthClient, getGmailClient, type TokenSet } from './google';
import {
  createTokenCookie,
  type TokenCookieDescriptor,
} from './token-store';
import { google } from 'googleapis';
import type { gmail_v1 } from 'googleapis/build/src/apis/gmail/v1';

export type ParsedEmail = {
  id: string;
  threadId: string;
  subject: string;
  from: string;
  snippet: string;
  body: string;
  date: string;
};

function decodeBase64(value: string | undefined) {
  if (!value) return '';
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const buffer = Buffer.from(normalized, 'base64');
  return buffer.toString('utf-8');
}

function getHeader(
  headers: gmail_v1.Schema$MessagePartHeader[] | undefined,
  name: string
): string {
  if (!headers) return '';
  const found = headers.find((header) => header?.name?.toLowerCase() === name);
  return found?.value ?? '';
}

function extractTextFromPayload(
  payload: gmail_v1.Schema$MessagePart | undefined
): string {
  if (!payload) return '';

  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return decodeBase64(payload.body.data);
  }

  if (payload.mimeType?.startsWith('multipart/')) {
    const parts = payload.parts ?? [];
    for (const part of parts) {
      const content = extractTextFromPayload(part);
      if (content) return content;
    }
  }

  if (payload.body?.data) {
    return decodeBase64(payload.body.data);
  }

  return '';
}

export function normalizeSender(sender: string) {
  const match = sender.match(/^(.*?)(?:\s*<(.+?)>)?$/);
  if (!match) return sender;
  const name = match[1]?.replace(/"/g, '').trim();
  const email = match[2]?.trim();
  if (name && email) {
    return `${name} · ${email}`;
  }
  return email ?? name ?? sender;
}

function isTokenExpired(tokens: TokenSet) {
  if (!tokens.expiry_date) return false;
  return Date.now() >= tokens.expiry_date - 60_000;
}

export async function getAuthorizedOAuthClient(
  tokens: TokenSet,
  redirectUri: string
): Promise<{
  client: ReturnType<typeof getOAuthClient>;
  tokens: TokenSet;
  cookie?: TokenCookieDescriptor;
}> {
  const client = getOAuthClient(redirectUri);
  client.setCredentials(tokens);

  if (isTokenExpired(tokens) && tokens.refresh_token) {
    const refreshed = await client.refreshAccessToken();
    const refreshedCredentials = refreshed.credentials;
    const accessToken = refreshedCredentials.access_token ?? tokens.access_token;
    if (!accessToken) {
      throw new Error('Failed to refresh Google access token.');
    }
    const refreshToken =
      refreshedCredentials.refresh_token ?? tokens.refresh_token ?? undefined;
    const newTokens: TokenSet = {
      ...tokens,
      access_token: accessToken,
      expiry_date: refreshedCredentials.expiry_date ?? tokens.expiry_date,
    };
    if (refreshToken) {
      newTokens.refresh_token = refreshToken;
    }
    if (typeof refreshedCredentials.scope === 'string' && refreshedCredentials.scope.length > 0) {
      newTokens.scope = refreshedCredentials.scope;
    }
    if (typeof refreshedCredentials.token_type === 'string' && refreshedCredentials.token_type.length > 0) {
      newTokens.token_type = refreshedCredentials.token_type;
    }
    if (typeof refreshedCredentials.id_token === 'string' && refreshedCredentials.id_token.length > 0) {
      newTokens.id_token = refreshedCredentials.id_token;
    }
    client.setCredentials(newTokens);
    const cookie = await createTokenCookie(newTokens);
    return { client, tokens: newTokens, cookie };
  }

  return { client, tokens };
}

export async function fetchRecentEmails(
  client: ReturnType<typeof getOAuthClient>,
  options?: { maxResults?: number; query?: string }
): Promise<ParsedEmail[]> {
  const gmail = getGmailClient(client);
  const listResponse = await gmail.users.messages.list({
    userId: 'me',
    maxResults: options?.maxResults ?? 10,
    q: options?.query ?? 'newer_than:7d',
  });

  const messages = listResponse.data.messages ?? [];
  if (messages.length === 0) {
    return [];
  }

  const detailedMessages = await Promise.all(
    messages
      .filter((message): message is { id: string; threadId?: string } =>
        Boolean(message.id)
      )
      .map(async (message) => {
        const detailed = await gmail.users.messages.get({
          userId: 'me',
          id: message.id,
          format: 'full',
        });
        return { payload: detailed.data, fallback: message };
      })
  );

  return detailedMessages
    .filter((entry): entry is {
      payload: NonNullable<typeof entry.payload>;
      fallback: { id: string; threadId?: string };
    } => Boolean(entry.payload?.payload))
    .map(({ payload, fallback }) => {
      const headers = payload.payload?.headers ?? [];
      const subject = getHeader(headers, 'subject') || '(no subject)';
      const from = normalizeSender(getHeader(headers, 'from'));
      const date = getHeader(headers, 'date');
      const snippet = payload.snippet ?? '';
      const body = extractTextFromPayload(payload.payload);

      const email: ParsedEmail = {
        id: payload.id ?? fallback.id,
        threadId: payload.threadId ?? fallback.threadId ?? '',
        subject,
        from,
        snippet,
        body,
        date,
      };

      return email;
    })
    .filter((email) => email.id);
}
