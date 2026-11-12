import { CalendarIcon } from "@primer/octicons-react";

type WeeklyToggleProps = {
  pressed: boolean;
  /** Weeks are only offered for ranges under a year. */
  disabled: boolean;
  onToggle: () => void;
};

export function WeeklyToggle({ pressed, disabled, onToggle }: WeeklyToggleProps) {
  return (
    <div className="flex h-8 w-full rounded-md border border-rule bg-paper p-0.5 sm:w-auto">
      <button
        type="button"
        aria-pressed={pressed && !disabled}
        disabled={disabled}
        onClick={onToggle}
        title={disabled ? "Weekly view is available up to 6 months" : "Show one bar per week"}
        className="flex flex-1 items-center justify-center gap-1.5 rounded-sm px-2.5 text-sm font-medium text-ink-3 transition-[background-color,color] hover:text-ink disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-ink-3 aria-pressed:bg-card aria-pressed:text-ink aria-pressed:shadow-resting aria-pressed:ring-1 aria-pressed:ring-rule"
      >
        <CalendarIcon size={16} />
        Weekly
      </button>
    </div>
  );
}
