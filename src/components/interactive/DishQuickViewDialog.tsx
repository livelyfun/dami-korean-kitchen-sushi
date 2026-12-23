"use client";

import * as React from "react";
import { Flame, Sparkles, X } from "lucide-react";
import { SmartImage } from "@/components/media/SmartImage";
import { TransitionLink } from "@/components/navigation/TransitionLink";
import type { MenuItem } from "@/lib/types";

interface DishQuickViewDialogProps {
  dish: MenuItem | null;
  onClose: () => void;
}

/**
 * Native <dialog> modal with Modern Web Guidance `@starting-style` +
 * `transition-behavior: allow-discrete` entry/exit animations and Escape/backdrop dismiss.
 */
export function DishQuickViewDialog({
  dish,
  onClose,
}: DishQuickViewDialogProps) {
  const dialogRef = React.useRef<HTMLDialogElement | null>(null);

  React.useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (dish && !dialog.open) {
      dialog.showModal();
    } else if (!dish && dialog.open) {
      dialog.close();
    }
  }, [dish]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) {
          dialogRef.current.close();
        }
      }}
      aria-labelledby="dish-quickview-title"
      className="dami-dialog m-auto w-[min(92vw,720px)] max-h-[90vh] overflow-y-auto rounded-sm border border-[#E8C476]/35 bg-[#0D0D12] p-0 text-[#F5F1E8] shadow-[0_32px_90px_-18px_rgba(0,0,0,0.96)]"
    >
      {dish && (
        <div className="grid grid-cols-1 md:grid-cols-12">
          <div className="relative aspect-[4/3] md:aspect-auto md:col-span-5 bg-[#15151C] min-h-[220px]">
            {dish.imageUrl ? (
              <SmartImage
                src={dish.imageUrl}
                alt={dish.imageAlt || dish.name}
                fill
                quality={75}
                sizes="(max-width: 768px) 92vw, 320px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-6 font-serif text-3xl text-[#F5D993]">
                {dish.nameKo}
              </div>
            )}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0D0D12]/80 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:to-[#0D0D12]/50"
            />
          </div>

          <div className="relative md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close dish preview"
              className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-[#D4D4D8] hover:border-[#E8C476] hover:text-[#F5D993] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="space-y-3 pr-8">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  lang="ko"
                  className="font-[family-name:var(--font-noto-serif-kr)] tracking-[0.18em] text-[#E8C476]"
                >
                  {dish.nameKo}
                </span>
                <span className="text-white/25">·</span>
                <span className="uppercase tracking-[0.16em] text-[10px] text-[#A1A1AA]">
                  {dish.categoryName}
                </span>
                {dish.isSignature && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#E8C476]/40 bg-[#E8C476]/12 px-2 py-0.5 text-[10px] font-semibold text-[#F5D993]">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Signature
                  </span>
                )}
              </div>

              <h3
                id="dish-quickview-title"
                className="font-serif text-3xl font-semibold text-[#F5F1E8] leading-tight"
              >
                {dish.name}
              </h3>

              <p className="text-sm leading-relaxed text-[#D4D4D8]">
                {dish.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <span className="font-serif text-3xl font-semibold text-[#F5D993] tabular-nums">
                  {dish.priceRon.toFixed(0)} lei
                </span>
                {dish.weightGrams && (
                  <span className="rounded-full border border-white/12 px-3 py-1 text-xs text-[#A1A1AA] tabular-nums">
                    Portion: {dish.weightGrams} g
                  </span>
                )}
                {dish.spiceLevel > 0 ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-[#C83E2B]/40 bg-[#C83E2B]/14 px-3 py-1 text-xs text-[#F8988A]">
                    {Array.from({ length: dish.spiceLevel }).map((_, i) => (
                      <Flame key={i} className="h-3 w-3 fill-[#C83E2B]" aria-hidden="true" />
                    ))}
                    Spice {dish.spiceLevel}/3
                  </span>
                ) : (
                  <span className="rounded-full border border-white/12 px-3 py-1 text-xs text-[#A1A1AA]">
                    Mild / Non-spicy
                  </span>
                )}
              </div>

              {dish.dietaryTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {dish.dietaryTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-[#E8C476]/28 bg-white/[0.03] px-2.5 py-0.5 text-[11px] text-[#E8C476]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
              <TransitionLink
                href={
                  dish.categorySlug === "korean-bbq"
                    ? "/reservations?seating=Korean+BBQ+Table"
                    : dish.categorySlug === "sushi-bar"
                      ? "/reservations?seating=Sushi+Counter"
                      : "/reservations"
                }
                onClick={() => dialogRef.current?.close()}
                className="inline-flex h-10 items-center justify-center rounded-full bg-gradient-to-r from-[#E8C476] to-[#D4A752] px-6 text-xs font-bold uppercase tracking-[0.14em] text-[#070709] hover:from-[#F5D993] hover:to-[#E8C476] transition-all"
              >
                Reserve Table for This Dish
              </TransitionLink>
              <TransitionLink
                href={`/menu?category=${dish.categorySlug}`}
                onClick={() => dialogRef.current?.close()}
                className="inline-flex h-10 items-center justify-center rounded-full border border-white/18 px-5 text-xs font-semibold uppercase tracking-[0.12em] text-[#F5F1E8] hover:border-[#E8C476] hover:text-[#F5D993] transition-colors"
              >
                View {dish.categoryName}
              </TransitionLink>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
