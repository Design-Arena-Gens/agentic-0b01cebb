'use client';

type EmailPriority = 'low' | 'medium' | 'high';

export type EmailCardProps = {
  email: {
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
};

const priorityStyles: Record<
  EmailPriority,
  { label: string; classes: string }
> = {
  high: {
    label: 'High',
    classes: 'bg-rose-100 text-rose-700 border border-rose-200',
  },
  medium: {
    label: 'Medium',
    classes: 'bg-amber-100 text-amber-700 border border-amber-200',
  },
  low: {
    label: 'Low',
    classes: 'bg-emerald-100 text-emerald-700 border border-emerald-200',
  },
};

export function EmailCard({ email }: EmailCardProps) {
  const priority = priorityStyles[email.priority];
  const parsedDate = email.date ? new Date(email.date) : null;
  const formattedDate = parsedDate && !Number.isNaN(parsedDate.getTime())
    ? parsedDate.toLocaleString()
    : 'Date unavailable';
  return (
    <article
      id={`email-${email.id}`}
      className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300 hover:shadow-md"
    >
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            {email.subject}
          </h3>
          <p className="text-sm text-slate-500">{email.from}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-medium ${priority.classes}`}>
          {priority.label} priority
        </span>
      </header>
      <p className="mt-4 text-sm text-slate-700">{email.summary}</p>
      {email.actionItem ? (
        <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-800">
          <p className="font-medium uppercase tracking-wide text-xs text-sky-600">
            Action Item
          </p>
          <p className="mt-1">{email.actionItem}</p>
        </div>
      ) : null}
      <footer className="mt-5 flex items-center justify-between text-xs text-slate-400">
        <span>{formattedDate}</span>
        <a
          href={email.gmailUrl}
          target="_blank"
          rel="noreferrer"
          className="font-medium text-sky-600 hover:text-sky-500"
        >
          Open in Gmail →
        </a>
      </footer>
    </article>
  );
}
