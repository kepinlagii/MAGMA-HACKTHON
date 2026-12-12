import { NextResponse } from "next/server";

// GET /api/volcanoes/nearby — diimplementasikan di T03.
export async function GET() {
  return NextResponse.json(
    { error: "Belum diimplementasikan" },
    { status: 501 },
  );
}
