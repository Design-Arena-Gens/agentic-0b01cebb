import { EmailDashboard } from '@/components/email-dashboard';
import { ConnectGmailCard } from '@/components/connect-gmail-card';
import { getTokenCookie } from '@/lib/token-store';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const tokens = await getTokenCookie();
  const isConnected = Boolean(tokens?.access_token);

  return (
    <div className="min-h-screen bg-slate-50 py-16">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6">
        <header className="flex flex-col gap-4 text-center sm:text-left">
          <span className="inline-flex items-center self-center rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-white sm:self-start">
            Email Intelligence
          </span>
          <h1 className="text-4xl font-semibold text-slate-900 sm:text-5xl">
            Stay on top of your inbox in minutes, not hours.
          </h1>
          <p className="max-w-2xl text-base leading-7 text-slate-600">
            Connect your Gmail account to generate AI-crafted summaries,
            action items, and priority insights across your latest email
            threads.
          </p>
        </header>
        {isConnected ? <EmailDashboard /> : <ConnectGmailCard />}
      </main>
    </div>
  );
}
