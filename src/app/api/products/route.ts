import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { listCategories, listProducts } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const params = request.nextUrl.searchParams;
    const products = listProducts({
      query: params.get("q") ?? undefined,
      category: params.get("categoria") ?? undefined,
      sort: params.get("ordenar") ?? undefined
    });
    return NextResponse.json({ products, categories: listCategories() });
  } catch (error) {
    return errorResponse(error);
  }
}
