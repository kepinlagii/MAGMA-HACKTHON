import { NextResponse } from "next/server";

// GET /api/glossary — diimplementasikan di T05.
export async function GET() {
  return NextResponse.json(
    { error: "Belum diimplementasikan" },
    { status: 501 },
  );
}
