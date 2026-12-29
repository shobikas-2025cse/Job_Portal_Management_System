import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const STYLES = {
  info: {
    container: 'border-brand-200 bg-brand-50/70 text-brand-900',
    iconClass: 'text-brand-600',
    Icon: Info,
  },
  success: {
    container: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    iconClass: 'text-emerald-600',
    Icon: CheckCircle2,
  },
  warning: {
    container: 'border-amber-200 bg-amber-50 text-amber-900',
    iconClass: 'text-amber-600',
    Icon: AlertTriangle,
  },
  error: {
    container: 'border-rose-200 bg-rose-50 text-rose-900',
    iconClass: 'text-rose-600',
    Icon: AlertCircle,
  },
};

export default function Alert({ variant = 'info', title, children, className = '' }) {
  const style = STYLES[variant] || STYLES.info;
  const IconComponent = style.Icon;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={[
        'flex gap-3 rounded-xl border p-4 text-sm',
        style.container,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <IconComponent
        className={`h-5 w-5 shrink-0 mt-0.5 ${style.iconClass}`}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        <div className="leading-relaxed opacity-90">{children}</div>
      </div>
    </div>
  );
}
