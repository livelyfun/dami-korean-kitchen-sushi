"use client";

import * as React from "react";
import { ArrowLeft, ArrowRight, Languages, Loader2, Sparkles } from "lucide-react";

interface BilingualFieldPairProps {
  englishLabel: string;
  koreanLabel: string;
  englishPlaceholder?: string;
  koreanPlaceholder?: string;
  englishValue: string;
  koreanValue: string;
  onEnglishChange: (value: string) => void;
  onKoreanChange: (value: string) => void;
  onAutoFilled?: (english: string, korean: string) => void;
  onError?: (message: string) => void;
  className?: string;
}

export function BilingualFieldPair({
  englishLabel,
  koreanLabel,
  englishPlaceholder = "e.g. Spicy Pork Belly",
  koreanPlaceholder = "e.g. 제육볶음",
  englishValue,
  koreanValue,
  onEnglishChange,
  onKoreanChange,
  onAutoFilled,
  onError,
  className = "",
}: BilingualFieldPairProps) {
  const [busyDir, setBusyDir] = React.useState<"en->ko" | "ko->en" | null>(null);
  const [autoBadge, setAutoBadge] = React.useState<{
    field: "en" | "ko";
    provider: string;
  } | null>(null);

  const latestRef = React.useRef({ en: englishValue, ko: koreanValue });
  React.useEffect(() => {
    latestRef.current = { en: englishValue, ko: koreanValue };
  }, [englishValue, koreanValue]);

  const requestTranslation = React.useCallback(
    async (direction: "en->ko" | "ko->en", forceOverwrite = false) => {
      const sourceText =
        direction === "en->ko"
          ? latestRef.current.en.trim()
          : latestRef.current.ko.trim();

      if (!sourceText) return;

      const targetBefore =
        direction === "en->ko"
          ? latestRef.current.ko.trim()
          : latestRef.current.en.trim();

      if (!forceOverwrite && targetBefore) return;

      setBusyDir(direction);
      setAutoBadge(null);

      try {
        const res = await fetch("/api/cms/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            text: sourceText,
            from: "auto",
            to: direction === "en->ko" ? "ko" : "en",
          }),
        });
        const json = await res.json();
        if (!res.ok || !json.ok) {
          onError?.(json.error || "Translation failed.");
          return;
        }

        const translated = String(json.translatedText || "").trim();
        if (!translated) return;

        // Avoid overwriting if user began typing into the target field mid-flight (for blur auto-translate)
        const targetNow =
          direction === "en->ko"
            ? latestRef.current.ko.trim()
            : latestRef.current.en.trim();

        if (!forceOverwrite && targetNow) return;

        if (direction === "en->ko") {
          onKoreanChange(translated);
          onAutoFilled?.(sourceText, translated);
          setAutoBadge({ field: "ko", provider: json.provider || "auto" });
        } else {
          onEnglishChange(translated);
          onAutoFilled?.(translated, sourceText);
          setAutoBadge({ field: "en", provider: json.provider || "auto" });
        }
      } catch {
        onError?.("Could not reach translator right now.");
      } finally {
        setBusyDir(null);
      }
    },
    [onAutoFilled, onEnglishChange, onError, onKoreanChange]
  );

  const handleTranslateButton = () => {
    const hasEn = englishValue.trim().length > 0;
    const hasKo = koreanValue.trim().length > 0;
    if (hasEn && !hasKo) {
      void requestTranslation("en->ko", true);
    } else if (hasKo && !hasEn) {
      void requestTranslation("ko->en", true);
    } else if (hasEn) {
      void requestTranslation("en->ko", true);
    } else if (hasKo) {
      void requestTranslation("ko->en", true);
    }
  };

  const canTranslateAny =
    englishValue.trim().length > 0 || koreanValue.trim().length > 0;

  return (
    <div className={`space-y-3 sm:col-span-2 ${className}`}>
      {/* Helper Header Bar */}
      <div className="neu-raised-sm flex flex-wrap items-center justify-between gap-2 rounded-2xl px-4 py-2.5">
        <span className="inline-flex items-center gap-2 text-[11px] font-medium text-[var(--neu-text-secondary)]">
          <Sparkles
            className="h-3.5 w-3.5 shrink-0 text-[var(--neu-accent)]"
            aria-hidden="true"
          />
          Enter either English or Korean — the other side auto-translates
        </span>
        <button
          type="button"
          disabled={!canTranslateAny || busyDir !== null}
          onClick={handleTranslateButton}
          className="neu-btn inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold"
        >
          {busyDir ? (
            <Loader2
              className="h-3 w-3 animate-spin text-[var(--neu-accent)]"
              aria-hidden="true"
            />
          ) : (
            <Languages
              className="h-3 w-3 text-[var(--neu-accent)]"
              aria-hidden="true"
            />
          )}
          <span>EN ↔ KO</span>
        </button>
      </div>

      {/* 2-Column Inputs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* English Field */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[var(--neu-text)]">
              <span>{englishLabel}</span>
              {autoBadge?.field === "en" && (
                <span className="rounded-full bg-[var(--neu-accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--neu-accent)]">
                  Auto
                </span>
              )}
            </label>
            <button
              type="button"
              disabled={!englishValue.trim() || busyDir !== null}
              onClick={() => void requestTranslation("en->ko", true)}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold text-[var(--neu-accent)] transition-colors hover:bg-[var(--neu-accent-soft)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              aria-label={`Translate ${englishLabel} to Korean`}
            >
              {busyDir === "en->ko" ? (
                <Loader2 className="h-2.5 w-2.5 animate-spin" aria-hidden="true" />
              ) : (
                <ArrowRight className="h-2.5 w-2.5" aria-hidden="true" />
              )}
              <span>KO</span>
            </button>
          </div>
          <input
            type="text"
            value={englishValue}
            onChange={(e) => {
              if (autoBadge?.field === "en") setAutoBadge(null);
              onEnglishChange(e.target.value);
            }}
            onBlur={() => {
              if (englishValue.trim() && !koreanValue.trim()) {
                void requestTranslation("en->ko", false);
              }
            }}
            placeholder={englishPlaceholder}
            className="neu-input mt-1.5 flex h-11 rounded-2xl px-4 py-2 text-sm"
          />
        </div>

        {/* Korean Field */}
        <div>
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-[var(--neu-text)]">
              <span>{koreanLabel}</span>
              {autoBadge?.field === "ko" && (
                <span className="rounded-full bg-[var(--neu-accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--neu-accent)]">
                  Auto
                </span>
              )}
            </label>
            <button
              type="button"
              disabled={!koreanValue.trim() || busyDir !== null}
              onClick={() => void requestTranslation("ko->en", true)}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold text-[var(--neu-accent)] transition-colors hover:bg-[var(--neu-accent-soft)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
              aria-label={`Translate ${koreanLabel} to English`}
            >
              {busyDir === "ko->en" ? (
                <Loader2 className="h-2.5 w-2.5 animate-spin" aria-hidden="true" />
              ) : (
                <ArrowLeft className="h-2.5 w-2.5" aria-hidden="true" />
              )}
              <span>EN</span>
            </button>
          </div>
          <input
            type="text"
            value={koreanValue}
            onChange={(e) => {
              if (autoBadge?.field === "ko") setAutoBadge(null);
              onKoreanChange(e.target.value);
            }}
            onBlur={() => {
              if (koreanValue.trim() && !englishValue.trim()) {
                void requestTranslation("ko->en", false);
              }
            }}
            placeholder={koreanPlaceholder}
            className="neu-input mt-1.5 flex h-11 rounded-2xl px-4 py-2 text-sm"
          />
        </div>
      </div>
    </div>
  );
}
