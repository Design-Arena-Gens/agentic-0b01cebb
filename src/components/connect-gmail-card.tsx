'use client';

export function ConnectGmailCard() {
  return (
    <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl">
        📬
      </div>
      <h1 className="mt-6 text-3xl font-semibold text-slate-900">
        Summarize Your Gmail Inbox
      </h1>
      <p className="mt-4 text-sm leading-6 text-slate-600">
        Connect your Google account to instantly analyze your latest emails.
        We only request read-only access and never store your messages.
      </p>
      <div className="mt-8 flex flex-col items-center gap-4">
        <a
          href="/api/auth/google"
          className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-slate-700"
        >
          Connect Gmail
        </a>
        <p className="text-xs text-slate-400">
          Requires a Google account with Gmail enabled.
        </p>
      </div>
    </div>
  );
}
