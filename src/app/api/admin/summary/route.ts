import { NextResponse } from "next/server";
import { errorResponse } from "@/lib/http";
import { adminSummary, listOrders, listProducts } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({
      summary: adminSummary(),
      orders: listOrders(),
      products: listProducts({ sort: "nome" })
    });
  } catch (error) {
    return errorResponse(error);
  }
}
