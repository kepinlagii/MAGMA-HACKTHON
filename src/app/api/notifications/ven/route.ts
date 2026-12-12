import { NextResponse } from "next/server";

// GET /api/notifications/ven — diimplementasikan di T06.
export async function GET() {
  return NextResponse.json(
    { error: "Belum diimplementasikan" },
    { status: 501 },
  );
}
