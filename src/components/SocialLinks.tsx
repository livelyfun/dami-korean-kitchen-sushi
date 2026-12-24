import * as React from "react";
import type { SiteSocialLinks } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SocialLinksProps {
  socialLinks?: SiteSocialLinks;
  variant?: "pill" | "icon";
  className?: string;
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.87.24-1.46 1.5-1.46h1.6V4.46A21.5 21.5 0 0 0 14.27 4.3c-2.3 0-3.87 1.4-3.87 3.98v2.22H7.8v3h2.6V21h3.1Z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function SocialLinks({
  socialLinks,
  variant = "pill",
  className,
}: SocialLinksProps) {
  const facebookUrl = socialLinks?.facebook?.trim();
  const instagramUrl = socialLinks?.instagram?.trim();

  if (!facebookUrl && !instagramUrl) return null;

  const items = [
    facebookUrl
      ? {
          id: "facebook",
          label: "Facebook",
          ariaLabel: "Follow Dami on Facebook",
          href: facebookUrl,
          Icon: FacebookIcon,
        }
      : null,
    instagramUrl
      ? {
          id: "instagram",
          label: "Instagram",
          ariaLabel: "Follow Dami on Instagram",
          href: instagramUrl,
          Icon: InstagramIcon,
        }
      : null,
  ].filter(Boolean) as Array<{
    id: string;
    label: string;
    ariaLabel: string;
    href: string;
    Icon: React.ComponentType<{ className?: string }>;
  }>;

  return (
    <div className={cn("flex flex-wrap items-center gap-2.5", className)}>
      {items.map(({ id, label, ariaLabel, href, Icon }) => (
        <a
          key={id}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          className={cn(
            "inline-flex items-center justify-center rounded-full border border-[#E8C476]/28 bg-[#E8C476]/[0.06] text-[#F5D993] transition-all duration-200 hover:border-[#E8C476] hover:bg-[#E8C476] hover:text-[#070709] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E8C476]",
            variant === "icon"
              ? "h-9 w-9"
              : "gap-2 px-3.5 py-1.5 text-xs font-semibold tracking-wide"
          )}
        >
          <Icon className="h-3.5 w-3.5 shrink-0" />
          {variant === "pill" && <span>{label}</span>}
        </a>
      ))}
    </div>
  );
}
