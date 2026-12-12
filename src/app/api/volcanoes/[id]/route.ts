import { NextResponse } from "next/server";

// GET /api/volcanoes/[id] — diimplementasikan di T04.
export async function GET() {
  return NextResponse.json(
    { error: "Belum diimplementasikan" },
    { status: 501 },
  );
}
