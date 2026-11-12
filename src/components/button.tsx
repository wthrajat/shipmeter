import type { Icon } from "@primer/octicons-react";
import type { ButtonHTMLAttributes } from "react";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon?: Icon;
};

/** Primer's default button: subtle fill, hairline border, resting shadow. */
export function Button({ icon: IconComponent, children, className = "", ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex h-8 items-center justify-center gap-1.5 rounded-md border border-rule bg-button px-2 text-[13px] font-medium whitespace-nowrap text-ink shadow-resting transition-[background-color,color,box-shadow] hover:bg-button-hover active:shadow-none disabled:cursor-progress disabled:opacity-60 sm:gap-2 sm:px-3 sm:text-sm ${className}`}
    >
      {IconComponent ? <IconComponent size={16} className="shrink-0 text-ink-3" /> : null}
      {children}
    </button>
  );
}
