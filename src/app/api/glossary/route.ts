import { NextResponse } from "next/server";
import { MOCK_GLOSSARY } from "@/lib/magma/mock";

export async function GET() {
  return NextResponse.json({
    data: MOCK_GLOSSARY,
    source: "MOCK",
    fetchedAt: new Date().toISOString(),
    note:
      "Glosarium belum tersedia melalui endpoint API MAGMA yang terdokumentasi. " +
      "Definisi berasal dari prototipe tim dan berstatus unverified; perlu dicek terhadap glosarium resmi PVMBG.",
  });
}
