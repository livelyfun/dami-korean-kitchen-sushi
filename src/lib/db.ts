import { neon } from "@neondatabase/serverless";

function getDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is missing. Run `neon deploy` or set DATABASE_URL in your environment."
    );
  }
  return url;
}

export function getSql() {
  return neon(getDatabaseUrl());
}
