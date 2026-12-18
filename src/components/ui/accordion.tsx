"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface AccordionContextValue {
  openItems: string[];
  toggle: (id: string) => void;
}

const AccordionContext = React.createContext<AccordionContextValue | null>(null);

export function Accordion({
  type = "single",
  defaultValue,
  className,
  children,
}: {
  type?: "single" | "multiple";
  defaultValue?: string | string[];
  className?: string;
  children: React.ReactNode;
}) {
  const [openItems, setOpenItems] = React.useState<string[]>(() => {
    if (!defaultValue) return [];
    return Array.isArray(defaultValue) ? defaultValue : [defaultValue];
  });

  const toggle = React.useCallback(
    (id: string) => {
      setOpenItems((prev) => {
        const isOpen = prev.includes(id);
        if (type === "single") {
          return isOpen ? [] : [id];
        }
        return isOpen ? prev.filter((item) => item !== id) : [...prev, id];
      });
    },
    [type]
  );

  return (
    <AccordionContext.Provider value={{ openItems, toggle }}>
      <div className={cn("divide-y divide-[#E5E2DC] border-y border-[#E5E2DC]", className)}>
        {children}
      </div>
    </AccordionContext.Provider>
  );
}

const ItemContext = React.createContext<{ value: string; isOpen: boolean }>({
  value: "",
  isOpen: false,
});

export function AccordionItem({
  value,
  className,
  children,
}: {
  value: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ctx = React.useContext(AccordionContext);
  const isOpen = ctx?.openItems.includes(value) ?? false;
  return (
    <ItemContext.Provider value={{ value, isOpen }}>
      <div className={cn("py-1", className)} data-state={isOpen ? "open" : "closed"}>
        {children}
      </div>
    </ItemContext.Provider>
  );
}

export function AccordionTrigger({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const acc = React.useContext(AccordionContext);
  const item = React.useContext(ItemContext);
  return (
    <button
      type="button"
      aria-expanded={item.isOpen}
      onClick={() => acc?.toggle(item.value)}
      className={cn(
        "flex w-full items-center justify-between gap-4 py-4 text-left text-base font-medium text-[#141416] transition-colors hover:text-[#9A742B] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C69C46]",
        className
      )}
    >
      <span>{children}</span>
      <ChevronDown
        className={cn(
          "h-4 w-4 shrink-0 text-[#8E6B23] transition-transform duration-200",
          item.isOpen && "rotate-180"
        )}
        aria-hidden="true"
      />
    </button>
  );
}

export function AccordionContent({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const item = React.useContext(ItemContext);
  if (!item.isOpen) return null;
  return (
    <div className={cn("pb-5 pt-0.5 text-sm leading-relaxed text-[#52525B]", className)}>
      {children}
    </div>
  );
}
