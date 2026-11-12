export function ShareButton({
  children,
  onClick,
  disabled,
  primary = false,
}: {
  children: string;
  onClick: () => void;
  disabled: boolean;
  primary?: boolean;
}) {
  const tone = primary
    ? "border-ink bg-ink text-card hover:bg-ink-2"
    : "border-ink bg-card text-ink hover:bg-paper";

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`min-w-[8.5rem] rounded-md border px-3 py-[7px] text-sm font-medium transition-colors disabled:cursor-progress ${tone}`}
    >
      {children}
    </button>
  );
}
