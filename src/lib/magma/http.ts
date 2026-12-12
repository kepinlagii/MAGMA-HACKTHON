import { NextResponse } from "next/server";
import { ApiFailure, type ApiErrorBody } from "./types";

export function badRequest(field: string, message: string) {
  const body: ApiErrorBody = { code: "BAD_REQUEST", message, field };
  return NextResponse.json(body, { status: 400 });
}

export function fail(error: unknown) {
  if (error instanceof ApiFailure) {
    const body: ApiErrorBody = {
      code: error.code,
      message: error.message,
      ...(error.field ? { field: error.field } : {}),
    };
    return NextResponse.json(body, { status: error.status });
  }
  const body: ApiErrorBody = { code: "INTERNAL_ERROR", message: "Kesalahan internal server." };
  return NextResponse.json(body, { status: 500 });
}
