import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "border-transparent bg-[#141416] text-white",
        gold: "border-[#D4AF6A]/40 bg-[#FAF6EC] text-[#8E6B23]",
        crimson: "border-[#B83227]/20 bg-[#FDF2F1] text-[#B83227]",
        outline: "border-[#E5E2DC] bg-white text-[#52525B]",
        dark: "border-white/15 bg-white/10 text-[#F2CB78]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
