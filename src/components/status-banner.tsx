'use client';

type Status = 'success' | 'error' | 'loading';

const styles: Record<
  Status,
  { icon: string; wrapper: string; iconColor: string; textColor: string }
> = {
  success: {
    icon: '✅',
    wrapper: 'bg-emerald-50 border border-emerald-100',
    iconColor: 'text-emerald-500',
    textColor: 'text-emerald-700',
  },
  error: {
    icon: '⚠️',
    wrapper: 'bg-rose-50 border border-rose-100',
    iconColor: 'text-rose-500',
    textColor: 'text-rose-700',
  },
  loading: {
    icon: '⏳',
    wrapper: 'bg-sky-50 border border-sky-100',
    iconColor: 'text-sky-500',
    textColor: 'text-sky-700',
  },
};

type Props = {
  status: Status;
  message: string;
};

export function StatusBanner({ status, message }: Props) {
  const style = styles[status];
  return (
    <div
      className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm ${style.wrapper}`}
    >
      <span className={`text-lg ${style.iconColor}`} aria-hidden>
        {style.icon}
      </span>
      <p className={style.textColor}>{message}</p>
    </div>
  );
}
