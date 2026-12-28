import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { getOrder } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params;
    return NextResponse.json({ order: getOrder(code) });
  } catch (error) {
    return errorResponse(error);
  }
}
