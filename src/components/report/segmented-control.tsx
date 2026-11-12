"use client";

import { useId } from "react";

type Option<Value extends string> = { value: Value; label: string; title?: string };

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
    <fieldset className="min-w-0">
      <legend className="mb-1.5 caption">{legend}</legend>
      <div className="flex flex-wrap rounded-md border border-ink bg-card p-0.5">
        {options.map((option) => (
          <label
            key={option.value}
            title={option.title}
            className="relative cursor-pointer rounded-[4px] px-2.5 py-1.5 font-mono text-xs font-medium text-ink-2 transition-colors hover:text-ink has-checked:bg-ink has-checked:text-card has-focus-visible:outline-2 has-focus-visible:outline-cobalt"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
