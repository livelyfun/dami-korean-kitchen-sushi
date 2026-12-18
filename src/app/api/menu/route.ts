import { NextRequest, NextResponse } from "next/server";
import { getMenuCategories, getMenuItems } from "@/lib/queries";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const category = searchParams.get("category");
    const signatureOnly = searchParams.get("signature") === "true";
    const dietary = searchParams.get("dietary");

    const [categories, allItems] = await Promise.all([
      getMenuCategories(),
      getMenuItems(),
    ]);

    const items = allItems.filter((item) => {
      if (category && category !== "all" && item.categorySlug !== category) {
        return false;
      }
      if (signatureOnly && !item.isSignature) {
        return false;
      }
      if (
        dietary &&
        !item.dietaryTags.some((tag) =>
          tag.toLowerCase().includes(dietary.toLowerCase())
        )
      ) {
        return false;
      }
      return true;
    });

    return NextResponse.json(
      {
        categories,
        items,
        count: items.length,
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "s-maxage=60, stale-while-revalidate=300",
        },
      }
    );
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Failed to load menu",
      },
      { status: 500 }
    );
  }
}
