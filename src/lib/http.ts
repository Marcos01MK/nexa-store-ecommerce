import { NextResponse } from "next/server";
import { DomainError } from "./domain";

export function errorResponse(error: unknown) {
  if (error instanceof DomainError) {
    return NextResponse.json(
      { error: error.message, code: error.code },
      { status: error.status }
    );
  }
  return NextResponse.json(
    { error: "Algo deu errado no servidor. Tente novamente.", code: "ERRO_INTERNO" },
    { status: 500 }
  );
}
