import { cookies } from 'next/headers';
import { EncryptJWT, jwtDecrypt } from 'jose';
import type { JWTPayload } from 'jose';
import { type TokenSet } from './google';

const COOKIE_NAME = 'gmail_tokens';

type CookieAttributes = {
  httpOnly: boolean;
  sameSite: 'lax';
  secure: boolean;
  path: string;
  maxAge: number;
};

export type TokenCookieDescriptor = {
  name: string;
  value: string;
  attributes: CookieAttributes;
};

function getSecretKey() {
  const secret = process.env.ENCRYPTION_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error(
      'ENCRYPTION_SECRET must be set and at least 32 characters long.'
    );
  }
  return new TextEncoder().encode(secret);
}

type TokenPayload = JWTPayload & { tokens: TokenSet };

export async function createTokenCookie(
  tokens: TokenSet
): Promise<TokenCookieDescriptor> {
  const key = getSecretKey();
  const value = await new EncryptJWT({ tokens })
    .setProtectedHeader({ alg: 'dir', enc: 'A256GCM' })
    .setIssuedAt()
    .setExpirationTime('30d')
    .encrypt(key);

  return {
    name: COOKIE_NAME,
    value,
    attributes: {
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      path: '/',
      maxAge: 60 * 60 * 24 * 30,
    },
  };
}

export function createClearedTokenCookie(): TokenCookieDescriptor {
  return {
    name: COOKIE_NAME,
    value: '',
    attributes: {
      httpOnly: true,
      sameSite: 'lax',
      secure: true,
      path: '/',
      maxAge: 0,
    },
  };
}

export async function getTokenCookie(): Promise<TokenSet | null> {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(COOKIE_NAME);
  if (!cookie) {
    return null;
  }
  try {
    const key = getSecretKey();
    const { payload } = await jwtDecrypt<TokenPayload>(cookie.value, key, {
      clockTolerance: 10,
    });
    return payload.tokens;
  } catch {
    return null;
  }
}
