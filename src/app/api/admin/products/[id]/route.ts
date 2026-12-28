import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { updateProductStock } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { stock: number };
    return NextResponse.json({ product: updateProductStock(id, body.stock) });
  } catch (error) {
    return errorResponse(error);
  }
}
