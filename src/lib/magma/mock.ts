import type { GlossaryItem, Level, VenItem, VolcanoDetail, VolcanoSummary } from "./types";
import { LEVEL_LABELS } from "../mascot-rules";
import glossaryJson from "../../data/glossary.json";
import venSimulationJson from "../../data/ven-simulation.json";

/**
 * Data untuk MAGMA_USE_MOCK=true.
 * Sumber: prototipe frontend yang dikirim tim (data contoh, BELUM diverifikasi
 * terhadap API resmi). Dipakai sebelum kredensial MAGMA tersedia.
 */
export const MOCK_NOTE =
  "Data contoh dari prototipe tim; bukan data resmi MAGMA. Status/laporan harus diverifikasi terhadap API sebelum demo.";

type MockVolcano = {
  id: string;
  code: string;
  name: string;
  region: string;
  level: Level;
  lat: number;
  lng: number;
  raw: string;
  recommendation: string;
  updated: string;
};

export const MOCK_VOLCANOES: MockVolcano[] = [
  {
    id: "tangkuban",
    code: "TKP",
    name: "Tangkuban Parahu",
    region: "Jawa Barat",
    level: 2,
    lat: -6.7596,
    lng: 107.6098,
    raw: "Cuaca cerah, asap kawah tidak teramati. Gempa vulkanik dangkal terekam. Status Waspada (Level II).",
    recommendation: "Jangan turun ke dasar Kawah Ratu dan Kawah Upas. Ikuti batas yang ditetapkan petugas.",
    updated: "35 menit lalu",
  },
  {
    id: "papandayan",
    code: "PPN",
    name: "Papandayan",
    region: "Jawa Barat",
    level: 1,
    lat: -7.3197,
    lng: 107.7305,
    raw: "Asap kawah putih tipis bertekanan rendah. Tidak ada gempa letusan. Status Normal (Level I).",
    recommendation: "Ikuti jalur wisata resmi dan arahan pengelola kawasan.",
    updated: "1 jam lalu",
  },
  {
    id: "merapi",
    code: "MER",
    name: "Merapi",
    region: "DI Yogyakarta & Jawa Tengah",
    level: 3,
    lat: -7.54,
    lng: 110.446,
    raw: "Teramati guguran lava dan awan panas guguran ke arah barat daya. Aktivitas kegempaan didominasi gempa guguran. Status Siaga (Level III).",
    recommendation: "Ikuti arahan petugas dan batas wilayah resmi yang berlaku.",
    updated: "12 menit lalu",
  },
  {
    id: "semeru",
    code: "SMR",
    name: "Semeru",
    region: "Jawa Timur",
    level: 3,
    lat: -8.108,
    lng: 112.922,
    raw: "Teramati letusan dengan tinggi kolom abu ±700 m di atas puncak, amplitudo maksimum 22 mm. Status Siaga (Level III).",
    recommendation: "Ikuti arahan petugas dan batas wilayah resmi yang berlaku.",
    updated: "28 menit lalu",
  },
  {
    id: "ibu",
    code: "IBU",
    name: "Ibu",
    region: "Maluku Utara",
    level: 3,
    lat: 1.488,
    lng: 127.63,
    raw: "Letusan tercatat beberapa kali dalam sehari, kolom abu teramati dari pos pengamatan. Status Siaga (Level III).",
    recommendation: "Ikuti arahan petugas dan batas wilayah resmi yang berlaku.",
    updated: "1 jam lalu",
  },
  {
    id: "marapi",
    code: "MRP",
    name: "Marapi",
    region: "Sumatera Barat",
    level: 2,
    lat: -0.381,
    lng: 100.473,
    raw: "Teramati asap kawah berwarna putih dengan intensitas tipis hingga sedang. Status Waspada (Level II).",
    recommendation: "Ikuti arahan petugas dan batas wilayah resmi yang berlaku.",
    updated: "2 jam lalu",
  },
  {
    id: "bromo",
    code: "BRO",
    name: "Bromo",
    region: "Jawa Timur",
    level: 2,
    lat: -7.9425,
    lng: 112.953,
    raw: "Asap kawah putih tebal teramati dengan tinggi ±200 m dari dasar kawah. Status Waspada (Level II).",
    recommendation: "Ikuti arahan petugas dan batas wilayah resmi yang berlaku.",
    updated: "3 jam lalu",
  },
  {
    id: "agung",
    code: "AGU",
    name: "Agung",
    region: "Bali",
    level: 1,
    lat: -8.343,
    lng: 115.508,
    raw: "Asap kawah tidak teramati. Kegempaan berada pada tingkat rendah. Status Normal (Level I).",
    recommendation: "Ikuti aturan pendakian dan informasi dari petugas setempat.",
    updated: "5 jam lalu",
  },
];

export function mockSummaries(): VolcanoSummary[] {
  return MOCK_VOLCANOES.map((v) => ({
    id: v.id,
    code: v.code,
    name: v.name,
    region: v.region,
    level: v.level,
    status: LEVEL_LABELS[v.level],
    lat: v.lat,
    lng: v.lng,
    updatedAt: v.updated,
  }));
}

export function mockDetail(id: string): VolcanoDetail | null {
  const found = MOCK_VOLCANOES.find((v) => v.id === id || v.code.toLowerCase() === id.toLowerCase());
  if (!found) return null;
  return {
    ...mockSummaries().find((v) => v.id === found.id)!,
    var: {
      raw: found.raw,
      plain: `Status resmi: Level ${found.level} (${LEVEL_LABELS[found.level]}). ${found.raw}`,
    },
    recommendation: found.recommendation,
  };
}

export const MOCK_GLOSSARY = glossaryJson as GlossaryItem[];
export const MOCK_VEN = venSimulationJson as VenItem[];
