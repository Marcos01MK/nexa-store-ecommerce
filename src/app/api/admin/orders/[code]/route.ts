import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { updateOrderStatus } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    const body = (await request.json()) as { status: OrderStatus };
    return NextResponse.json({ order: updateOrderStatus(code, body.status) });
  } catch (error) {
    return errorResponse(error);
  }
}
