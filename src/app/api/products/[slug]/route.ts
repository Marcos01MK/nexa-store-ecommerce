import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { getProductBySlug } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await context.params;
    return NextResponse.json({ product: getProductBySlug(slug) });
  } catch (error) {
    return errorResponse(error);
  }
}
