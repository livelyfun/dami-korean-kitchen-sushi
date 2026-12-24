"use client";

import * as React from "react";
import { ArrowLeftRight, Check, Copy, Languages, Loader2, X } from "lucide-react";

type TranslatorMode = "auto" | "en->ko" | "ko->en";

interface CmsQuickTranslatorDialogProps {
  open: boolean;
  onClose: () => void;
  onCopied?: () => void;
}

export function CmsQuickTranslatorDialog({
  open,
  onClose,
  onCopied,
}: CmsQuickTranslatorDialogProps) {
  const dialogRef = React.useRef<HTMLDialogElement>(null);
  const [mode, setMode] = React.useState<TranslatorMode>("auto");
  const [source, setSource] = React.useState("");
  const [output, setOutput] = React.useState("");
  const [meta, setMeta] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const handleTranslate = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const text = source.trim();
    if (!text) return;

    setBusy(true);
    setError(null);
    setCopied(false);

    const payload =
      mode === "en->ko"
        ? { text, from: "en", to: "ko" }
        : mode === "ko->en"
          ? { text, from: "ko", to: "en" }
          : { text, from: "auto" };

    try {
      const res = await fetch("/api/cms/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Translation failed.");
        return;
      }
      setOutput(json.translatedText || "");
      const dir = `${String(json.detectedSource || "").toUpperCase()} → ${String(
        json.target || ""
      ).toUpperCase()}`;
      setMeta(json.provider ? `${dir} · ${json.provider}` : dir);
    } catch {
      setError("Network error while translating.");
    } finally {
      setBusy(false);
    }
  };

  const handleSwap = () => {
    const nextSource = output;
    const nextOutput = source;
    setSource(nextSource);
    setOutput(nextOutput);
    setMeta(null);
    setCopied(false);
    setMode((prev) =>
      prev === "en->ko" ? "ko->en" : prev === "ko->en" ? "en->ko" : "auto"
    );
  };

  const handleCopy = async () => {
    if (!output) return;
    try {
      await navigator.clipboard.writeText(output);
      setCopied(true);
      onCopied?.();
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError("Clipboard copy was blocked by the browser.");
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="cms-quick-translator-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={onClose}
      className="neu-card-lg m-auto w-[calc(100%-2rem)] max-w-xl bg-[var(--neu-surface)] p-6 sm:p-7 text-[var(--neu-text)]"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="neu-inset-sm flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
            <Languages
              className="h-5 w-5 text-[var(--neu-accent)]"
              aria-hidden="true"
            />
          </div>
          <div>
            <h1
              id="cms-quick-translator-title"
              className="text-lg font-bold tracking-tight text-[var(--neu-text)]"
            >
              EN ↔ KO Quick Translator
            </h1>
            <p className="text-xs text-[var(--neu-text-muted)]">
              Translate dish names, descriptions, or FAQs in either direction
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close translator"
          className="neu-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--neu-text-secondary)]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Mode segmented track */}
      <div
        role="tablist"
        aria-label="Translation direction"
        className="neu-inset mt-5 grid grid-cols-3 gap-1 rounded-full p-1"
      >
        {(
          [
            { id: "auto", label: "Auto EN ↔ KO" },
            { id: "en->ko", label: "English → KO" },
            { id: "ko->en", label: "Korean → EN" },
          ] as Array<{ id: TranslatorMode; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={mode === tab.id}
            onClick={() => setMode(tab.id)}
            className={`rounded-full px-3 py-2 text-xs font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neu-accent)] ${
              mode === tab.id
                ? "neu-raised-sm text-[var(--neu-text)]"
                : "text-[var(--neu-text-muted)] hover:text-[var(--neu-text-secondary)]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleTranslate} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="quick-translator-source"
            className="block text-xs font-semibold text-[var(--neu-text-secondary)]"
          >
            Text to translate
          </label>
          <textarea
            id="quick-translator-source"
            autoFocus
            value={source}
            onChange={(e) => setSource(e.target.value)}
            placeholder="Type English or Korean (e.g. Kimchi Jjigae, 제육볶음, or a dish description)..."
            className="neu-input mt-1.5 flex min-h-[104px] rounded-2xl px-4 py-3 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleSwap}
            disabled={!source && !output}
            className="neu-btn inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-semibold"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            Swap
          </button>

          <button
            type="submit"
            disabled={!source.trim() || busy}
            className="neu-btn-accent inline-flex h-10 items-center gap-2 rounded-full px-6 text-xs font-semibold"
          >
            {busy ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <Languages className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {busy ? "Translating..." : "Translate"}
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-[var(--neu-danger-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--neu-danger)]"
          >
            {error}
          </div>
        )}

        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="quick-translator-output"
              className="flex items-center gap-2 text-xs font-semibold text-[var(--neu-text-secondary)]"
            >
              <span>Translation</span>
              {meta && (
                <span className="rounded-full bg-[var(--neu-accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--neu-accent)]">
                  {meta}
                </span>
              )}
            </label>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!output}
              className="neu-btn inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold"
            >
              {copied ? (
                <>
                  <Check
                    className="h-3 w-3 text-[var(--neu-success)]"
                    aria-hidden="true"
                  />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  Copy
                </>
              )}
            </button>
          </div>
          <textarea
            id="quick-translator-output"
            readOnly
            value={output}
            placeholder="Translation appears here..."
            className="neu-input mt-1.5 flex min-h-[104px] rounded-2xl px-4 py-3 text-sm"
          />
        </div>
      </form>
    </dialog>
  );
}
