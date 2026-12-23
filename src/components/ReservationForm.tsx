"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, CalendarCheck } from "lucide-react";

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

interface ReservationFormProps {
  selectedSeating?: string;
  onSeatingChange?: (zone: string) => void;
}

export function ReservationForm({
  selectedSeating,
  onSeatingChange,
}: ReservationFormProps) {
  const formRef = React.useRef<HTMLFormElement>(null);
  const dateInputRef = React.useRef<HTMLInputElement>(null);
  const [internalSeating, setInternalSeating] = React.useState(
    selectedSeating || "Indoor Dining"
  );
  const seating = selectedSeating ?? internalSeating;
  const setSeating = (next: string) => {
    setInternalSeating(next);
    onSeatingChange?.(next);
  };
  const [liveAnnouncement, setLiveAnnouncement] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [booking, setBooking] = React.useState<ConfirmedBooking | null>(null);

  React.useEffect(() => {
    const input = dateInputRef.current;
    if (!input) return;
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const tomorrow = d.toISOString().split("T")[0];
    input.min = tomorrow;
    if (!input.value) {
      input.value = tomorrow;
    }
  }, [booking]);

  const syncFieldAria = React.useCallback(
    (
      el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement,
      announce = false
    ) => {
      const errorId = el.dataset.error;
      const hintId = el.dataset.hint;
      let isUserInvalid = false;
      try {
        isUserInvalid = el.matches(":user-invalid");
      } catch {
        isUserInvalid = !el.validity.valid;
      }

      el.setAttribute("aria-invalid", isUserInvalid ? "true" : "false");

      const describedBy: string[] = [];
      if (hintId) describedBy.push(hintId);
      if (isUserInvalid && errorId) describedBy.push(errorId);

      if (describedBy.length > 0) {
        el.setAttribute("aria-describedby", describedBy.join(" "));
      } else {
        el.removeAttribute("aria-describedby");
      }

      if (announce && isUserInvalid && errorId) {
        const errNode = document.getElementById(errorId);
        if (errNode?.textContent) {
          setLiveAnnouncement(errNode.textContent.trim());
        }
      }
    },
    []
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setServerError(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      const controls = Array.from(
        form.querySelectorAll<
          HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
        >("input, select, textarea")
      );
      let firstInvalid: HTMLElement | null = null;
      for (const ctrl of controls) {
        if (!ctrl.validity.valid && !firstInvalid) {
          firstInvalid = ctrl;
        }
        syncFieldAria(ctrl, false);
      }
      firstInvalid?.focus();
      form.reportValidity();
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData(form);
      const payload = {
        guestName: String(formData.get("guestName") || ""),
        guestEmail: String(formData.get("guestEmail") || ""),
        guestPhone: String(formData.get("guestPhone") || ""),
        partySize: Number(formData.get("partySize") || 2),
        reservationDate: String(formData.get("reservationDate") || ""),
        reservationTime: String(formData.get("reservationTime") || "19:30"),
        seatingPreference: String(
          formData.get("seatingPreference") || seating || "Indoor Dining"
        ),
        specialRequests: String(formData.get("specialRequests") || ""),
      };

      const res = await fetch("/api/reservations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.ok) {
        setServerError(
          json.hint
            ? `${json.error} ${json.hint}`
            : json.error || "Unable to complete reservation. Please try again."
        );
        setLiveAnnouncement(json.error || "Reservation submission failed.");
        return;
      }

      setBooking(json.reservation);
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

  const fieldClass =
    "dami-field-control flex h-11 w-full rounded-sm border border-white/15 bg-[#0A0A0F] px-3.5 py-2 text-sm text-[#F5F1E8] placeholder:text-[#71717A] transition-colors focus-visible:outline-none focus-visible:border-[#E8C476] focus-visible:ring-2 focus-visible:ring-[#E8C476]/25";

  return (
    <>
      <div className="visually-hidden" aria-live="polite">
        {liveAnnouncement}
      </div>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-sm border border-[#E8C476]/22 bg-[#101016] p-6 sm:p-8 shadow-[0_26px_65px_-28px_rgba(0,0,0,0.9)]"
      >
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
              autoComplete="name"
              placeholder="e.g. Elena Popescu"
              aria-invalid="false"
              aria-describedby="guestName-hint"
              data-hint="guestName-hint"
              data-error="guestName-error"
              onBlur={(e) => syncFieldAria(e.currentTarget, true)}
              onInput={(e) => syncFieldAria(e.currentTarget)}
              className={fieldClass}
            />
            <div id="guestName-error" className="dami-error-msg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Please enter your full name (at least 2 characters).</span>
            </div>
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
              Format: +40 7XX XXX XXX
            </span>
            <input
              id="guestPhone"
              name="guestPhone"
              type="tel"
              required
              minLength={6}
              autoComplete="tel"
              placeholder="+40 770 000 000"
              aria-invalid="false"
              aria-describedby="guestPhone-hint"
              data-hint="guestPhone-hint"
              data-error="guestPhone-error"
              onBlur={(e) => syncFieldAria(e.currentTarget, true)}
              onInput={(e) => syncFieldAria(e.currentTarget)}
              className={fieldClass}
            />
            <div id="guestPhone-error" className="dami-error-msg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>
                Enter a valid phone number so we can confirm your table.
              </span>
            </div>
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
            autoComplete="email"
            placeholder="you@example.com"
            aria-invalid="false"
            aria-describedby="guestEmail-hint"
            data-hint="guestEmail-hint"
            data-error="guestEmail-error"
            onBlur={(e) => syncFieldAria(e.currentTarget, true)}
            onInput={(e) => syncFieldAria(e.currentTarget)}
            className={fieldClass}
          />
          <div id="guestEmail-error" className="dami-error-msg">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Enter an email address in the format you@example.com.</span>
          </div>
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
              aria-invalid="false"
              aria-describedby="partySize-hint"
              className={fieldClass}
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Guest" : "Guests"}
                </option>
              ))}
            </select>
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
              Open daily 12:00+
            </span>
            <input
              ref={dateInputRef}
              id="reservationDate"
              name="reservationDate"
              type="date"
              required
              aria-invalid="false"
              aria-describedby="reservationDate-hint"
              data-hint="reservationDate-hint"
              data-error="reservationDate-error"
              onBlur={(e) => syncFieldAria(e.currentTarget, true)}
              onChange={(e) => syncFieldAria(e.currentTarget)}
              className={`${fieldClass} [color-scheme:dark]`}
            />
            <div id="reservationDate-error" className="dami-error-msg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Please choose today or a future date.</span>
            </div>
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
              Sun closes 21:00
            </span>
            <select
              id="reservationTime"
              name="reservationTime"
              defaultValue="19:30"
              required
              aria-invalid="false"
              aria-describedby="reservationTime-hint"
              className={fieldClass}
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </select>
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
            className={fieldClass}
          >
            <option value="Indoor Dining">Indoor Dining Room</option>
            <option value="Korean BBQ Table">Korean B.B.Q Table</option>
            <option value="Sushi Counter">Sushi Bar Counter</option>
            <option value="Quiet Corner">Quiet Corner</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="specialRequests"
            className="block text-sm font-medium text-[#F5F1E8]"
          >
            Allergies or Special Occasion
          </label>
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
            aria-describedby="requests-hint"
            placeholder="Vegetarian bibimbap, shellfish allergy, anniversary table..."
            className="flex min-h-[92px] w-full rounded-sm border border-white/15 bg-[#0A0A0F] px-3.5 py-2.5 text-sm text-[#F5F1E8] placeholder:text-[#71717A] transition-colors focus-visible:outline-none focus-visible:border-[#E8C476] focus-visible:ring-2 focus-visible:ring-[#E8C476]/25"
          />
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
