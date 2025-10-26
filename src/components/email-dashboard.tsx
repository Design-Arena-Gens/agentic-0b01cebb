'use client';

import { useEffect, useState, useMemo } from 'react';
import { format } from 'date-fns';
import { EmailCard } from './email-card';
import { ActionList } from './action-list';
import { StatusBanner } from './status-banner';

type EmailPriority = 'low' | 'medium' | 'high';

type EmailEntry = {
  id: string;
  subject: string;
  from: string;
  snippet: string;
  body: string;
  date: string;
  summary: string;
  priority: EmailPriority;
  actionItem: string | null;
  gmailUrl: string;
};

type EmailResponse = {
  overallSummary: string;
  actionItems: string[];
  emails: EmailEntry[];
};

const priorityOrder: Record<EmailPriority, number> = {
  high: 0,
  medium: 1,
  low: 2,
};

export function EmailDashboard() {
  const [data, setData] = useState<EmailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchEmails = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/emails', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (res.status === 401) {
        setError('Your Google session expired. Please reconnect.');
        setData(null);
        return;
      }
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'Failed to fetch emails.');
      }
      const body = (await res.json()) as EmailResponse;
      body.emails.sort((a, b) => {
        const priorityDiff =
          priorityOrder[a.priority] - priorityOrder[b.priority];
        if (priorityDiff !== 0) return priorityDiff;
        return (
          new Date(b.date).getTime() - new Date(a.date).getTime()
        );
      });
      setData(body);
      setLastUpdated(new Date());
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unexpected error occurred.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  const refreshDisabled = loading;
  const formattedUpdatedAt = useMemo(() => {
    if (!lastUpdated) return null;
    return format(lastUpdated, "MMM d, yyyy 'at' h:mm a");
  }, [lastUpdated]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Inbox Digest
            </h1>
            <p className="text-sm text-slate-500">
              AI-powered summaries of your most recent conversations.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {formattedUpdatedAt && (
              <span className="text-xs text-slate-400">
                Updated {formattedUpdatedAt}
              </span>
            )}
            <button
              onClick={fetchEmails}
              disabled={refreshDisabled}
              className="inline-flex items-center rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? 'Refreshing…' : 'Refresh'}
            </button>
            <button
              onClick={async () => {
                await fetch('/api/auth/logout', { method: 'POST' });
                window.location.href = '/';
              }}
              className="inline-flex items-center rounded-lg border border-transparent px-3 py-2 text-sm font-medium text-slate-500 hover:text-slate-700"
            >
              Disconnect
            </button>
          </div>
        </div>
        {error ? (
          <div className="flex flex-col gap-3">
            <StatusBanner status="error" message={error} />
            <div className="flex flex-wrap gap-2">
              <a
                href="/api/auth/google"
                className="inline-flex items-center justify-center rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-700"
              >
                Reconnect Gmail
              </a>
              <button
                onClick={fetchEmails}
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Retry
              </button>
            </div>
          </div>
        ) : loading && !data ? (
          <StatusBanner
            status="loading"
            message="Fetching your latest emails and summaries…"
          />
        ) : data ? (
          <StatusBanner status="success" message="Summaries are ready." />
        ) : null}
      </div>

      {data ? (
        <div className="grid gap-6 lg:grid-cols-5">
          <div className="lg:col-span-3 space-y-6">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-900">
                Overall Summary
              </h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-600">
                {data.overallSummary}
              </p>
            </section>
            <section className="space-y-4">
              {data.emails.map((email) => (
                <EmailCard key={email.id} email={email} />
              ))}
            </section>
          </div>
          <aside className="lg:col-span-2 space-y-6">
            <ActionList
              actionItems={data.actionItems}
              emails={data.emails}
              onOpenEmail={(id) => {
                const target = document.getElementById(`email-${id}`);
                target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
            />
          </aside>
        </div>
      ) : null}
    </div>
  );
}
