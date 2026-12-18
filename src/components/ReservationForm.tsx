"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, CalendarCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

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

export function ReservationForm() {
  const formRef = React.useRef<HTMLFormElement>(null);
  const dateInputRef = React.useRef<HTMLInputElement>(null);
  const [liveAnnouncement, setLiveAnnouncement] = React.useState("");
  const [submitting, setSubmitting] = React.useState(false);
  const [serverError, setServerError] = React.useState<string | null>(null);
  const [booking, setBooking] = React.useState<ConfirmedBooking | null>(null);

  // Set default tomorrow's date on the DOM input after mount without triggering extra renders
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

  // Modern Web Guidance: Sync aria-invalid & dynamic aria-describedby after interaction
  const syncFieldAria = React.useCallback(
    (el: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement, announce = false) => {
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
        form.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
          "input, select, textarea"
        )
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
          formData.get("seatingPreference") || "Indoor Dining"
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
        setServerError(json.error || "Unable to complete reservation. Please try again.");
        setLiveAnnouncement(json.error || "Reservation submission failed.");
        return;
      }

      setBooking(json.reservation);
      setLiveAnnouncement(
        `Reservation confirmed. Your confirmation code is ${json.reservation.confirmationCode}.`
      );
    } catch {
      setServerError("Network error while confirming reservation. Please call +40 770 282 015.");
    } finally {
      setSubmitting(false);
    }
  };

  if (booking) {
    return (
      <div className="rounded-sm border border-[#D4AF6A] bg-[#FAF8F4] p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#141416] text-[#F2CB78]">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#8E6B23]">
          Table Confirmed
        </p>
        <h3 className="mt-2 font-serif text-3xl font-semibold text-[#141416]">
          We Look Forward to Welcoming You, {booking.guestName}
        </h3>
        <div className="mt-6 inline-flex items-center gap-2 rounded-sm border border-[#DCD7CE] bg-white px-5 py-3">
          <CalendarCheck className="h-4 w-4 text-[#8E6B23]" aria-hidden="true" />
          <span className="text-xs uppercase tracking-widest text-[#52525B]">
            Confirmation Code:
          </span>
          <strong className="font-mono text-base font-bold text-[#141416]">
            {booking.confirmationCode}
          </strong>
        </div>

        <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-[#E5E2DC] py-5 text-left text-sm sm:grid-cols-4">
          <div>
            <dt className="text-xs text-[#71717A]">Date</dt>
            <dd className="mt-0.5 font-semibold text-[#141416]">{booking.reservationDate}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#71717A]">Time</dt>
            <dd className="mt-0.5 font-semibold text-[#141416]">{booking.reservationTime}</dd>
          </div>
          <div>
            <dt className="text-xs text-[#71717A]">Party Size</dt>
            <dd className="mt-0.5 font-semibold text-[#141416]">{booking.partySize} guests</dd>
          </div>
          <div>
            <dt className="text-xs text-[#71717A]">Seating</dt>
            <dd className="mt-0.5 font-semibold text-[#141416]">{booking.seatingPreference}</dd>
          </div>
        </dl>

        <Button
          type="button"
          variant="outline"
          className="mt-6"
          onClick={() => setBooking(null)}
        >
          Make Another Reservation
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="visually-hidden" aria-live="polite">
        {liveAnnouncement}
      </div>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="space-y-5 rounded-sm border border-[#E5E2DC] bg-white p-6 sm:p-8 shadow-[0_18px_40px_-26px_rgba(20,20,22,0.18)]"
      >
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          {/* Guest Name */}
          <div>
            <label htmlFor="guestName" className="block text-sm font-medium text-[#141416]">
              Full Name <span className="text-[#B83227]">*</span>
            </label>
            <span id="guestName-hint" className="mb-1.5 block text-xs text-[#71717A]">
              Name for the host stand
            </span>
            <Input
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
              className="dami-field-control"
            />
            <div id="guestName-error" className="dami-error-msg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Please enter your full name (at least 2 characters).</span>
            </div>
          </div>

          {/* Guest Phone */}
          <div>
            <label htmlFor="guestPhone" className="block text-sm font-medium text-[#141416]">
              Phone Number <span className="text-[#B83227]">*</span>
            </label>
            <span id="guestPhone-hint" className="mb-1.5 block text-xs text-[#71717A]">
              Format: +40 7XX XXX XXX
            </span>
            <Input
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
              className="dami-field-control"
            />
            <div id="guestPhone-error" className="dami-error-msg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Enter a valid phone number so we can confirm your table.</span>
            </div>
          </div>
        </div>

        {/* Email */}
        <div>
          <label htmlFor="guestEmail" className="block text-sm font-medium text-[#141416]">
            Email Address <span className="text-[#B83227]">*</span>
          </label>
          <span id="guestEmail-hint" className="mb-1.5 block text-xs text-[#71717A]">
            Format: you@example.com — used for your confirmation code
          </span>
          <Input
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
            className="dami-field-control"
          />
          <div id="guestEmail-error" className="dami-error-msg">
            <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Enter an email address in the format you@example.com.</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {/* Party Size */}
          <div>
            <label htmlFor="partySize" className="block text-sm font-medium text-[#141416]">
              Guests <span className="text-[#B83227]">*</span>
            </label>
            <span id="partySize-hint" className="mb-1.5 block text-xs text-[#71717A]">
              1 to 20 guests
            </span>
            <Select
              id="partySize"
              name="partySize"
              defaultValue="2"
              required
              aria-invalid="false"
              aria-describedby="partySize-hint"
              className="dami-field-control"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "Guest" : "Guests"}
                </option>
              ))}
            </Select>
          </div>

          {/* Date */}
          <div>
            <label htmlFor="reservationDate" className="block text-sm font-medium text-[#141416]">
              Date <span className="text-[#B83227]">*</span>
            </label>
            <span id="reservationDate-hint" className="mb-1.5 block text-xs text-[#71717A]">
              Open daily 12:00+
            </span>
            <Input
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
              className="dami-field-control"
            />
            <div id="reservationDate-error" className="dami-error-msg">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Please choose today or a future date.</span>
            </div>
          </div>

          {/* Time */}
          <div>
            <label htmlFor="reservationTime" className="block text-sm font-medium text-[#141416]">
              Time <span className="text-[#B83227]">*</span>
            </label>
            <span id="reservationTime-hint" className="mb-1.5 block text-xs text-[#71717A]">
              Sun closes 21:00
            </span>
            <Select
              id="reservationTime"
              name="reservationTime"
              defaultValue="19:30"
              required
              aria-invalid="false"
              aria-describedby="reservationTime-hint"
              className="dami-field-control"
            >
              {TIME_SLOTS.map((slot) => (
                <option key={slot} value={slot}>
                  {slot}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {/* Seating Preference */}
        <div>
          <label htmlFor="seatingPreference" className="block text-sm font-medium text-[#141416]">
            Dining Area Preference
          </label>
          <span id="seating-hint" className="mb-1.5 block text-xs text-[#71717A]">
            Subject to availability upon arrival
          </span>
          <Select
            id="seatingPreference"
            name="seatingPreference"
            defaultValue="Indoor Dining"
            aria-describedby="seating-hint"
          >
            <option value="Indoor Dining">Indoor Dining Room</option>
            <option value="Korean BBQ Table">Korean B.B.Q Table</option>
            <option value="Sushi Counter">Sushi Bar Counter</option>
            <option value="Quiet Corner">Quiet Corner</option>
          </Select>
        </div>

        {/* Special Requests */}
        <div>
          <label htmlFor="specialRequests" className="block text-sm font-medium text-[#141416]">
            Allergies or Special Occasion
          </label>
          <span id="requests-hint" className="mb-1.5 block text-xs text-[#71717A]">
            Optional — let us know about dietary requirements or celebrations
          </span>
          <Textarea
            id="specialRequests"
            name="specialRequests"
            maxLength={500}
            aria-describedby="requests-hint"
            placeholder="Vegetarian bibimbap, shellfish allergy, anniversary table..."
          />
        </div>

        {serverError && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-sm border border-[#B83227]/30 bg-[#FDF2F1] px-4 py-3 text-sm text-[#B83227]"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <Button
          type="submit"
          variant="default"
          size="lg"
          disabled={submitting}
          className="w-full"
        >
          {submitting ? "Confirming Table..." : "Confirm Table Reservation"}
        </Button>
      </form>
    </>
  );
}
