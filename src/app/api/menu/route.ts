import { NextRequest, NextResponse } from "next/server";
import { getMenuCategories, getMenuItems } from "@/lib/queries";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const category = searchParams.get("category");
    const signatureOnly = searchParams.get("signature") === "true";
    const dietary = searchParams.get("dietary");
    const spiceParam = searchParams.get("spice");
    const q = searchParams.get("q")?.trim().toLowerCase() || "";
    const sort = searchParams.get("sort") || "featured";
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");

    const [categories, allItems] = await Promise.all([
      getMenuCategories(),
      getMenuItems(),
    ]);

    const filtered = allItems.filter((item) => {
      if (category && category !== "all" && item.categorySlug !== category) {
        return false;
      }
      if (signatureOnly && !item.isSignature) {
        return false;
      }
      if (
        dietary &&
        dietary !== "all" &&
        !item.dietaryTags.some((tag) =>
          tag.toLowerCase().includes(dietary.toLowerCase())
        )
      ) {
        return false;
      }
      if (spiceParam !== null && spiceParam !== "" && spiceParam !== "all") {
        if (spiceParam === "mild" && item.spiceLevel > 1) return false;
        else if (spiceParam === "medium" && item.spiceLevel !== 2) return false;
        else if (spiceParam === "hot" && item.spiceLevel < 2) return false;
        else if (
          /^\d+$/.test(spiceParam) &&
          item.spiceLevel !== Number(spiceParam)
        ) {
          return false;
        }
      }
      if (q) {
        const hay =
          `${item.name} ${item.nameKo} ${item.description} ${item.categoryName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sort === "price-asc") {
      filtered.sort(
        (a, b) => a.priceRon - b.priceRon || a.sortOrder - b.sortOrder
      );
    } else if (sort === "price-desc") {
      filtered.sort(
        (a, b) => b.priceRon - a.priceRon || a.sortOrder - b.sortOrder
      );
    }

    const meta = { currency: "RON", docs: "/openapi.json" };
    const hasPagination = pageParam !== null || limitParam !== null;
    if (!hasPagination) {
      return NextResponse.json(
        {
          categories,
          items: filtered,
          count: filtered.length,
          meta,
        },
        {
          status: 200,
          headers: {
            "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
          },
        }
      );
    }

    const limit = Math.min(50, Math.max(1, Number(limitParam || 8) || 8));
    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / limit));
    const page = Math.min(totalPages, Math.max(1, Number(pageParam || 1) || 1));
    const start = (page - 1) * limit;
    const pagedItems = filtered.slice(start, start + limit);

    return NextResponse.json(
      {
        categories,
        items: pagedItems,
        count: pagedItems.length,
        total,
        page,
        limit,
        totalPages,
        meta,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        code: "MENU_LOAD_FAILED",
        error: error instanceof Error ? error.message : "Failed to load menu",
        hint: "Retry shortly or verify service status at GET /api/health.",
        docs: "/openapi.json",
      },
      { status: 500 }
    );
  }
}
