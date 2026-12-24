"use client";

import Image, { type ImageProps } from "next/image";

/**
 * Client wrapper around `next/image` so all local and CloudFront-hosted media
 * assets share Next.js's built-in responsive AVIF/WebP optimization pipeline.
 */
export function SmartImage({ alt, ...props }: ImageProps) {
  return <Image alt={alt} {...props} />;
}
