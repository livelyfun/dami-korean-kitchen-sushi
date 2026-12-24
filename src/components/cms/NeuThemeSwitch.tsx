"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";

interface NeuThemeSwitchProps {
  theme: "light" | "dark";
  onToggle: () => void;
  className?: string;
}

export function NeuThemeSwitch({
  theme,
  onToggle,
  className = "",
}: NeuThemeSwitchProps) {
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={onToggle}
      className={`neu-inset-sm relative inline-flex h-9 w-16 shrink-0 items-center rounded-full p-1 transition-all duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neu-accent)] ${className}`}
    >
      <span
        aria-hidden="true"
        className={`neu-raised-sm flex h-7 w-7 items-center justify-center rounded-full text-[var(--neu-accent)] transition-transform duration-300 ease-out ${
          isDark ? "translate-x-7" : "translate-x-0"
        }`}
      >
        {isDark ? (
          <Moon className="h-3.5 w-3.5" strokeWidth={2.2} />
        ) : (
          <Sun className="h-3.5 w-3.5" strokeWidth={2.2} />
        )}
      </span>
    </button>
  );
}
