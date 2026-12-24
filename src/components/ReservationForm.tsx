"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, CalendarCheck } from "lucide-react";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function getBucharestTodayYmd(): string {
  try {
    return new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Bucharest",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
  } catch {
    return new Date().toISOString().split("T")[0];
  }
}

function isSundayDate(ymd: string): boolean {
  if (!DATE_RE.test(ymd)) return false;
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay() === 0;
}

interface ReservationPayload {
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  partySize: number;
  reservationDate: string;
  reservationTime: string;
  seatingPreference: string;
  specialRequests: string;
  companyFax: string;
}

function validateReservationClient(p: ReservationPayload): Record<string, string> {
  const errs: Record<string, string> = {};
  const name = p.guestName.trim();
  if (name.length < 2) {
    errs.guestName = "Please enter your full name (at least 2 characters).";
  } else if (name.length > 100) {
    errs.guestName = "Name must be 100 characters or fewer.";
  }

  const digits = p.guestPhone.replace(/\D/g, "");
  if (digits.length < 7 || digits.length > 15) {
    errs.guestPhone =
      "Enter a valid phone number (7–15 digits, e.g. +40 770 000 000).";
  }

  const email = p.guestEmail.trim();
  if (!EMAIL_RE.test(email) || email.length > 120) {
    errs.guestEmail = "Enter a valid email address (e.g. you@example.com).";
  }

  if (!Number.isInteger(p.partySize) || p.partySize < 1 || p.partySize > 20) {
    errs.partySize = "Select between 1 and 20 guests.";
  }

  const today = getBucharestTodayYmd();
  if (!DATE_RE.test(p.reservationDate)) {
    errs.reservationDate = "Select a valid reservation date.";
  } else if (p.reservationDate < today) {
    errs.reservationDate = "Please choose today or a future date.";
  }

  if (!TIME_RE.test(p.reservationTime)) {
    errs.reservationTime = "Select a valid reservation time.";
  } else if (isSundayDate(p.reservationDate) && p.reservationTime > "20:30") {
    errs.reservationTime = "Sunday last seating is 20:30 (we close at 21:00).";
  } else if (p.reservationTime < "12:00" || p.reservationTime > "21:30") {
    errs.reservationTime = "Opening hours are 12:00 to 21:30 last seating.";
  }

  if (p.specialRequests.trim().length > 500) {
    errs.specialRequests = "Special requests must be 500 characters or fewer.";
  }
  return errs;
}

interface ConfirmedBooking {
  confirmationCode: string;
  guestName: string;
  partySize: number;
  reservationDate: string;
  reservationTime: string;
  seatingPreference: string;
}

const TIME_SLOTS = [
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "15:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
  "20:00",
  "20:30",
  "21:00",
];

function getTomorrowYmd(): string {
  const today = getBucharestTodayYmd();
  const [y, m, d] = today.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return dt.toISOString().split("T")[0];
}

interface ReservationFormProps {
  selectedSeating?: string;
  onSeatingChange?: (zone: string) => void;
}

export function ReservationForm({
  selectedSeating,
  onSeatingChange,
}: ReservationFormProps) {
  const formRef = React.useRef<HTMLFormElement>(null);
  const [internalSeating, setInternalSeating] = React.useState(
    selectedSeating || "Indoor Dining"
  );
  const seating = selectedSeating ?? internalSeating;
  const setSeating = (next: string) => {
    setInternalSeating(next);
    onSeatingChange?.(next);
  };

  const [todayYmd, setTodayYmd] = React.useState("");
  const [reservationDate, setReservationDate] = React.useState("");
  const [reservationTime, setReservationTime] = React.useState("19:30");
  const [specialRequests, setSpecialRequests] = React.useState("");
  const [touched, setTouched] = React.useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [liveAnnouncement, setLiveAnnouncement] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [booking, setBooking] = React.useState<ConfirmedBooking | null>(null);

  React.useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const today = getBucharestTodayYmd();
      const tomorrow = getTomorrowYmd();
      setTodayYmd(today);
      setReservationDate((prev) => prev || tomorrow);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [booking]);

  const sundaySelected = isSundayDate(reservationDate);

  const readPayload = (form: HTMLFormElement) => {
    const fd = new FormData(form);
    return {
      guestName: String(fd.get("guestName") || ""),
      guestEmail: String(fd.get("guestEmail") || ""),
      guestPhone: String(fd.get("guestPhone") || ""),
      partySize: Number(fd.get("partySize") || 2),
      reservationDate: String(fd.get("reservationDate") || reservationDate),
      reservationTime: String(fd.get("reservationTime") || reservationTime),
      seatingPreference: String(
        fd.get("seatingPreference") || seating || "Indoor Dining"
      ),
      specialRequests: String(fd.get("specialRequests") || specialRequests),
      companyFax: String(fd.get("companyFax") || ""),
    };
  };

  const validateSingleField = (fieldName: string, announce = false) => {
    const form = formRef.current;
    if (!form) return;
    const errs = validateReservationClient(readPayload(form));
    setFieldErrors((prev) => {
      const next = { ...prev };
      if (errs[fieldName]) {
        next[fieldName] = errs[fieldName];
        if (announce) setLiveAnnouncement(errs[fieldName]);
      } else {
        delete next[fieldName];
      }
      return next;
    });
  };

  const handleFieldBlur = (fieldName: string) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    validateSingleField(fieldName, true);
  };

  const handleFieldInput = (fieldName: string) => {
    if (touched[fieldName] || fieldErrors[fieldName]) {
      validateSingleField(fieldName, false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const form = e.currentTarget;
    const payload = readPayload(form);
    const errs = validateReservationClient(payload);

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setTouched({
        guestName: true,
        guestPhone: true,
        guestEmail: true,
        partySize: true,
        reservationDate: true,
        reservationTime: true,
        seatingPreference: true,
        specialRequests: true,
      });
      const firstKey = Object.keys(errs).find((k) => k !== "_form");
      if (firstKey) {
        setLiveAnnouncement(errs[firstKey]);
        form.querySelector<HTMLElement>(`[name="${firstKey}"]`)?.focus();
      }
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.ok) {
        if (json.fieldErrors && typeof json.fieldErrors === "object") {
          setFieldErrors(json.fieldErrors as Record<string, string>);
        }
        const msg =
          res.status === 429
            ? json.error || "Too many reservation attempts. Please wait a few minutes."
            : json.hint
              ? `${json.error} ${json.hint}`
              : json.error || "Unable to complete reservation. Please try again.";
        setServerError(msg);
        setLiveAnnouncement(json.error || "Reservation submission failed.");
        return;
      }

      setBooking(json.reservation);
      setSpecialRequests("");
      setTouched({});
      setFieldErrors({});
      setLiveAnnouncement(
        `Reservation confirmed. Your confirmation code is ${json.reservation.confirmationCode}.`
      );
    } catch {
      setServerError(
        "Network error while confirming reservation. Please call +40 770 282 015."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (booking) {
    return (
      <div className="rounded-sm border border-[#E8C476]/55 bg-[#12110E] p-8 text-center shadow-[0_24px_60px_-24px_rgba(232,196,118,0.2)]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#E8C476] text-[#070709]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.24em] text-[#E8C476]">
          Table Confirmed
        </p>
        <h3 className="mt-2 font-serif text-3xl font-semibold text-[#F5F1E8]">
          We Look Forward to Welcoming You, {booking.guestName}
        </h3>
        <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#E8C476]/40 bg-[#0A0A0E] px-5 py-2.5">
          <CalendarCheck className="h-4 w-4 text-[#E8C476]" aria-hidden="true" />
          <span className="text-xs uppercase tracking-widest text-[#A1A1AA]">
            Confirmation Code:
          </span>
          <strong className="font-mono text-base font-bold text-[#F5D993]">
            {booking.confirmationCode}
          </strong>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-white/10 py-5 text-left text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-[#A1A1AA]">Date</dt>
            <dd className="mt-0.5 font-semibold text-[#F5F1E8]">
              {booking.reservationDate}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#A1A1AA]">Time</dt>
            <dd className="mt-0.5 font-semibold text-[#F5F1E8]">
              {booking.reservationTime}
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#A1A1AA]">Party Size</dt>
            <dd className="mt-0.5 font-semibold text-[#F5F1E8]">
              {booking.partySize} guests
            </dd>
          </div>
          <div>
            <dt className="text-xs text-[#A1A1AA]">Seating</dt>
            <dd className="mt-0.5 font-semibold text-[#F5F1E8]">
              {booking.seatingPreference}
            </dd>
          </div>
        </dl>

        <button
          type="button"
          className="mt-6 inline-flex h-10 items-center justify-center rounded-full border border-[#E8C476]/50 px-6 text-xs font-semibold uppercase tracking-[0.14em] text-[#F5D993] hover:bg-[#E8C476] hover:text-[#070709] transition-colors cursor-pointer"
          onClick={() => setBooking(null)}
        >
          Make Another Reservation
        </button>
      </div>
    );
  }

  const baseField =
    "flex h-11 w-full rounded-sm border bg-[#0A0A0F] px-3.5 py-2 text-sm text-[#F5F1E8] placeholder:text-[#71717A] transition-colors focus-visible:outline-none focus-visible:border-[#E8C476] focus-visible:ring-2 focus-visible:ring-[#E8C476]/25";
  const fieldClass = (name: string) =>
    `${baseField} ${
      fieldErrors[name]
        ? "border-[#E85D4A] bg-[#C83E2B]/10"
        : "border-white/15"
    }`;

  const errorText = (name: string) =>
    fieldErrors[name] ? (
      <p
        id={`${name}-error`}
        className="mt-1.5 flex items-center gap-1.5 text-xs text-[#F8988A]"
      >
        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{fieldErrors[name]}</span>
      </p>
    ) : null;

  return (
    <>
      <div className="visually-hidden" aria-live="polite">
        {liveAnnouncement}
      </div>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        {...({
          toolname: "reserve_table",
          tooldescription:
            "Book a table at Dami Korean Kitchen & Sushi in Dorobanti, Bucharest with instant DAMI confirmation code and zero booking fees.",
          toolautosubmit: "false",
        } as Record<string, string>)}
        className="relative space-y-5 rounded-sm border border-[#E8C476]/22 bg-[#101016] p-6 sm:p-8 shadow-[0_26px_65px_-28px_rgba(0,0,0,0.9)]"
      >
        {/* Off-screen anti-spam honeypot field */}
        <div
          aria-hidden="true"
          className="absolute -left-[9999px] top-auto h-px w-px overflow-hidden"
        >
          <label htmlFor="companyFax">Fax (leave blank)</label>
          <input
            id="companyFax"
            name="companyFax"
            type="text"
            tabIndex={-1}
            autoComplete="off"
          />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="guestName"
              className="block text-sm font-medium text-[#F5F1E8]"
            >
              Full Name <span className="text-[#E85D4A]">*</span>
            </label>
            <span
              id="guestName-hint"
              className="mb-1.5 block text-xs text-[#A1A1AA]"
            >
              Name for the host stand
            </span>
            <input
              id="guestName"
              name="guestName"
              type="text"
              required
              minLength={2}
              maxLength={100}
              autoComplete="name"
              placeholder="e.g. Elena Popescu"
              aria-invalid={Boolean(fieldErrors.guestName)}
              aria-describedby={
                fieldErrors.guestName
                  ? "guestName-hint guestName-error"
                  : "guestName-hint"
              }
              onBlur={() => handleFieldBlur("guestName")}
              onInput={() => handleFieldInput("guestName")}
              {...({
                toolparamtitle: "Guest Name",
                toolparamdescription: "Full name for the table reservation.",
              } as Record<string, string>)}
              className={fieldClass("guestName")}
            />
            {errorText("guestName")}
          </div>

          <div>
            <label
              htmlFor="guestPhone"
              className="block text-sm font-medium text-[#F5F1E8]"
            >
              Phone Number <span className="text-[#E85D4A]">*</span>
            </label>
            <span
              id="guestPhone-hint"
              className="mb-1.5 block text-xs text-[#A1A1AA]"
            >
              Format: +40 7XX XXX XXX (7–15 digits)
            </span>
            <input
              id="guestPhone"
              name="guestPhone"
              type="tel"
              required
              minLength={6}
              maxLength={30}
              autoComplete="tel"
              placeholder="+40 770 000 000"
              aria-invalid={Boolean(fieldErrors.guestPhone)}
              aria-describedby={
                fieldErrors.guestPhone
                  ? "guestPhone-hint guestPhone-error"
                  : "guestPhone-hint"
              }
              onBlur={() => handleFieldBlur("guestPhone")}
              onInput={() => handleFieldInput("guestPhone")}
              {...({
                toolparamtitle: "Phone Number",
                toolparamdescription: "Contact phone number (7 to 15 digits, e.g. +40 770 123 456).",
              } as Record<string, string>)}
              className={fieldClass("guestPhone")}
            />
            {errorText("guestPhone")}
          </div>
        </div>

        <div>
          <label
            htmlFor="guestEmail"
            className="block text-sm font-medium text-[#F5F1E8]"
          >
            Email Address <span className="text-[#E85D4A]">*</span>
          </label>
          <span
            id="guestEmail-hint"
            className="mb-1.5 block text-xs text-[#A1A1AA]"
          >
            Format: you@example.com — used for your confirmation code
          </span>
          <input
            id="guestEmail"
            name="guestEmail"
            type="email"
            required
            maxLength={120}
            autoComplete="email"
            spellCheck={false}
            placeholder="you@example.com"
            aria-invalid={Boolean(fieldErrors.guestEmail)}
            aria-describedby={
              fieldErrors.guestEmail
                ? "guestEmail-hint guestEmail-error"
                : "guestEmail-hint"
            }
            onBlur={() => handleFieldBlur("guestEmail")}
            onInput={() => handleFieldInput("guestEmail")}
            {...({
              toolparamtitle: "Email Address",
              toolparamdescription: "Email address used to receive the reservation confirmation.",
            } as Record<string, string>)}
            className={fieldClass("guestEmail")}
          />
          {errorText("guestEmail")}
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label
              htmlFor="partySize"
              className="block text-sm font-medium text-[#F5F1E8]"
            >
              Guests <span className="text-[#E85D4A]">*</span>
            </label>
            <span
              id="partySize-hint"
              className="mb-1.5 block text-xs text-[#A1A1AA]"
            >
              1 to 20 guests
            </span>
            <select
              id="partySize"
              name="partySize"
              defaultValue="2"
              required
              aria-invalid={Boolean(fieldErrors.partySize)}
              aria-describedby={
                fieldErrors.partySize
                  ? "partySize-hint partySize-error"
                  : "partySize-hint"
              }
              onChange={() => handleFieldInput("partySize")}
              {...({
                toolparamtitle: "Party Size",
                toolparamdescription: "Number of guests (1 to 20).",
              } as Record<string, string>)}
              className={fieldClass("partySize")}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Guest" : "Guests"}
                </option>
              ))}
            </select>
            {errorText("partySize")}
          </div>

          <div>
            <label
              htmlFor="reservationDate"
              className="block text-sm font-medium text-[#F5F1E8]"
            >
              Date <span className="text-[#E85D4A]">*</span>
            </label>
            <span
              id="reservationDate-hint"
              className="mb-1.5 block text-xs text-[#A1A1AA]"
            >
              Today – 180 days ahead
            </span>
            <input
              id="reservationDate"
              name="reservationDate"
              type="date"
              required
              min={todayYmd || undefined}
              value={reservationDate}
              onChange={(e) => {
                const nextDate = e.target.value;
                setReservationDate(nextDate);
                if (isSundayDate(nextDate) && reservationTime === "21:00") {
                  setReservationTime("20:30");
                }
                window.setTimeout(() => {
                  validateSingleField("reservationDate", false);
                  validateSingleField("reservationTime", false);
                }, 0);
              }}
              onBlur={() => handleFieldBlur("reservationDate")}
              aria-invalid={Boolean(fieldErrors.reservationDate)}
              aria-describedby={
                fieldErrors.reservationDate
                  ? "reservationDate-hint reservationDate-error"
                  : "reservationDate-hint"
              }
              {...({
                toolparamtitle: "Reservation Date",
                toolparamdescription: "Desired date in YYYY-MM-DD format.",
              } as Record<string, string>)}
              className={`${fieldClass("reservationDate")} [color-scheme:dark]`}
            />
            {errorText("reservationDate")}
          </div>

          <div>
            <label
              htmlFor="reservationTime"
              className="block text-sm font-medium text-[#F5F1E8]"
            >
              Time <span className="text-[#E85D4A]">*</span>
            </label>
            <span
              id="reservationTime-hint"
              className="mb-1.5 block text-xs text-[#A1A1AA]"
            >
              {sundaySelected ? "Sun last seating 20:30" : "Mon–Sat last seating 21:30"}
            </span>
            <select
              id="reservationTime"
              name="reservationTime"
              value={reservationTime}
              onChange={(e) => {
                setReservationTime(e.target.value);
                window.setTimeout(() => validateSingleField("reservationTime", false), 0);
              }}
              onBlur={() => handleFieldBlur("reservationTime")}
              required
              aria-invalid={Boolean(fieldErrors.reservationTime)}
              aria-describedby={
                fieldErrors.reservationTime
                  ? "reservationTime-hint reservationTime-error"
                  : "reservationTime-hint"
              }
              {...({
                toolparamtitle: "Reservation Time",
                toolparamdescription: "24-hour time slot (Mon-Sat 12:00-21:30, Sun 12:00-20:30).",
              } as Record<string, string>)}
              className={fieldClass("reservationTime")}
            >
              {TIME_SLOTS.map((slot) => {
                const disabled = sundaySelected && slot === "21:00";
                return (
                  <option key={slot} value={slot} disabled={disabled}>
                    {disabled ? `${slot} (Closed — Sun)` : slot}
                  </option>
                );
              })}
            </select>
            {errorText("reservationTime")}
          </div>
        </div>

        <div>
          <label
            htmlFor="seatingPreference"
            className="block text-sm font-medium text-[#F5F1E8]"
          >
            Dining Area Preference
          </label>
          <span
            id="seating-hint"
            className="mb-1.5 block text-xs text-[#A1A1AA]"
          >
            Synced with the 3D Seating Explorer above · Subject to availability
          </span>
          <select
            id="seatingPreference"
            name="seatingPreference"
            value={seating}
            onChange={(e) => setSeating(e.target.value)}
            aria-describedby="seating-hint"
            {...({
              toolparamtitle: "Seating Preference",
              toolparamdescription: "Preferred zone: Indoor Dining, Korean BBQ Table, Sushi Counter, or Quiet Corner.",
            } as Record<string, string>)}
            className={fieldClass("seatingPreference")}
          >
            <option value="Indoor Dining">Indoor Dining Room</option>
            <option value="Korean BBQ Table">Korean B.B.Q Table</option>
            <option value="Sushi Counter">Sushi Bar Counter</option>
            <option value="Quiet Corner">Quiet Corner</option>
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="specialRequests"
              className="block text-sm font-medium text-[#F5F1E8]"
            >
              Allergies or Special Occasion
            </label>
            <span className="text-[11px] text-[#A1A1AA] tabular-nums">
              {specialRequests.length} / 500
            </span>
          </div>
          <span
            id="requests-hint"
            className="mb-1.5 block text-xs text-[#A1A1AA]"
          >
            Optional — let us know about dietary requirements or celebrations
          </span>
          <textarea
            id="specialRequests"
            name="specialRequests"
            maxLength={500}
            value={specialRequests}
            onChange={(e) => {
              setSpecialRequests(e.target.value);
              handleFieldInput("specialRequests");
            }}
            onBlur={() => handleFieldBlur("specialRequests")}
            aria-invalid={Boolean(fieldErrors.specialRequests)}
            aria-describedby={
              fieldErrors.specialRequests
                ? "requests-hint specialRequests-error"
                : "requests-hint"
            }
            placeholder="Vegetarian bibimbap, shellfish allergy, anniversary table..."
            {...({
              toolparamtitle: "Special Requests",
              toolparamdescription: "Optional dietary notes, allergies, or celebration details (max 500 chars).",
            } as Record<string, string>)}
            className={`flex min-h-[92px] w-full rounded-sm border bg-[#0A0A0F] px-3.5 py-2.5 text-sm text-[#F5F1E8] placeholder:text-[#71717A] transition-colors focus-visible:outline-none focus-visible:border-[#E8C476] focus-visible:ring-2 focus-visible:ring-[#E8C476]/25 ${
              fieldErrors.specialRequests
                ? "border-[#E85D4A] bg-[#C83E2B]/10"
                : "border-white/15"
            }`}
          />
          {errorText("specialRequests")}
        </div>

        {serverError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-sm border border-[#E85D4A]/40 bg-[#C83E2B]/15 px-4 py-3 text-sm text-[#F8988A]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-6 text-xs font-bold uppercase tracking-[0.16em] text-[#070709] shadow-[0_0_28px_rgba(232,196,118,0.28)] transition-all hover:from-[#F5D993] hover:to-[#E8C476] disabled:opacity-60 cursor-pointer"
        >
          {submitting ? "Confirming Table..." : "Confirm Table Reservation"}
        </button>
      </form>
    </>
  );
}
