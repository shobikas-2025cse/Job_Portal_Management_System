const PADDING_CLASSES = {
  none: '',
  sm: 'p-4 sm:p-5',
  md: 'p-6',
  lg: 'p-6 sm:p-8',
};

export default function Card({
  children,
  padding = 'md',
  hover = false,
  className = '',
  ...props
}) {
  return (
    <div
      className={[
        'rounded-2xl border border-slate-200/80 bg-white shadow-soft',
        hover
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card'
          : '',
        PADDING_CLASSES[padding] ?? PADDING_CLASSES.md,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </div>
  );
}
