const VARIANT_CLASSES = {
  blue: 'bg-brand-50 text-brand-700 ring-brand-200/70',
  slate: 'bg-slate-100 text-slate-700 ring-slate-200/80',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-200/70',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200/70',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200/70',
};

export default function Badge({
  children,
  variant = 'blue',
  icon: Icon,
  className = '',
}) {
  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset',
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.blue,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
