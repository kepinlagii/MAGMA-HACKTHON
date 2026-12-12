import type { Level } from "./magma/types";

export type MascotRule = {
  expression: string;
  tone: string;
  prohibition: string;
};

/** Ekspresi ditentukan langsung dari field level resmi. */
export const MASCOT_RULES: Record<Level, MascotRule> = {
  1: {
    expression: "santai",
    tone: "ringan, edukatif",
    prohibition: 'dilarang kata "aman"; wajib "Status Normal"',
  },
  2: {
    expression: "serius ringan",
    tone: "jelas, informatif",
    prohibition: "tanpa candaan soal aktivitas gunung",
  },
  3: {
    expression: "serius",
    tone: "singkat, langsung ke rekomendasi resmi",
    prohibition: "tanpa candaan, tanpa animasi lucu",
  },
  4: {
    expression: "sangat serius, maskot mengecil, teks resmi paling besar",
    tone: "hanya kutipan resmi + arahan ikuti petugas",
    prohibition: "maskot tidak membuat kalimat sendiri",
  },
};

export const LEVEL_LABELS: Record<Level, string> = {
  1: "Normal",
  2: "Waspada",
  3: "Siaga",
  4: "Awas",
};

export function levelFromStatus(status: string | number | null | undefined): Level | null {
  if (typeof status === "number") {
    return status >= 1 && status <= 4 ? (status as Level) : null;
  }
  if (typeof status !== "string") return null;
  const match = status.match(/level\s*(I{1,3}V?|[1-4])/i);
  if (!match) return null;
  const roman: Record<string, Level> = { I: 1, II: 2, III: 3, IV: 4 };
  const raw = match[1].toUpperCase();
  return roman[raw] ?? (/^[1-4]$/.test(raw) ? (Number(raw) as Level) : null);
}
