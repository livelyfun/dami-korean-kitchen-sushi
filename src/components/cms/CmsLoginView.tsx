"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  Loader2,
  Lock,
  ShieldCheck,
  User,
} from "lucide-react";
import { NeuThemeSwitch } from "@/components/cms/NeuThemeSwitch";
import { cmsLoginSchema, extractFieldErrors } from "@/lib/validation";

interface CmsLoginViewProps {
  adminPath: string;
  username: string;
  password: string;
  busy: boolean;
  error: string | null;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  onUsernameChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function CmsLoginView({
  adminPath,
  username,
  password,
  busy,
  error,
  theme,
  onToggleTheme,
  onUsernameChange,
  onPasswordChange,
  onSubmit,
}: CmsLoginViewProps) {
  const [panel, setPanel] = React.useState<"signin" | "info">("signin");
  const [showPassword, setShowPassword] = React.useState(false);
  const [passwordFocused, setPasswordFocused] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  const handleFormSubmit = (e: React.FormEvent) => {
    const parsed = cmsLoginSchema.safeParse({ username, password });
    if (!parsed.success) {
      e.preventDefault();
      setFieldErrors(extractFieldErrors(parsed.error));
      return;
    }
    setFieldErrors({});
    onSubmit(e);
  };

  const hasUser = username.trim().length > 0;
  const hasPass = password.length > 0;

  // Dynamic progress for the signature coral arc around the central medallion
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const arcFraction =
    panel === "info"
      ? 1
      : busy || (hasUser && hasPass)
        ? 1
        : hasUser || hasPass
          ? 0.66
          : 0.24;
  const dashOffset = circumference * (1 - arcFraction);

  // Dynamic 3-dot step indicator: pill 0 (start/username), pill 1 (password), pill 2 (ready)
  const activeDot = hasUser && hasPass ? 2 : passwordFocused || hasPass ? 1 : 0;

  return (
    <div
      data-neu-theme={theme}
      className="dami-neu relative flex min-h-dvh flex-col items-center justify-center bg-[var(--neu-bg)] px-4 py-12 text-[var(--neu-text)] transition-colors duration-300"
    >
      {/* Top-right Soft UI theme toggle */}
      <div className="fixed top-5 right-5 z-20 sm:top-7 sm:right-8">
        <NeuThemeSwitch theme={theme} onToggle={onToggleTheme} />
      </div>

      {/* Central Soft UI Card */}
      <main className="neu-card-lg w-full max-w-[420px] px-7 py-8 sm:px-9 sm:py-10">
        {/* Top segmented pill track */}
        <div
          role="tablist"
          aria-label="Portal view"
          className="neu-inset grid grid-cols-2 gap-1 rounded-full p-1.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={panel === "signin"}
            onClick={() => setPanel("signin")}
            className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neu-accent)] ${
              panel === "signin"
                ? "neu-raised-sm text-[var(--neu-text)]"
                : "text-[var(--neu-text-muted)] hover:text-[var(--neu-text-secondary)]"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={panel === "info"}
            onClick={() => setPanel("info")}
            className={`rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--neu-accent)] ${
              panel === "info"
                ? "neu-raised-sm text-[var(--neu-text)]"
                : "text-[var(--neu-text-muted)] hover:text-[var(--neu-text-secondary)]"
            }`}
          >
            Portal info
          </button>
        </div>

        {/* Circular dual-ring medallion with coral progress arc */}
        <div className="my-8 flex items-center justify-center">
          <div className="neu-inset relative flex h-28 w-28 items-center justify-center rounded-full">
            <svg
              aria-hidden="true"
              viewBox="0 0 112 112"
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-12"
            >
              <circle
                cx="56"
                cy="56"
                r={radius}
                fill="none"
                stroke="var(--neu-accent)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-500 ease-out"
                style={{ opacity: panel === "signin" && !hasUser && !hasPass ? 0.78 : 0.96 }}
              />
            </svg>
            <div className="neu-raised relative flex h-20 w-20 items-center justify-center rounded-full">
              {panel === "signin" ? (
                <Fingerprint
                  className="h-9 w-9 text-[var(--neu-text)] transition-transform duration-300"
                  strokeWidth={1.65}
                  aria-hidden="true"
                />
              ) : (
                <ShieldCheck
                  className="h-9 w-9 text-[var(--neu-accent)] transition-transform duration-300"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
              )}
            </div>
          </div>
        </div>

        {panel === "signin" ? (
          <>
            <div className="text-center">
              <h1 className="text-[1.85rem] font-bold leading-tight tracking-tight text-[var(--neu-text)]">
                Welcome back
              </h1>
              <p className="mt-1.5 text-sm text-[var(--neu-text-muted)]">
                Sign in to Dami Studio
              </p>
            </div>

            <form onSubmit={handleFormSubmit} noValidate className="mt-7 space-y-4">
              {/* Username recessed pill */}
              <div>
                <div
                  className={`neu-inset flex items-center gap-3.5 rounded-full px-5 py-2.5 transition-shadow focus-within:ring-2 ${
                    fieldErrors.username
                      ? "ring-2 ring-[var(--neu-danger)]/55 focus-within:ring-[var(--neu-danger)]/60"
                      : "focus-within:ring-[var(--neu-accent)]/35"
                  }`}
                >
                  <User
                    className="h-4.5 w-4.5 shrink-0 text-[var(--neu-text-muted)]"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="cms-username"
                      className="block text-[11px] font-medium leading-none text-[var(--neu-text-muted)]"
                    >
                      Username
                    </label>
                    <input
                      id="cms-username"
                      name="username"
                      type="text"
                      required
                      maxLength={48}
                      autoComplete="username"
                      spellCheck={false}
                      autoCapitalize="none"
                      autoCorrect="off"
                      enterKeyHint="next"
                      value={username}
                      aria-invalid={Boolean(fieldErrors.username)}
                      aria-describedby={fieldErrors.username ? "cms-username-err" : undefined}
                      onChange={(e) => {
                        if (fieldErrors.username) {
                          setFieldErrors((p) => {
                            const next = { ...p };
                            delete next.username;
                            return next;
                          });
                        }
                        onUsernameChange(e.target.value);
                      }}
                      placeholder="dami-admin"
                      className="mt-1 w-full border-0 bg-transparent p-0 text-[15px] font-medium text-[var(--neu-text)] placeholder:text-[var(--neu-text-muted)]/60 caret-[var(--neu-accent)] focus:outline-none focus:ring-0"
                    />
                  </div>
                </div>
                {fieldErrors.username && (
                  <p id="cms-username-err" className="mt-1.5 px-4 text-[11px] font-medium text-[var(--neu-danger)]">
                    {fieldErrors.username}
                  </p>
                )}
              </div>

              {/* Password recessed pill */}
              <div>
                <div
                  className={`neu-inset flex items-center gap-3.5 rounded-full px-5 py-2.5 transition-shadow focus-within:ring-2 ${
                    fieldErrors.password
                      ? "ring-2 ring-[var(--neu-danger)]/55 focus-within:ring-[var(--neu-danger)]/60"
                      : "focus-within:ring-[var(--neu-accent)]/35"
                  }`}
                >
                  <Lock
                    className="h-4.5 w-4.5 shrink-0 text-[var(--neu-text-muted)]"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <div className="min-w-0 flex-1">
                    <label
                      htmlFor="cms-password"
                      className="block text-[11px] font-medium leading-none text-[var(--neu-text-muted)]"
                    >
                      Password
                    </label>
                    <input
                      id="cms-password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      required
                      maxLength={128}
                      autoComplete="current-password"
                      enterKeyHint="done"
                      value={password}
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={fieldErrors.password ? "cms-password-err" : undefined}
                      onFocus={() => setPasswordFocused(true)}
                      onBlur={() => setPasswordFocused(false)}
                      onChange={(e) => {
                        if (fieldErrors.password) {
                          setFieldErrors((p) => {
                            const next = { ...p };
                            delete next.password;
                            return next;
                          });
                        }
                        onPasswordChange(e.target.value);
                      }}
                      placeholder="Enter password"
                      className="mt-1 w-full border-0 bg-transparent p-0 text-[15px] font-medium text-[var(--neu-text)] placeholder:text-[var(--neu-text-muted)]/60 caret-[var(--neu-accent)] focus:outline-none focus:ring-0"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    className="neu-btn flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--neu-text-muted)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Eye className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p id="cms-password-err" className="mt-1.5 px-4 text-[11px] font-medium text-[var(--neu-danger)]">
                    {fieldErrors.password}
                  </p>
                )}
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-full bg-[var(--neu-danger-soft)] px-4 py-2.5 text-center text-xs font-semibold text-[var(--neu-danger)]"
                >
                  {error}
                </div>
              )}

              {/* 3-dot progress pill indicator */}
              <div
                aria-hidden="true"
                className="flex items-center justify-center gap-2 pt-2"
              >
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      activeDot === idx
                        ? "w-6 bg-[var(--neu-accent)]"
                        : "w-1.5 bg-[var(--neu-text-muted)]/35"
                    }`}
                  />
                ))}
              </div>

              {/* Circular raised submit arrow button */}
              <div className="flex flex-col items-center gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={busy}
                  aria-label={busy ? "Signing in to Dami CMS" : "Sign in to Dami CMS"}
                  className="neu-btn flex h-16 w-16 items-center justify-center rounded-full text-[var(--neu-text)]"
                >
                  {busy ? (
                    <Loader2
                      className="h-6 w-6 animate-spin text-[var(--neu-accent)]"
                      aria-hidden="true"
                    />
                  ) : (
                    <ArrowRight className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                  )}
                </button>
                <span className="text-xs font-medium text-[var(--neu-text-muted)]">
                  {busy ? "Signing in..." : "Sign in"}
                </span>
              </div>
            </form>
          </>
        ) : (
          <div className="space-y-5 text-center">
            <div>
              <h1 className="text-[1.65rem] font-bold leading-tight tracking-tight text-[var(--neu-text)]">
                Private Studio
              </h1>
              <p className="mt-1.5 text-sm text-[var(--neu-text-muted)]">
                Dami Korean Kitchen &amp; Sushi CMS
              </p>
            </div>

            <div className="neu-inset rounded-[24px] p-5 text-left space-y-3 text-xs text-[var(--neu-text-secondary)]">
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium text-[var(--neu-text-muted)]">Active route</span>
                <code className="neu-raised-sm rounded-full px-3 py-1 font-mono text-[11px] font-semibold text-[var(--neu-accent)]">
                  {adminPath}
                </code>
              </div>
              <div className="neu-divider" />
              <p className="leading-relaxed">
                Protected by signed session cookies and hidden from public navigation
                and search engines. Credentials and URL route can be rotated inside{" "}
                <strong className="text-[var(--neu-text)]">Admin Access &amp; Security</strong>.
              </p>
            </div>

            <div className="flex items-center justify-center gap-3 pt-1">
              <Link
                href="/"
                className="neu-btn inline-flex h-11 items-center justify-center rounded-full px-5 text-xs font-semibold"
              >
                View Live Site
              </Link>
              <button
                type="button"
                onClick={() => setPanel("signin")}
                className="neu-btn-accent inline-flex h-11 items-center justify-center rounded-full px-5 text-xs font-semibold"
              >
                Back to Sign in
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
