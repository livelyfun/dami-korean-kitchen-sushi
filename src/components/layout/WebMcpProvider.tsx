"use client";

import * as React from "react";

interface ModelContextTool {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (args: Record<string, unknown>) => Promise<unknown>;
}

interface ModelContextApi {
  registerTool?: (tool: ModelContextTool) => void;
  unregisterTool?: (name: string) => void;
}

const REGISTERED_TOOL_NAMES = [
  "browse_dami_menu",
  "get_dami_restaurant_info",
  "lookup_dami_reservation",
] as const;

/**
 * Registers Dami's read-only public capabilities with the browser WebMCP
 * (`navigator.modelContext` / `document.modelContext`) API when available.
 */
export function WebMcpProvider() {
  React.useEffect(() => {
    const nav = navigator as Navigator & { modelContext?: ModelContextApi };
    const doc = document as Document & { modelContext?: ModelContextApi };
    const modelContext = nav.modelContext ?? doc.modelContext;
    if (!modelContext?.registerTool) return;

    const tools: ModelContextTool[] = [
      {
        name: "browse_dami_menu",
        description:
          "Browse and filter Dami Korean Kitchen & Sushi's live menu priced in RON by category, dietary tag, spice level, search term, or sort order.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: {
            category: {
              type: "string",
              description:
                "Optional category slug: korean-bbq, bibimbap-rice, soups-stews, sushi-bar, starters-street, lunch-specials, drinks-soju, or all.",
            },
            dietary: {
              type: "string",
              description: "Optional dietary filter (Vegetarian, Vegan, Gluten-Free).",
            },
            spice: {
              type: "string",
              enum: ["all", "mild", "medium", "hot", "0", "1", "2", "3"],
              description: "Optional spice level filter.",
            },
            q: {
              type: "string",
              description: "Optional keyword search in English or Korean Hangul.",
            },
            sort: {
              type: "string",
              enum: ["featured", "price-asc", "price-desc"],
              description: "Optional sort order.",
            },
          },
        },
        execute: async (args) => {
          const sp = new URLSearchParams();
          for (const key of ["category", "dietary", "spice", "q", "sort"] as const) {
            const val = args?.[key];
            if (typeof val === "string" && val.trim()) sp.set(key, val.trim());
          }
          const qs = sp.toString();
          const res = await fetch(`/api/menu${qs ? `?${qs}` : ""}`);
          return res.json();
        },
      },
      {
        name: "get_dami_restaurant_info",
        description:
          "Get Dami Korean Kitchen & Sushi's verified Bucharest address, coordinates, opening hours, phone, Google Maps rating, testimonials, and FAQs.",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          properties: {},
        },
        execute: async () => {
          const res = await fetch("/api/site");
          return res.json();
        },
      },
      {
        name: "lookup_dami_reservation",
        description:
          "Look up an existing table reservation summary using its confirmation code (format DAMI-XXXXXX).",
        inputSchema: {
          type: "object",
          additionalProperties: false,
          required: ["code"],
          properties: {
            code: {
              type: "string",
              pattern: "^[Dd][Aa][Mm][Ii]-[A-Fa-f0-9]{6}$",
              description: "Confirmation code returned when the booking was created.",
            },
          },
        },
        execute: async (args) => {
          const code = typeof args?.code === "string" ? args.code.trim() : "";
          const res = await fetch(
            `/api/reservations?code=${encodeURIComponent(code)}`
          );
          return res.json();
        },
      },
    ];

    for (const tool of tools) {
      try {
        modelContext.registerTool(tool);
      } catch {
        // Ignore duplicate registration across soft navigations
      }
    }

    return () => {
      if (!modelContext.unregisterTool) return;
      for (const name of REGISTERED_TOOL_NAMES) {
        try {
          modelContext.unregisterTool(name);
        } catch {
          // Ignore teardown errors
        }
      }
    };
  }, []);

  return null;
}
