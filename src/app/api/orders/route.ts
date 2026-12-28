import { NextRequest, NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { createOrder } from "@/lib/store";
import type { CreateOrderInput } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as CreateOrderInput;
    const order = createOrder(body);
    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    return errorResponse(error);
  }
}
