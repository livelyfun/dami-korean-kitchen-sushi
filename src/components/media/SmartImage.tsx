"use client";

import Image, { type ImageProps } from "next/image";
import { cloudinaryImageLoader, isCloudinaryUrl } from "@/lib/media";

/**
 * Client wrapper around `next/image` that routes Cloudinary URLs directly to
 * Cloudinary's CDN edge (via `cloudinaryImageLoader`) while keeping local
 * `/images/*` assets on Next.js's built-in AVIF/WebP optimizer.
 */
export function SmartImage({ loader, alt, ...props }: ImageProps) {
  const resolvedLoader =
    loader ??
    (typeof props.src === "string" && isCloudinaryUrl(props.src)
      ? cloudinaryImageLoader
      : undefined);

  return <Image alt={alt} {...props} loader={resolvedLoader} />;
}
