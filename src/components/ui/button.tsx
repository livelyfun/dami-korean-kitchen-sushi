import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-sm text-sm font-medium transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C69C46] cursor-pointer",
  {
    variants: {
      variant: {
        default:
          "bg-[#141416] text-white hover:bg-[#27272B] shadow-xs",
        gold:
          "bg-[#D4AF6A] text-[#141416] hover:bg-[#C39D55] font-semibold shadow-xs",
        crimson:
          "bg-[#B83227] text-white hover:bg-[#9E291F] shadow-xs",
        outline:
          "border border-[#E5E2DC] bg-white text-[#141416] hover:border-[#141416] hover:bg-[#FAF8F4]",
        outlineLight:
          "border border-white/30 bg-transparent text-white hover:border-[#F2CB78] hover:text-[#F2CB78]",
        ghost:
          "text-[#141416] hover:bg-[#F7F4EE]",
        link:
          "text-[#141416] underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 px-3.5 text-xs",
        lg: "h-12 px-7 text-sm tracking-wide",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
