"use client";

import { type ReactNode, useId } from "react";

type Option<Value extends string> = {
  value: Value;
  label: string;
  title?: string;
  icon?: ReactNode;
};

type SegmentedControlProps<Value extends string> = {
  legend: string;
  options: Option<Value>[];
  value: Value;
  onChange: (value: Value) => void;
};

/** A radio group styled as one row of buttons; arrow keys move between options. */
export function SegmentedControl<Value extends string>({
  legend,
  options,
  value,
  onChange,
}: SegmentedControlProps<Value>) {
  const name = useId();

  return (
    <fieldset className="w-full min-w-0 sm:w-auto">
      <legend className="sr-only">{legend}</legend>
      <div className="flex h-8 rounded-md border border-rule bg-paper p-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            title={option.title}
            className="relative flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-sm px-[7px] text-sm leading-none font-medium text-ink-3 transition-[background-color,color] hover:text-ink has-checked:bg-card has-checked:text-ink has-checked:shadow-resting has-checked:ring-1 has-checked:ring-rule has-focus-visible:outline-2 has-focus-visible:outline-accent sm:flex-none sm:px-2.5"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.icon}
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
