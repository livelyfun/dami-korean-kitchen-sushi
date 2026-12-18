import * as React from "react";
import { cn } from "@/lib/utils";

const Select = React.forwardRef<
  HTMLSelectElement,
  React.ComponentProps<"select">
>(({ className, children, ...props }, ref) => {
  return (
    <select
      ref={ref}
      className={cn(
        "flex h-11 w-full rounded-sm border border-[#DCD7CE] bg-white px-3.5 py-2 text-sm text-[#141416] transition-colors focus-visible:outline-none focus-visible:border-[#141416] focus-visible:ring-2 focus-visible:ring-[#D4AF6A]/35 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    >
      {children}
    </select>
  );
});
Select.displayName = "Select";

export { Select };
