'use client';

type EmailEntry = {
  id: string;
  subject: string;
  from: string;
  actionItem: string | null;
  priority: 'low' | 'medium' | 'high';
  gmailUrl: string;
};

type Props = {
  actionItems: string[];
  emails: EmailEntry[];
  onOpenEmail: (id: string) => void;
};

const badgeClasses: Record<'low' | 'medium' | 'high', string> = {
  high: 'bg-rose-100 text-rose-600',
  medium: 'bg-amber-100 text-amber-600',
  low: 'bg-emerald-100 text-emerald-600',
};

export function ActionList({ actionItems, emails, onOpenEmail }: Props) {
  const enriched = emails
    .filter((email) => email.actionItem)
    .map((email) => ({
      id: email.id,
      title: email.subject,
      from: email.from,
      priority: email.priority,
      actionItem: email.actionItem as string,
      gmailUrl: email.gmailUrl,
    }));

  const hasItems = actionItems.length > 0 || enriched.length > 0;

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold text-slate-900">
        Action Center
      </h2>
      {!hasItems ? (
        <p className="mt-4 text-sm text-slate-500">
          No urgent follow-ups detected. Enjoy the calm!
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          {actionItems.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Consolidated Tasks
              </h3>
              <ul className="mt-2 space-y-2">
                {actionItems.map((item, index) => (
                  <li
                    key={index}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {enriched.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Email-Specific Follow-ups
              </h3>
              <ul className="mt-2 space-y-3">
                {enriched.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <button
                          onClick={() => onOpenEmail(item.id)}
                          className="text-left text-sm font-semibold text-slate-900 hover:underline"
                        >
                          {item.title}
                        </button>
                        <p className="text-xs text-slate-500">{item.from}</p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${badgeClasses[item.priority]}`}
                      >
                        {item.priority.toUpperCase()}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">
                      {item.actionItem}
                    </p>
                    <div className="mt-3 flex items-center justify-between text-xs">
                      <button
                        onClick={() => onOpenEmail(item.id)}
                        className="font-medium text-sky-600 hover:text-sky-500"
                      >
                        View details ↓
                      </button>
                      <a
                        href={item.gmailUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="font-medium text-sky-600 hover:text-sky-500"
                      >
                        Open in Gmail →
                      </a>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
