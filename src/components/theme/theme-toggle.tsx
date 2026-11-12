"use client";

import { DeviceDesktopIcon, type Icon, MoonIcon, SunIcon } from "@primer/octicons-react";
import { useSyncExternalStore } from "react";

import {
  THEME_CHOICES,
  type ThemeChoice,
  readThemeChoice,
  saveThemeChoice,
  subscribeToThemeChoice,
} from "./theme-storage";

const LABEL: Record<ThemeChoice, string> = {
  system: "Match system theme",
  light: "Light theme",
  dark: "Dark theme",
};

const ICON: Record<ThemeChoice, Icon> = {
  system: DeviceDesktopIcon,
  light: SunIcon,
  dark: MoonIcon,
};

export function ThemeToggle() {
  const current = useSyncExternalStore(subscribeToThemeChoice, readThemeChoice, () => "system");

  return (
    <div
      role="group"
      aria-label="Theme"
      className="flex rounded-md border border-rule bg-paper p-0.5"
    >
      {THEME_CHOICES.map((choice) => (
        <button
          key={choice}
          type="button"
          aria-pressed={current === choice}
          aria-label={LABEL[choice]}
          title={LABEL[choice]}
          onClick={() => saveThemeChoice(choice)}
          className="grid size-7 place-items-center rounded-sm text-ink-3 transition-[background-color,color] hover:text-ink aria-pressed:bg-card aria-pressed:text-ink aria-pressed:shadow-resting aria-pressed:ring-1 aria-pressed:ring-rule"
        >
          <ThemeIcon choice={choice} />
        </button>
      ))}
    </div>
  );
}

function ThemeIcon({ choice }: { choice: ThemeChoice }) {
  const ChoiceIcon = ICON[choice];
  return <ChoiceIcon size={14} />;
}
