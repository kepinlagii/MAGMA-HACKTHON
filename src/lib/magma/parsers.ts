import { LEVEL_LABELS, levelFromStatus } from "../mascot-rules";
import type { Level, VenItem } from "./types";

const obj = (value: unknown): Record<string, unknown> | null =>
  typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;

const str = (value: unknown): string | undefined =>
  typeof value === "string" && value.trim() ? value.trim() : undefined;

const num = (value: unknown): number | undefined =>
  typeof value === "number" && Number.isFinite(value) ? value : undefined;

const levelish = (value: unknown): string | number | null | undefined =>
  typeof value === "string" || typeof value === "number" ? value : null;

export type RawVolcano = {
  code: string;
  name: string;
  region: string;
  lat: number;
  lng: number;
  status: number | string;
};

/** GET /api/v2/volcano/list */
export function parseVolcanoList(payload: unknown): RawVolcano[] {
  const rows = Array.isArray(payload) ? payload : obj(payload)?.data;
  if (!Array.isArray(rows)) return [];

  return rows.flatMap((row) => {
    const item = obj(row);
    if (!item) return [];
    const code = str(item.ga_code) ?? str(item.code);
    const name = str(item.ga_nama_gapi) ?? str(item.nama);
    const lat = num(item.ga_lat_gapi) ?? num(item.latitude);
    const lng = num(item.ga_lon_gapi) ?? num(item.longitude);
    if (!code || !name || lat === undefined || lng === undefined) return [];
    return [
      {
        code,
        name,
        region: str(item.ga_prov_gapi) ?? str(item.provinsi) ?? "",
        lat,
        lng,
        status: (item.ga_status as number | string) ?? "",
      },
    ];
  });
}

/** GET /api/v2/volcano/list/status-date */
export function parseStatusDates(payload: unknown): Map<string, { level: Level; date?: string }> {
  const root = obj(payload);
  const latest = root?.latest;
  const result = new Map<string, { level: Level; date?: string }>();
  if (!Array.isArray(latest)) return result;

  for (const group of latest) {
    const g = obj(group);
    const level = levelFromStatus(levelish(g?.level ?? g?.status));
    const names = g?.daftar_gunungapi;
    if (!level || !Array.isArray(names)) continue;
    for (const entry of names) {
      const direct = str(entry);
      if (direct) {
        result.set(direct.toLowerCase(), { level });
        continue;
      }
      const e = obj(entry);
      const name = str(e?.name);
      if (name) result.set(name.toLowerCase(), { level, date: str(e?.date) });
    }
  }
  return result;
}

export type VarInfo = { noticenumber?: string; tanggal?: string; raw: string };

/** GET /api/v2/volcano/var/:code */
export function parseVar(payload: unknown): VarInfo | null {
  const root = obj(payload);
  const rows = Array.isArray(payload) ? payload : root?.data;
  const first = obj(Array.isArray(rows) ? rows[0] : rows);
  if (!first) return null;
  const report = obj(first.laporan_terakhir) ?? first;
  const visual = obj(report.visual);
  const climate = obj(report.klimatologi);
  const quake = obj(report.gempa);

  const parts: string[] = [];
  const visualText = str(visual?.deskripsi);
  if (visualText) parts.push(visualText);
  const climateText = str(climate?.deskripsi);
  if (climateText) parts.push(climateText);
  const quakeDescriptions = quake?.deskripsi;
  if (Array.isArray(quakeDescriptions)) {
    for (const item of quakeDescriptions) {
      const text = str(item);
      if (text) parts.push(text);
    }
  } else if (typeof quakeDescriptions === "string") {
    parts.push(quakeDescriptions);
  }

  const raw = parts.join(" ").trim();
  if (!raw) return null;
  return {
    noticenumber: str(report.noticenumber),
    tanggal: str(report.tanggal),
    raw,
  };
}

/** Ringkasan deterministik: hanya menyusun ulang teks sumber + label level. */
export function plainSummary(raw: string, level: Level): string {
  return `Status resmi: Level ${level} (${LEVEL_LABELS[level]}). ${raw}`;
}

/** GET /api/v2/volcano/ven/latest */
export function parseVenLatest(payload: unknown): VenItem | null {
  const root = obj(payload);
  if (root?.success === false) return null;
  const data = obj(root?.data) ?? root;
  if (!data) return null;
  const level = levelFromStatus(levelish(data.tingkat_aktivitas)) ?? 1;
  const code = str(data.code_ga);
  if (!code) return null;
  return {
    id: str(data.id) ?? code,
    code,
    name: str(data.nama_gunung_api) ?? code,
    localDateTime: str(data.local_datetime) ?? "",
    timeZone: str(data.time_zone) ?? "",
    level,
    levelLabel: str(data.tingkat_aktivitas) ?? `Level ${level}`,
    recommendation: str(data.rekomendasi) ?? "",
    label: "Data resmi MAGMA",
  };
}
