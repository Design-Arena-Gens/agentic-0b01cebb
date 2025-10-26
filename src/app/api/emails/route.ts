import { NextRequest, NextResponse } from 'next/server';
import { getRedirectUri } from '@/lib/google';
import { getTokenCookie } from '@/lib/token-store';
import { fetchRecentEmails, getAuthorizedOAuthClient } from '@/lib/emails';
import { summarizeEmails } from '@/lib/summarize';

export async function GET(request: NextRequest) {
  try {
    const tokens = await getTokenCookie();
    if (!tokens) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const origin = request.nextUrl.origin;
    const redirectUri = getRedirectUri(origin);
    const {
      client,
      tokens: refreshed,
      cookie,
    } = await getAuthorizedOAuthClient(
      tokens,
      redirectUri
    );

    const maxResults = Number(request.nextUrl.searchParams.get('maxResults') ?? 10);
    const query = request.nextUrl.searchParams.get('query') ?? undefined;

    const emails = await fetchRecentEmails(client, {
      maxResults: Number.isFinite(maxResults) ? Math.max(1, Math.min(20, maxResults)) : 10,
      query,
    });

    const summary = await summarizeEmails(emails.slice(0, 10));
    const summaryMap = new Map(summary.emails.map((item) => [item.id, item]));

    const enhancedEmails = emails.map((email) => {
      const details = summaryMap.get(email.id);
      return {
        id: email.id,
        threadId: email.threadId,
        subject: email.subject,
        from: email.from,
        snippet: email.snippet,
        body: email.body,
        date: email.date,
        summary: details?.summary ?? '',
        priority: details?.priority ?? 'low',
        actionItem: details?.actionItem ?? null,
        gmailUrl: `https://mail.google.com/mail/u/0/#inbox/${email.id}`,
      };
    });

    const response = NextResponse.json({
      overallSummary: summary.overallSummary,
      actionItems: summary.actionItems,
      emails: enhancedEmails,
    });

    if (cookie) {
      response.cookies.set(cookie.name, cookie.value, cookie.attributes);
    }

    if (refreshed.access_token !== tokens.access_token) {
      response.headers.set('x-tokens-refreshed', '1');
    }

    return response;
  } catch (error) {
    console.error('Failed to fetch emails', error);
    return NextResponse.json(
      { error: 'failed_to_fetch_emails' },
      { status: 500 }
    );
  }
}
