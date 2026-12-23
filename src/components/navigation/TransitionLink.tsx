"use client";

import * as React from "react";
import Link, { type LinkProps } from "next/link";
import { useRouter } from "next/navigation";
import { usePageTransition } from "@/components/navigation/PageTransitionProvider";

export interface TransitionLinkProps
  extends Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">,
    LinkProps {
  children: React.ReactNode;
  chapterLabel?: string;
}

/**
 * Wraps Next.js Link with the persistent Obsidian & Gold Cinematic Curtain
 * transition and warms the destination RSC route on hover/focus.
 */
export const TransitionLink = React.forwardRef<
  HTMLAnchorElement,
  TransitionLinkProps
>(
  (
    { href, onClick, onMouseEnter, onFocus, chapterLabel, children, ...props },
    ref
  ) => {
    const router = useRouter();
    const { navigate } = usePageTransition();

    const hrefStr = typeof href === "string" ? href : href.pathname || "/";
    const isExternal = /^(https?:|tel:|mailto:)/i.test(hrefStr);

    const prefetchRoute = () => {
      if (!isExternal && !hrefStr.startsWith("#")) {
        router.prefetch(hrefStr);
      }
    };

    const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
      onClick?.(e);
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        props.target === "_blank" ||
        isExternal
      ) {
        return;
      }

      if (hrefStr.startsWith("#")) return;

      e.preventDefault();
      navigate(hrefStr, chapterLabel);
    };

    return (
      <Link
        ref={ref}
        href={href}
        onClick={handleClick}
        onMouseEnter={(e) => {
          onMouseEnter?.(e);
          prefetchRoute();
        }}
        onFocus={(e) => {
          onFocus?.(e);
          prefetchRoute();
        }}
        {...props}
      >
        {children}
      </Link>
    );
  }
);
TransitionLink.displayName = "TransitionLink";
