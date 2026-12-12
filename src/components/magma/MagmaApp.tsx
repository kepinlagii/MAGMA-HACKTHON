"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Map as LeafletMapInstance } from "leaflet";

const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center bg-[#e9e4de] text-xs font-semibold text-[#81706d]">
      Memuat peta…
    </div>
  ),
});

type Section = "home" | "map" | "activity" | "guide";
type Address = {
  road?: string;
  village?: string;
  district?: string;
  city?: string;
  state?: string;
  postcode?: string;
  full?: string;
};
type Place = {
  name: string;
  detail: string;
  lat: number;
  lng: number;
  precise?: boolean;
  accuracy?: number;
  address?: Address;
  geo?: "loading" | "done" | "error";
};
type IconName =
  | "home"
  | "map"
  | "pulse"
  | "book"
  | "bell"
  | "arrow"
  | "location"
  | "clock"
  | "wind"
  | "chevron"
  | "layers"
  | "search"
  | "shield"
  | "menu"
  | "close";

type Volcano = {
  id: string;
  name: string;
  region: string;
  level: 1 | 2 | 3 | 4;
  status: string;
  updated: string;
  position: [number, number];
  lat: number;
  lng: number;
  plain: string;
  raw: string;
  recommendation: string;
  km?: number;
  radiusKm?: number;
  radiusNote?: string;
};

const volcanoes: Volcano[] = [
  {
    id: "tangkuban",
    name: "Gunung Tangkuban Parahu",
    region: "Jawa Barat",
    level: 2,
    status: "Waspada",
    updated: "35 menit lalu",
    position: [43, 56],
    lat: -6.7596,
    lng: 107.6098,
    plain:
      "Ada gempa kecil di dalam gunung, tetapi belum ada tanda letusan yang terlihat. Status tetap Waspada.",
    raw:
      "Cuaca cerah, asap kawah tidak teramati. Gempa vulkanik dangkal terekam. Status Waspada (Level II).",
    recommendation:
      "Jangan turun ke dasar Kawah Ratu dan Kawah Upas. Ikuti batas yang ditetapkan petugas.",
  },
  {
    id: "papandayan",
    name: "Gunung Papandayan",
    region: "Jawa Barat",
    level: 1,
    status: "Normal",
    updated: "1 jam lalu",
    position: [45, 60],
    lat: -7.3197,
    lng: 107.7305,
    plain:
      "Asap tipis keluar dari kawah dan kondisi terpantau stabil. Tetap ikuti jalur kunjungan resmi.",
    raw:
      "Asap kawah putih tipis bertekanan rendah. Tidak ada gempa letusan. Status Normal (Level I).",
    recommendation: "Ikuti jalur wisata resmi dan arahan pengelola kawasan.",
  },
  {
    id: "merapi",
    radiusKm: 7,
    radiusNote: "di sektor barat daya",
    name: "Gunung Merapi",
    region: "DI Yogyakarta & Jawa Tengah",
    level: 3,
    status: "Siaga",
    updated: "12 menit lalu",
    position: [52, 58],
    lat: -7.54,
    lng: 110.446,
    plain:
      "Material lava masih meluncur turun di lereng. Aktivitas Merapi tinggi, jadi jangan masuk ke area yang sudah dilarang petugas.",
    raw:
      "Teramati guguran lava dan awan panas guguran ke arah barat daya. Aktivitas kegempaan didominasi gempa guguran. Status Siaga (Level III).",
    recommendation:
      "Jangan beraktivitas dalam radius 7 km dari puncak di sektor barat daya.",
  },
  {
    id: "semeru",
    radiusKm: 5,
    radiusNote: "dari kawah (13 km di sektor tenggara)",
    name: "Gunung Semeru",
    region: "Jawa Timur",
    level: 3,
    status: "Siaga",
    updated: "28 menit lalu",
    position: [66, 65],
    lat: -8.108,
    lng: 112.922,
    plain:
      "Letusan dengan abu masih dapat terjadi. Jauhi area sekitar puncak dan aliran sungai yang berhulu di Semeru.",
    raw:
      "Teramati letusan dengan tinggi kolom abu ±700 m di atas puncak, amplitudo maksimum 22 mm. Status Siaga (Level III).",
    recommendation:
      "Jangan beraktivitas dalam radius 5 km dari kawah dan 13 km di sektor tenggara.",
  },
  {
    id: "ibu",
    radiusKm: 4,
    radiusNote: "dari kawah (5 km pada perluasan sektoral)",
    name: "Gunung Ibu",
    region: "Maluku Utara",
    level: 3,
    status: "Siaga",
    updated: "1 jam lalu",
    position: [84, 31],
    lat: 1.488,
    lng: 127.63,
    plain:
      "Beberapa letusan terjadi dalam sehari dan abu terlihat dari pos pantau. Ikuti batas wilayah yang ditetapkan petugas.",
    raw:
      "Letusan tercatat beberapa kali dalam sehari, kolom abu teramati dari pos pengamatan. Status Siaga (Level III).",
    recommendation: "Hindari aktivitas di dalam radius 4 km dan perluasan sektoral 5 km.",
  },
  {
    id: "marapi",
    radiusKm: 3,
    radiusNote: "dari kawah",
    name: "Gunung Marapi",
    region: "Sumatera Barat",
    level: 2,
    status: "Waspada",
    updated: "2 jam lalu",
    position: [25, 44],
    lat: -0.381,
    lng: 100.473,
    plain:
      "Aktivitas berada di atas kondisi normal. Pendakian ke area puncak belum diperbolehkan.",
    raw:
      "Teramati asap kawah berwarna putih dengan intensitas tipis hingga sedang. Status Waspada (Level II).",
    recommendation: "Jangan memasuki atau berkegiatan dalam radius 3 km dari kawah.",
  },
  {
    id: "bromo",
    radiusKm: 1,
    radiusNote: "dari kawah aktif",
    name: "Gunung Bromo",
    region: "Jawa Timur",
    level: 2,
    status: "Waspada",
    updated: "3 jam lalu",
    position: [62, 62],
    lat: -7.9425,
    lng: 112.953,
    plain:
      "Asap putih cukup tebal keluar dari kawah. Pengunjung perlu tetap mengikuti batas aman di sekitar kawah.",
    raw:
      "Asap kawah putih tebal teramati dengan tinggi ±200 m dari dasar kawah. Status Waspada (Level II).",
    recommendation: "Jangan memasuki area dalam radius 1 km dari kawah aktif.",
  },
  {
    id: "agung",
    name: "Gunung Agung",
    region: "Bali",
    level: 1,
    status: "Normal",
    updated: "5 jam lalu",
    position: [72, 68],
    lat: -8.343,
    lng: 115.508,
    plain:
      "Aktivitas gunung berada pada tingkat dasar. Tetap kenali jalur evakuasi dan periksa informasi sebelum mendaki.",
    raw:
      "Asap kawah tidak teramati. Kegempaan berada pada tingkat rendah. Status Normal (Level I).",
    recommendation: "Ikuti aturan pendakian dan informasi dari petugas setempat.",
  },
];

const places: Place[] = [
  { name: "Yogyakarta", detail: "DI Yogyakarta", lat: -7.7956, lng: 110.3695 },
  { name: "Bandung", detail: "Jawa Barat", lat: -6.9175, lng: 107.6191 },
  { name: "Malang", detail: "Jawa Timur", lat: -7.9666, lng: 112.6326 },
  { name: "Bukittinggi", detail: "Sumatera Barat", lat: -0.3056, lng: 100.3692 },
  { name: "Denpasar", detail: "Bali", lat: -8.65, lng: 115.2167 },
  { name: "Ternate", detail: "Maluku Utara", lat: 0.7893, lng: 127.3842 },
];

const glossary: Record<string, string> = {
  "Kolom abu": "Gumpalan abu yang naik dari puncak saat letusan.",
  Amplitudo: "Besar getaran yang terekam alat seismometer.",
  "Gempa vulkanik": "Gempa yang bersumber dari aktivitas di dalam gunung api.",
  VAR: "Laporan Aktivitas Gunung Api dari pos pengamatan.",
};

const haversine = (a: Place, b: Volcano) => {
  const radius = 6371;
  const radians = (degree: number) => (degree * Math.PI) / 180;
  const dLat = radians(b.lat - a.lat);
  const dLng = radians(b.lng - a.lng);
  const value =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(radians(a.lat)) * Math.cos(radians(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * radius * Math.asin(Math.sqrt(value));
};

function Icon({
  name,
  size = 20,
  strokeWidth = 1.8,
}: {
  name: IconName;
  size?: number;
  strokeWidth?: number;
}) {
  const paths: Record<IconName, ReactNode> = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
      </>
    ),
    map: (
      <>
        <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z" />
        <path d="M9 3v15M15 6v15" />
      </>
    ),
    pulse: (
      <>
        <path d="M3 12h4l2.2-6 4.2 12 2.2-6H21" />
      </>
    ),
    book: (
      <>
        <path d="M4 5.5A3.5 3.5 0 0 1 7.5 2H11v17H7.5A3.5 3.5 0 0 0 4 22Z" />
        <path d="M20 5.5A3.5 3.5 0 0 0 16.5 2H13v17h3.5a3.5 3.5 0 0 1 3.5 3Z" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9Z" />
        <path d="M10 21h4" />
      </>
    ),
    arrow: (
      <>
        <path d="M5 12h14M14 7l5 5-5 5" />
      </>
    ),
    location: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    wind: (
      <>
        <path d="M3 8h11c3 0 3-4 0-4-1.5 0-2.3.8-2.5 1.5M3 12h15c3.5 0 3.5 5 0 5-1.4 0-2.2-.7-2.5-1.5M3 16h7" />
      </>
    ),
    chevron: <path d="m9 5 7 7-7 7" />,
    layers: (
      <>
        <path d="m12 3 9 5-9 5-9-5Z" />
        <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
      </>
    ),
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    shield: (
      <>
        <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
        <path d="m9 12 2 2 4-5" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={size}
      viewBox="0 0 24 24"
      width={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
    >
      {paths[name]}
    </svg>
  );
}

const fmtKm = (km: number) =>
  `${km.toLocaleString("id-ID", { maximumFractionDigits: km < 10 ? 1 : 0 })} km`;

function proximity(volcano: Volcano) {
  const km = volcano.km ?? 0;
  const tier = km <= 10 ? "Sangat dekat" : km <= 30 ? "Dekat" : km <= 100 ? "Cukup jauh" : "Jauh";
  const parts: string[] = [];
  let inside = false;

  if (volcano.radiusKm != null) {
    const note = volcano.radiusNote ? ` ${volcano.radiusNote}` : "";
    if (km <= volcano.radiusKm) {
      inside = true;
      parts.push(
        `Jarak lurusmu berada di dalam radius ${volcano.radiusKm} km${note} yang direkomendasikan untuk dijauhi. Pastikan kamu tidak berada di area tersebut dan ikuti arahan petugas setempat.`,
      );
    } else {
      parts.push(
        `Lokasimu di luar radius ${volcano.radiusKm} km${note} yang direkomendasikan untuk dijauhi. Tetap pantau informasi resmi, terutama jika level naik.`,
      );
    }
  } else if (volcano.level === 1) {
    parts.push("Status Normal: tidak ada pembatasan khusus selain mengikuti aturan kunjungan resmi.");
  }

  if (km <= 10) {
    parts.push("Kawasan lereng bisa terdampak lebih dulu bila aktivitas naik, jadi kenali jalur evakuasi.");
  } else if (km <= 30) {
    parts.push("Hujan abu dan aliran material di sungai yang berhulu di gunung ini dapat sampai ke wilayah sekitar.");
  } else if (km <= 100) {
    parts.push("Cukup jauh dari puncak, tetapi abu tipis dapat terbawa angin. Siapkan masker bila ada pengumuman.");
  } else {
    parts.push("Jauh dari gunung ini, dampak langsungnya kecil. Cukup pantau informasi resmi.");
  }

  return {
    tier,
    inside,
    text: parts.join(" "),
  };
}

function ProximityNote({ volcano }: { volcano: Volcano }) {
  const info = proximity(volcano);
  return (
    <div
      className={`rounded-2xl border p-4 ${
        info.inside
          ? "border-[#f1b5a9] bg-[#fde8e2] text-[#6e1a1a]"
          : "border-[#e6dcd0] bg-[#f6f0e8] text-[#4a3a37]"
      }`}
    >
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] opacity-70">
        Sesuai jarakmu · {info.tier}
      </p>
      <p className="font-display mt-1 text-[28px] leading-none">
        {fmtKm(volcano.km ?? 0)}{" "}
        <span className="font-sans text-xs font-medium opacity-70">dari puncak</span>
      </p>
      <p className="mt-2 text-[13px] leading-6">{info.text}</p>
      <p className="mt-2 text-[10px] leading-4 opacity-60">
        Jarak lurus ke puncak, bukan jarak tempuh dan bukan penentu keamanan.
      </p>
    </div>
  );
}

const parseAddress = (json: { address?: Record<string, string | undefined>; display_name?: string }): Address => {
  const a = json.address ?? {};
  return {
    road: a.road || a.pedestrian || a.footway || a.path || a.residential,
    village: a.village || a.hamlet || a.neighbourhood || a.quarter,
    district: a.suburb || a.city_district || a.district || a.subdistrict,
    city: a.city || a.town || a.municipality || a.county || a.regency,
    state: a.state,
    postcode: a.postcode,
    full: json.display_name,
  };
};

function LocationCard({
  place,
  onChange,
  onRetry,
}: {
  place: Place;
  onChange: () => void;
  onRetry: () => void;
}) {
  const [open, setOpen] = useState(false);
  const a = place.address;
  const precise = !!place.precise;
  const loading = precise && place.geo === "loading";
  const failed = precise && place.geo === "error";
  const title = precise ? (a?.road ?? a?.village ?? place.name) : place.name;
  const line = precise
    ? [a?.village, a?.district, a?.city].filter(Boolean).join(", ") || place.detail
    : place.detail;
  const rows: [string, string | undefined][] = [
    ["Jalan", a?.road],
    ["Kelurahan / desa", a?.village],
    ["Kecamatan", a?.district],
    ["Kota / kabupaten", a?.city],
    ["Provinsi", a?.state],
    ["Kode pos", a?.postcode],
    ["Koordinat", `${place.lat.toFixed(5)}, ${place.lng.toFixed(5)}`],
    ["Akurasi GPS", place.accuracy ? `± ${Math.round(place.accuracy)} m` : undefined],
  ];

  return (
    <div className="mx-5 mb-4 rounded-2xl border border-[#e6dcd0] bg-white p-4 sm:mx-7">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#fde8e2] text-[#8c1f1f]">
          <Icon name="location" size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#98878a]">
            {precise ? "Lokasimu saat ini" : "Lokasi perkiraan"}
          </p>
          {loading ? (
            <p className="mt-0.5 text-sm font-bold text-[#4a3a37]">Mencari alamat lengkap…</p>
          ) : failed ? (
            <>
              <p className="mt-0.5 text-sm font-bold text-[#4a3a37]">Alamat belum bisa dimuat</p>
              <p className="text-xs text-[#81706d]">Cek koneksi internet. Koordinat GPS tetap dipakai.</p>
              <button onClick={onRetry} className="mt-1 text-xs font-bold text-[#a32323] underline underline-offset-4">
                Coba lagi
              </button>
            </>
          ) : (
            <>
              <p className="mt-0.5 break-words text-sm font-bold text-[#2d211f]">{title}</p>
              <p className="break-words text-xs leading-5 text-[#81706d]">{line}</p>
            </>
          )}
        </div>
        <button onClick={onChange} className="shrink-0 text-[11px] font-bold text-[#a32323]">
          Ganti
        </button>
      </div>

      {precise ? (
        <>
          <button
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="mt-3 text-xs font-bold text-[#a32323] underline underline-offset-4"
          >
            {open ? "Sembunyikan detail" : "Lihat detail lengkap"}
          </button>
          {open && (
            <>
              <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-xs">
                {rows
                  .filter(([, value]) => value)
                  .map(([label, value]) => (
                    <div key={label} className="contents">
                      <dt className="text-[#98878a]">{label}</dt>
                      <dd className="break-words font-semibold text-[#3a2c2a]">{value}</dd>
                    </div>
                  ))}
              </dl>
              <p className="mt-3 text-[10px] leading-4 text-[#98878a]">
                Alamat dari OpenStreetMap, bisa kurang tepat di beberapa daerah. Lokasi hanya dipakai di perangkat ini.
              </p>
            </>
          )}
        </>
      ) : (
        <p className="mt-3 text-[11px] leading-4 text-[#98878a]">
          Ini titik pusat kota. Bagikan lokasimu untuk melihat alamat sampai nama jalan.
        </p>
      )}
    </div>
  );
}

function StatusPill({ level, label }: { level: number; label: string }) {
  const tone =
    level === 4
      ? "bg-[#d93f32] text-white"
      : level === 3
      ? "bg-[#ff6536] text-white"
      : level === 2
        ? "bg-[#f4bd58] text-[#332617]"
        : "bg-[#bad7ad] text-[#1c3b25]";
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] ${tone}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      Level {level} · {label}
    </span>
  );
}

const mascotSrc: Record<number, string> = {
  1: "/mascot/level-1.png",
  2: "/mascot/level-2.png",
  3: "/mascot/level-3.png",
  4: "/mascot/level-4.png",
};

function Mascot({ level, className = "" }: { level: number; className?: string }) {
  return (
    <img
      src={mascotSrc[level] ?? mascotSrc[1]}
      alt={`Maskot Magma Loka untuk status level ${level}`}
      draggable={false}
      className={`select-none object-contain drop-shadow-[0_6px_10px_rgba(60,10,10,.25)] ${className}`}
    />
  );
}

function MascotPose({
  pose,
  className = "",
}: {
  pose: "wave" | "sleep" | "confused" | "laugh" | "phone" | "crying";
  className?: string;
}) {
  return (
    <img
      src={`/mascot/${pose}.png`}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`select-none object-contain ${className}`}
    />
  );
}

function SectionTitle({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#806764]">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-[26px] leading-none text-[#231a19]">{title}</h2>
      </div>
      {action}
    </div>
  );
}

function HomeView({
  onNavigate,
  place,
  list,
  focus,
  onLocation,
  onSelect,
}: {
  onNavigate: (section: Section) => void;
  place: Place;
  list: Volcano[];
  focus: Volcano;
  onLocation: () => void;
  onSelect: (volcano: Volcano) => void;
}) {
  const featured = focus;
  const isNearest = featured.id === list[0].id;

  return (
    <div className="animate-in pb-12">
      <section className="hero-card relative min-h-[440px] sm:min-h-[470px] overflow-hidden rounded-b-[34px] text-white">
        <img
          src="/assets/merapi-dawn.png"
          alt="Pemandangan gunung api dari perbukitan saat fajar"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(48,8,8,.36)_0%,rgba(48,8,8,.08)_42%,rgba(58,8,8,.9)_100%)]" />
        <div className="relative flex min-h-[440px] flex-col justify-between p-5 pt-6 sm:min-h-[470px] sm:p-7">
          <div className="flex items-center justify-end">
            <div className="hidden items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-white/35 bg-black/15 backdrop-blur-md">
                <svg viewBox="0 0 32 32" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.7">
                  <path d="M3 25 12 9l4 7 3-5 10 14Z" />
                  <path d="M12 9c2 2 5 2 7 0M7 25h20" />
                </svg>
              </span>
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-white/65">Pantau</p>
                <p className="font-display text-xl leading-none">Magma Loka</p>
              </div>
            </div>
            <button
              aria-label="Buka notifikasi"
              className="relative grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-black/15 backdrop-blur-md transition hover:bg-black/30"
            >
              <Icon name="bell" size={19} />
              <span className="absolute right-2.5 top-2 h-2 w-2 rounded-full bg-[#ff6b3d] ring-2 ring-[#6e1a1a]" />
            </button>
          </div>

          <Mascot
            level={featured.level}
            className="absolute right-4 top-[76px] h-32 sm:right-8 sm:h-44"
          />
          <div>
            <StatusPill level={featured.level} label={featured.status} />
            <h1 className="font-display mt-4 max-w-[520px] text-[42px] leading-[0.96] tracking-[-0.02em] sm:text-5xl">
              {isNearest
                ? `${featured.name.replace("Gunung ", "")} paling dekat dari lokasimu.`
                : `${featured.name.replace("Gunung ", "")} berjarak ${fmtKm(featured.km ?? 0)} dari lokasimu.`}
            </h1>
            <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/25 pt-4">
              <div>
                <p className="text-xs font-semibold">
                  {Math.round(featured.km ?? 0)} km dari {place.name}
                </p>
                <p className="mt-1 text-[11px] text-white/65">
                  Diperbarui {featured.updated}
                </p>
              </div>
              <button
                onClick={() => onSelect(featured)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#f3eee8] text-[#271e1d] transition hover:translate-x-0.5"
                aria-label={`Lihat detail ${featured.name}`}
              >
                <Icon name="arrow" size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="px-5 pt-7 sm:px-7">
        <button
          onClick={onLocation}
          className="mb-7 flex w-full items-center gap-3 rounded-2xl border border-[#e2ddd7] bg-white px-4 py-3 text-left transition hover:border-[#ae9995]"
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-[#eae4dd] text-[#a32323]">
            <Icon name="location" size={17} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-[#968683]">
              Lokasimu
            </span>
            <span className="block truncate text-sm font-bold text-[#372928]">
              {place.name}, {place.detail}
            </span>
          </span>
          <span className="text-[10px] font-bold text-[#a32323]">Ganti</span>
        </button>

        <div className="mb-7">
          <ProximityNote volcano={featured} />
          <p className="mt-3 text-sm leading-6 text-[#6e5957]">{featured.plain}</p>
        </div>

        <section>
          <SectionTitle
            eyebrow="Ringkasan hari ini"
            title="Status Nusantara"
            action={
              <button
                onClick={() => onNavigate("map")}
                className="text-xs font-bold text-[#a32323] underline decoration-[#b9a6a2] underline-offset-4"
              >
                Lihat peta
              </button>
            }
          />
          <div className="grid grid-cols-3 gap-2.5">
            {[
              { count: "3", label: "Siaga", dot: "bg-[#f06037]" },
              { count: "18", label: "Waspada", dot: "bg-[#ddb04f]" },
              { count: "46", label: "Normal", dot: "bg-[#7ba06e]" },
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-[#e2ddd7] bg-white p-3.5">
                <div className={`mb-4 h-2 w-2 rounded-full ${item.dot}`} />
                <p className="font-display text-[30px] leading-none text-[#2a1f1e]">{item.count}</p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#867673]">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <SectionTitle eyebrow="Perlu perhatian" title="Gunung terpantau" />
          <div className="space-y-2.5">
            {list.slice(0, 3).map((volcano, index) => (
              <button
                key={volcano.name}
                onClick={() => onSelect(volcano)}
                className="group flex w-full items-center gap-3 rounded-2xl border border-[#e2ddd7] bg-white p-3 text-left transition hover:border-[#b8a6a3] hover:shadow-sm"
              >
                <div
                  className={`relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-xl ${
                    index === 0 ? "bg-[#d1beba]" : index === 1 ? "bg-[#ded0c0]" : "bg-[#d7d0c8]"
                  }`}
                >
                  <svg viewBox="0 0 56 56" className="h-full w-full">
                    <path d="M3 45 20 16l8 12 5-8 20 25Z" fill="#a53a32" />
                    <path d="m20 16 4 8 4 4" fill="none" stroke="#f4efe9" strokeWidth="2" />
                    <path d="M0 45h56v11H0z" fill="#7a1a1a" opacity=".8" />
                  </svg>
                  <span
                    className={`absolute right-2 top-2 h-2 w-2 rounded-full ${
                      volcano.level === 3 ? "bg-[#ff6536]" : "bg-[#e2b552]"
                    } ring-2 ring-white/70`}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center gap-2">
                    <p className="truncate text-sm font-bold text-[#2e2220]">{volcano.name}</p>
                    <span className="rounded bg-[#f0ebe6] px-1.5 py-0.5 text-[9px] font-bold uppercase text-[#796361]">
                      L{volcano.level}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-[#857673]">{volcano.region}</p>
                  <p className="mt-1.5 flex items-center gap-1 text-[10px] text-[#9f918f]">
                    <Icon name="location" size={11} /> {Math.round(volcano.km ?? 0)} km dari lokasimu
                  </p>
                </div>
                <span className="text-[#9d8f8c] transition group-hover:translate-x-0.5 group-hover:text-[#7a1a1a]">
                  <Icon name="chevron" size={17} />
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-8 rounded-[24px] bg-[#8c1f1f] p-5 text-white">
          <div className="flex items-start gap-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#e3d9cd] text-[#9b2222]">
              <Icon name="shield" size={21} />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/55">Pesan keselamatan</p>
              <h3 className="font-display mt-2 text-2xl leading-tight">Kenali radius aman sebelum berangkat.</h3>
              <button
                onClick={() => onNavigate("guide")}
                className="mt-4 flex items-center gap-2 text-xs font-bold text-[#ffe3dc]"
              >
                Baca panduan <Icon name="arrow" size={14} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function MapView({
  list,
  place,
  onLearn,
  onLocation,
  onRetry,
}: {
  list: Volcano[];
  place: Place;
  onLearn: (volcano: Volcano) => void;
  onLocation: () => void;
  onRetry: () => void;
}) {
  const [filter, setFilter] = useState<"semua" | "siaga" | "waspada">("semua");
  const [selectedId, setSelectedId] = useState(list[0].id);
  const [expanded, setExpanded] = useState(false);
  const mapRef = useRef<LeafletMapInstance | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const visible = list.filter(
    (volcano) =>
      filter === "semua" ||
      (filter === "siaga" && volcano.level === 3) ||
      (filter === "waspada" && volcano.level === 2),
  );
  const selected = visible.find((volcano) => volcano.id === selectedId) ?? visible[0];

  useEffect(() => {
    if (!expanded) return;
    const t = window.setTimeout(
      () => panelRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" }),
      320,
    );
    return () => window.clearTimeout(t);
  }, [expanded, selected?.id]);

  const mapButton =
    "grid h-10 w-10 place-items-center rounded-full bg-white/95 text-[#8c1f1f] shadow-md transition hover:bg-white active:scale-95";

  return (
    <div className="animate-in pb-12">
      <header className="px-5 pb-4 pt-7 sm:px-7">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#877673]">Jelajah sekitar</p>
        <h1 className="font-display mt-1 text-[38px] leading-none text-[#251b1a]">Peta Vulkanik</h1>
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {(["semua", "siaga", "waspada"] as const).map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`shrink-0 rounded-full px-4 py-2 text-[11px] font-bold capitalize transition ${
                filter === item
                  ? "bg-[#8c1f1f] text-white"
                  : "border border-[#ddd7d1] bg-white text-[#705a57]"
              }`}
            >
              {item === "semua" ? "Semua status" : item}
            </button>
          ))}
        </div>
      </header>

      <LocationCard place={place} onChange={onLocation} onRetry={onRetry} />

      <section className="relative mx-3 h-[380px] overflow-hidden rounded-[28px] border border-[#e6dcd0] bg-[#e9e4de] sm:mx-5 md:h-[calc(100dvh-470px)] md:min-h-[380px]">
        <LeafletMap
          volcanoes={visible}
          user={{ lat: place.lat, lng: place.lng, accuracy: place.accuracy }}
          selectedId={selected?.id}
          onPick={setSelectedId}
          onReady={(map) => {
            mapRef.current = map;
          }}
        />
        <div className="absolute left-3 top-3 z-[1000] flex max-w-[60%] items-center gap-2 rounded-full bg-white/95 px-3 py-2 text-[10px] font-bold text-[#5e4845] shadow-md">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#2f6fed]" />
          <span className="truncate">{place.name}</span>
        </div>
        <div className="absolute right-3 top-3 z-[1000] flex flex-col gap-2">
          <button aria-label="Perbesar peta" onClick={() => mapRef.current?.zoomIn()} className={mapButton}>
            <span className="text-xl leading-none">+</span>
          </button>
          <button aria-label="Perkecil peta" onClick={() => mapRef.current?.zoomOut()} className={mapButton}>
            <span className="text-xl leading-none">−</span>
          </button>
          <button
            aria-label="Pusatkan ke lokasiku dan gunung terpilih"
            onClick={() => {
              const map = mapRef.current;
              if (!map) return;
              const points: [number, number][] = [[place.lat, place.lng]];
              if (selected) points.push([selected.lat, selected.lng]);
              if (points.length > 1) map.fitBounds(points, { paddingTopLeft: [70, 120], paddingBottomRight: [70, 70], maxZoom: 11 });
              else map.setView(points[0], 10);
            }}
            className={mapButton}
          >
            <Icon name="location" size={18} />
          </button>
        </div>
      </section>

      {selected ? (
        <div
          ref={panelRef}
          className="mx-3 mt-3 overflow-hidden rounded-[22px] border border-[#e6dcd0] bg-[#fbf7f1] shadow-sm sm:mx-5"
        >
          <button
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="flex w-full items-center gap-3 p-4 text-left"
          >
            <Mascot level={selected.level} className="-my-1 h-20 shrink-0" />
            <span className="min-w-0 flex-1">
              <StatusPill level={selected.level} label={selected.status} />
              <span className="font-display mt-2 block text-[25px] leading-none text-[#2d211f]">
                {selected.name}
              </span>
              <span className="mt-1 block text-[11px] text-[#81706d]">
                {selected.region} · {fmtKm(selected.km ?? 0)} dari lokasimu
              </span>
              <span className="mt-1 block text-[10px] font-bold text-[#a32323]">
                {expanded ? "Ketuk untuk menutup" : "Ketuk untuk penjelasan"}
              </span>
            </span>
            <span
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#8c1f1f] text-white transition-transform duration-300 ${
                expanded ? "rotate-90" : ""
              }`}
            >
              <Icon name="chevron" size={16} />
            </span>
          </button>

          <div
            className={`grid transition-[grid-template-rows] duration-300 ${
              expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
            }`}
          >
            <div className="overflow-hidden" inert={!expanded}>
              <div className="space-y-4 border-t border-[#ece3d9] p-4">
                <ProximityNote volcano={selected} />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#98878a]">
                    Kondisi saat ini
                  </p>
                  <p className="mt-1 text-sm leading-6 text-[#5a4744]">{selected.plain}</p>
                </div>
                <div className="rounded-2xl border-l-4 border-[#ee663d] bg-white p-4 shadow-sm">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9c4b33]">
                    Rekomendasi resmi
                  </p>
                  <p className="mt-2 text-sm font-semibold leading-6 text-[#332625]">
                    {selected.recommendation}
                  </p>
                </div>
                <p className="text-[10px] text-[#98878a]">
                  Diperbarui {selected.updated} · Data masih berupa contoh.
                </p>
                <button
                  onClick={() => onLearn(selected)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#8c1f1f] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#a32525]"
                >
                  Pelajari lengkapnya <Icon name="arrow" size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mx-3 mt-3 flex items-center gap-3 rounded-[22px] border border-[#e6dcd0] bg-[#fbf7f1] p-4 sm:mx-5">
          <MascotPose pose="sleep" className="h-16" />
          <p className="text-xs leading-5 text-[#81706d]">
            Tidak ada gunung dengan status ini di data. Pilih filter lain.
          </p>
        </div>
      )}
      <p className="mx-6 mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-[#8e7e7b]">
        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#c9433b]" />
        Titik biru adalah lokasimu. Ikuti arahan resmi PVMBG dan petugas setempat.
      </p>
    </div>
  );
}

function ActivityView() {
  return (
    <div className="animate-in px-5 pb-12 pt-8 sm:px-7">
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#877673]">Laporan terkini</p>
      <h1 className="font-display mt-1 text-[38px] leading-none text-[#251b1a]">Aktivitas</h1>
      <div className="relative mt-6 rounded-[26px] bg-[#8c1f1f] p-5 text-white">
        <Mascot level={3} className="absolute right-4 top-4 h-20" />
        <StatusPill level={3} label="Siaga" />
        <h2 className="font-display mt-5 text-[32px] leading-none">Gunung Merapi</h2>
        <p className="mt-2 text-xs text-white/60">Pengamatan pukul 06.00–12.00 WIB</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <div className="rounded-2xl bg-white/8 p-4">
            <Icon name="pulse" size={18} />
            <p className="font-display mt-5 text-3xl">38×</p>
            <p className="mt-1 text-[10px] text-white/55">Gempa guguran</p>
          </div>
          <div className="rounded-2xl bg-white/8 p-4">
            <Icon name="wind" size={18} />
            <p className="font-display mt-5 text-3xl">1.200 m</p>
            <p className="mt-1 text-[10px] text-white/55">Tinggi asap</p>
          </div>
        </div>
      </div>
      <section className="mt-8">
        <SectionTitle eyebrow="Bahasa sederhana" title="Apa artinya?" />
        <p className="text-sm leading-6 text-[#6e5957]">
          Aktivitas Merapi masih tinggi. Awan panas dan guguran lava dapat terjadi sewaktu-waktu,
          terutama ke arah barat daya. Warga diminta tetap berada di luar radius bahaya.
        </p>
        <div className="mt-5 rounded-2xl border-l-4 border-[#ee663d] bg-white p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9c4b33]">Rekomendasi</p>
          <p className="mt-2 text-sm font-semibold leading-6 text-[#332625]">
            Jangan beraktivitas dalam radius 7 km dari puncak di sektor barat daya.
          </p>
        </div>
      </section>
      <section className="mt-8">
        <SectionTitle eyebrow="Pembaruan" title="Linimasa" />
        <div className="ml-2 border-l border-[#d3cdc7] pl-5">
          {[
            ["12.10", "Status tetap Siaga", "Tidak ada perubahan radius rekomendasi."],
            ["09.40", "Awan panas teramati", "Meluncur 1.100 m ke arah Kali Bebeng."],
            ["06.00", "Pengamatan dimulai", "Cuaca cerah, angin bertiup ke barat."],
          ].map(([time, title, body]) => (
            <div className="relative mb-6 last:mb-0" key={time}>
              <span className="absolute -left-[25px] top-1.5 h-2 w-2 rounded-full bg-[#b3261e] ring-4 ring-[#f2eee9]" />
              <p className="text-[10px] font-bold text-[#968683]">{time} WIB</p>
              <p className="mt-1 text-sm font-bold text-[#332625]">{title}</p>
              <p className="mt-1 text-xs leading-5 text-[#7e6e6b]">{body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function GuideView() {
  return (
    <div className="animate-in relative px-5 pb-12 pt-8 sm:px-7">
      <MascotPose pose="wave" className="absolute right-5 top-6 h-24 sm:right-7 sm:h-28" />
      <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#877673]">Tetap siap</p>
      <h1 className="font-display mt-1 text-[38px] leading-none text-[#251b1a]">Panduan Aman</h1>
      <p className="mt-4 max-w-md text-sm leading-6 text-[#78615f]">
        Langkah singkat yang mudah diingat sebelum dan saat aktivitas vulkanik meningkat.
      </p>
      <div className="mt-7 space-y-3">
        {[
          ["01", "Kenali zona bahaya", "Periksa radius aman dan arah aliran sebelum bepergian."],
          ["02", "Siapkan tas siaga", "Simpan masker, air, obat, senter, dan dokumen penting."],
          ["03", "Ikuti sumber resmi", "Hindari kabar yang tidak mencantumkan sumber dan waktu."],
          ["04", "Saat abu turun", "Gunakan masker dan kacamata, lalu berlindung di dalam ruang."],
        ].map(([number, title, body]) => (
          <article key={number} className="flex gap-4 rounded-2xl border border-[#e2ddd7] bg-white p-4">
            <span className="font-display text-2xl text-[#a28782]">{number}</span>
            <div>
              <h2 className="text-sm font-bold text-[#342625]">{title}</h2>
              <p className="mt-1.5 text-xs leading-5 text-[#82726f]">{body}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="mt-7 flex items-center gap-4 rounded-[22px] bg-[#e7e0d8] p-5">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-[#a32323]">
          <Icon name="shield" />
        </span>
        <div>
          <p className="text-xs font-bold text-[#372725]">Nomor darurat nasional</p>
          <p className="font-display mt-1 text-3xl text-[#352523]">112</p>
        </div>
      </div>
    </div>
  );
}

function LocationSheet({
  current,
  onPick,
  onClose,
}: {
  current: Place;
  onPick: (place: Place) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");
  const shown = places.filter((place) =>
    `${place.name} ${place.detail}`.toLowerCase().includes(query.toLowerCase()),
  );

  const useCurrentLocation = () => {
    setError("");
    if (!navigator.geolocation) {
      setError("Perangkat ini tidak mendukung lokasi. Pilih kota terdekat di bawah.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocating(false);
        onPick({
          name: "Lokasi saat ini",
          detail: "Mencari alamat…",
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          precise: true,
          geo: "loading",
        });
      },
      (failure) => {
        setLocating(false);
        setError(
          failure.code === 1
            ? "Izin lokasi belum diberikan. Aktifkan izin lokasi di pengaturan, atau pilih kota di bawah."
            : failure.code === 3
              ? "Lokasi terlalu lama didapat. Coba lagi di tempat terbuka, atau pilih kota di bawah."
              : "Lokasi tidak tersedia saat ini. Pilih kota terdekat di bawah.",
        );
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 },
    );
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-[#2a0f0f]/55 p-0 backdrop-blur-sm sm:items-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label="Pilih lokasi"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section className="animate-in w-full max-w-md rounded-t-[30px] bg-[#f5f1ec] p-5 pb-[max(24px,env(safe-area-inset-bottom))] shadow-2xl sm:rounded-[30px] sm:p-6">
        <div className="mx-auto mb-5 h-1 w-10 rounded-full bg-[#cfc4c2] sm:hidden" />
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#877673]">
              Gunung terdekat
            </p>
            <h2 className="font-display mt-1 text-3xl text-[#2a1f1e]">Atur lokasimu</h2>
          </div>
          <button
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-[#dcd7d1] bg-white text-lg text-[#675250]"
            aria-label="Tutup"
          >
            ×
          </button>
        </div>
        <p className="mt-3 text-xs leading-5 text-[#81716e]">
          Lokasi hanya dipakai untuk menghitung jarak dan tidak disimpan.
        </p>
        <button
          onClick={useCurrentLocation}
          disabled={locating}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-[#9b2222] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#ad2a2a] disabled:opacity-60"
        >
          <Icon name="location" size={17} />
          {locating ? "Mencari lokasimu…" : "Gunakan lokasi saya"}
        </button>
        {error && <p className="mt-2 text-xs leading-5 text-[#b24c35]">{error}</p>}
        <div className="my-5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#a39592] before:h-px before:flex-1 before:bg-[#ded9d4] after:h-px after:flex-1 after:bg-[#ded9d4]">
          atau cari kota
        </div>
        <label className="flex items-center gap-2 rounded-2xl border border-[#ded8d2] bg-white px-4 text-[#887875]">
          <Icon name="search" size={17} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ketik nama kota"
            className="h-12 min-w-0 flex-1 bg-transparent text-sm text-[#342726] outline-none placeholder:text-[#ab9f9c]"
            autoFocus
          />
        </label>
        <div className="mt-3 max-h-64 space-y-1 overflow-y-auto">
          {shown.map((place) => (
            <button
              key={place.name}
              onClick={() => onPick(place)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left transition hover:bg-[#eae4de] ${
                current.name === place.name ? "bg-[#eae4de]" : ""
              }`}
            >
              <span>
                <span className="block text-sm font-bold text-[#382a29]">{place.name}</span>
                <span className="mt-0.5 block text-[10px] text-[#91817e]">{place.detail}</span>
              </span>
              {current.name === place.name && (
                <span className="text-[#b3261e]">
                  <Icon name="shield" size={16} />
                </span>
              )}
            </button>
          ))}
          {!shown.length && (
            <div className="flex flex-col items-center gap-2 py-4 text-center">
              <MascotPose pose="confused" className="h-20" />
              <p className="text-xs text-[#91817e]">
                Kota belum ada di daftar. Coba gunakan lokasi perangkat.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function DetailView({ volcano, onBack }: { volcano: Volcano; onBack: () => void }) {
  const [mode, setMode] = useState<"plain" | "raw">("plain");
  const [term, setTerm] = useState<string | null>(null);

  return (
    <div className="animate-in pb-12">
      <section className="relative min-h-[440px] overflow-hidden rounded-b-[34px] bg-[#5e1212] text-white sm:min-h-[470px]">
        <img
          src="/assets/merapi-dawn.png"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(48,8,8,.35),rgba(56,8,8,.94))]" />
        <div className="relative flex min-h-[440px] flex-col justify-between p-5 pt-6 sm:min-h-[470px] sm:p-7">
          <Mascot level={volcano.level} className="absolute right-4 top-[76px] h-32 sm:right-8 sm:h-44" />
          <button
            onClick={onBack}
            className="flex w-fit items-center gap-2 rounded-full border border-white/30 bg-black/15 px-4 py-2 text-xs font-bold backdrop-blur"
          >
            <span className="rotate-180">
              <Icon name="arrow" size={15} />
            </span>
            Kembali
          </button>
          <div>
            <StatusPill level={volcano.level} label={volcano.status} />
            <h1 className="font-display mt-4 text-[44px] leading-none">{volcano.name}</h1>
            <p className="mt-3 flex items-center gap-2 text-xs text-white/65">
              <Icon name="location" size={14} />
              {volcano.region} · {Math.round(volcano.km ?? 0)} km dari lokasimu
            </p>
          </div>
        </div>
      </section>

      <div className="px-5 pt-7 sm:px-7">
        <div className="grid grid-cols-2 rounded-xl bg-[#e5e0db] p-1">
          {[
            ["plain", "Bahasa sehari-hari"],
            ["raw", "Teks laporan asli"],
          ].map(([key, label]) => (
            <button
              key={key}
              onClick={() => setMode(key as "plain" | "raw")}
              className={`rounded-lg px-2 py-3 text-[11px] font-bold transition ${
                mode === key ? "bg-white text-[#362725] shadow-sm" : "text-[#847471]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-6 text-[15px] leading-7 text-[#5f4b49]">
          {mode === "plain" ? volcano.plain : volcano.raw}
        </p>

        <div className="mt-7">
          <ProximityNote volcano={volcano} />
        </div>

        <div className="mt-7 rounded-2xl border-l-4 border-[#ee663d] bg-white p-4 shadow-sm">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9c4b33]">
            Rekomendasi resmi
          </p>
          <p className="mt-2 text-sm font-semibold leading-6 text-[#332625]">
            {volcano.recommendation}
          </p>
        </div>

        <section className="mt-8">
          <SectionTitle eyebrow="Biar mudah dipahami" title="Istilah laporan" />
          <div className="flex flex-wrap gap-2">
            {Object.keys(glossary).map((item) => (
              <button
                key={item}
                onClick={() => setTerm(term === item ? null : item)}
                className={`rounded-full border px-3 py-2 text-[10px] font-bold transition ${
                  term === item
                    ? "border-[#a82a24] bg-[#a82a24] text-white"
                    : "border-[#d4cfc9] bg-white text-[#78605d]"
                }`}
              >
                {item}
              </button>
            ))}
          </div>
          {term && (
            <p className="mt-3 rounded-xl bg-[#eae4de] p-4 text-xs leading-5 text-[#6a5452]">
              <b>{term}:</b> {glossary[term]}
            </p>
          )}
        </section>
        <p className="mt-8 text-[10px] leading-5 text-[#91817e]">
          Diperbarui {volcano.updated} · Sumber: MAGMA Indonesia, PVMBG. Data pada prototipe ini
          masih berupa contoh.
        </p>
      </div>
    </div>
  );
}

const navItems: { key: Section; label: string; icon: IconName }[] = [
  { key: "map", label: "Peta", icon: "map" },
  { key: "home", label: "Ringkasan", icon: "home" },
  { key: "activity", label: "Aktivitas", icon: "pulse" },
  { key: "guide", label: "Panduan", icon: "book" },
];

function Sidebar({
  section,
  place,
  open,
  onNavigate,
  onLocation,
  onClose,
}: {
  section: Section;
  place: Place;
  open: boolean;
  onNavigate: (section: Section) => void;
  onLocation: () => void;
  onClose: () => void;
}) {
  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-[55] bg-[#2a0f0f]/55 backdrop-blur-sm md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside
        aria-label="Menu utama"
        className={`fixed inset-y-0 left-0 z-[60] flex w-72 flex-col bg-[#8c1f1f] text-white shadow-2xl transition-[transform,visibility] duration-300 md:visible md:w-64 md:translate-x-0 md:shadow-none ${
          open ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 pb-4 pt-[max(24px,calc(env(safe-area-inset-top)+12px))]">
          <button onClick={() => onNavigate("map")} className="flex items-center gap-3 text-left">
            <span className="grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-[#f7f2ec] p-1">
              <MascotPose pose="wave" className="h-full w-full" />
            </span>
            <span>
              <span className="block text-[9px] font-bold uppercase tracking-[0.25em] text-white/65">
                Pantau
              </span>
              <span className="font-display block text-xl leading-none">Magma Loka</span>
            </span>
          </button>
          <button
            onClick={onClose}
            aria-label="Tutup menu"
            className="grid h-9 w-9 place-items-center rounded-full bg-white/10 md:hidden"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <nav className="mt-2 flex-1 space-y-1 px-3">
          {navItems.map((item) => {
            const active = section === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onNavigate(item.key)}
                aria-current={active ? "page" : undefined}
                className={`relative flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-bold transition ${
                  active ? "bg-[#f7f2ec] text-[#8c1f1f]" : "text-white/75 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon name={item.icon} size={19} strokeWidth={active ? 2.2 : 1.8} />
                {item.label}
                {item.key === "map" && (
                  <span
                    className={`ml-auto rounded-full px-2 py-0.5 text-[9px] uppercase tracking-wider ${
                      active ? "bg-[#8c1f1f]/10" : "bg-white/15"
                    }`}
                  >
                    Utama
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 pb-[max(16px,env(safe-area-inset-bottom))]">
          <button
            onClick={onLocation}
            className="flex w-full items-center gap-3 rounded-2xl bg-black/15 px-4 py-3 text-left transition hover:bg-black/25"
          >
            <Icon name="location" size={18} />
            <span className="min-w-0 flex-1">
              <span className="block text-[9px] font-bold uppercase tracking-[0.16em] text-white/60">
                Lokasimu
              </span>
              <span className="block truncate text-sm font-bold">{place.name}</span>
            </span>
            <span className="text-[10px] font-bold text-white/70">Ganti</span>
          </button>
          <p className="mt-3 px-1 text-[10px] leading-4 text-white/50">
            Sumber: MAGMA Indonesia, PVMBG. Data masih berupa contoh.
          </p>
        </div>
      </aside>
    </>
  );
}

export default function App() {
  const [section, setSection] = useState<Section>("map");
  const [place, setPlace] = useState<Place>(places[0]);
  const [locationOpen, setLocationOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [selected, setSelected] = useState<Volcano | null>(null);
  const [focusId, setFocusId] = useState<string | null>(null);
  const [simLevel, setSimLevel] = useState<1 | 2 | 3 | 4 | null>(null);
  const [simOpen, setSimOpen] = useState(false);
  const [alert4Open, setAlert4Open] = useState(false);
  const [notifNote, setNotifNote] = useState("");

  const simStatus: Record<1 | 2 | 3 | 4, string> = {
    1: "Normal",
    2: "Waspada",
    3: "Siaga",
    4: "Awas",
  };

  const baseList = volcanoes
    .map((volcano) => ({ ...volcano, km: haversine(place, volcano) }))
    .sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
  const list =
    simLevel === null
      ? baseList
      : baseList.map((volcano, index) =>
          index === 0 ? { ...volcano, level: simLevel, status: simStatus[simLevel] } : volcano,
        );

  useEffect(() => {
    if (!place.precise || place.geo !== "loading") return;
    const ctrl = new AbortController();
    const { lat, lng } = place;
    const same = (p: Place) => p.lat === lat && p.lng === lng;
    fetch(
      `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&accept-language=id&lat=${lat}&lon=${lng}`,
      { signal: ctrl.signal },
    )
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then((json) => {
        const address = parseAddress(json);
        setPlace((p) =>
          same(p)
            ? {
                ...p,
                address,
                geo: "done",
                name: address.road ?? address.village ?? "Lokasi saat ini",
                detail:
                  [address.village, address.district, address.city].filter(Boolean).join(", ") ||
                  address.full?.split(",").slice(0, 3).join(",") ||
                  "Lokasi perangkat",
              }
            : p,
        );
      })
      .catch((error: Error) => {
        if (error.name === "AbortError") return;
        setPlace((p) => (same(p) ? { ...p, geo: "error", detail: "Alamat belum bisa dimuat" } : p));
      });
    return () => ctrl.abort();
  }, [place.lat, place.lng, place.geo, place.precise]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const navigate = (next: Section) => {
    setSelected(null);
    setFocusId(null);
    setSection(next);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectVolcano = (volcano: Volcano) => {
    setSelected(volcano);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const pickPlace = (next: Place) => {
    setPlace(next);
    setLocationOpen(false);
  };

  const learnMore = (volcano: Volcano) => {
    navigate("home");
    setFocusId(volcano.id);
  };

  const retryAddress = () => setPlace((p) => ({ ...p, geo: "loading" }));

  const openLocation = () => {
    setMenuOpen(false);
    setLocationOpen(true);
  };

  const notifyLevel4 = () => {
    const volcanoName = list[0]?.name ?? "Gunung api terdekat";

    navigator.vibrate?.([300, 120, 300, 120, 600]);

    try {
      const ctx = new AudioContext();
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.value = 880;
      gain.gain.value = 0.06;
      oscillator.connect(gain);
      gain.connect(ctx.destination);
      oscillator.start();
      oscillator.stop(ctx.currentTime + 0.7);
    } catch {
      // Audio tidak tersedia; notifikasi visual tetap tampil.
    }

    if ("Notification" in window && window.isSecureContext) {
      if (Notification.permission === "granted") {
        new Notification("PERINGATAN Level IV (Awas)", {
          body: `Simulasi Level IV untuk ${volcanoName}. Ini uji tampilan, bukan data resmi.`,
          icon: "/mascot/level-4.png",
          tag: "magma-level4",
        });
        setNotifNote("Notifikasi browser dikirim.");
      } else if (Notification.permission === "default") {
        void Notification.requestPermission().then((permission) => {
          setNotifNote(
            permission === "granted"
              ? "Izin notifikasi diberikan; peringatan tampil di layar."
              : "Izin notifikasi ditolak; peringatan tampil di layar.",
          );
        });
      } else {
        setNotifNote("Izin notifikasi diblokir browser; peringatan tampil di layar.");
      }
    } else {
      setNotifNote("Notifikasi browser butuh HTTPS/localhost. Di koneksi ini peringatan tampil di layar + getar.");
    }
  };

  const applySimulation = (level: 1 | 2 | 3 | 4) => {
    setSimLevel(level);
    setSelected(null);
    setFocusId(list[0]?.id ?? null);
    setSection("home");
    setMenuOpen(false);
    setLocationOpen(false);
    if (level === 4) {
      setAlert4Open(true);
      notifyLevel4();
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <main className="min-h-[100dvh] bg-[#f2eee9] text-[#2d211f]">
      {simLevel !== null && (
        <div
          role="status"
          className={`sticky top-0 z-[65] px-4 py-2 text-center text-xs font-bold text-white shadow-md ${
            simLevel === 4 ? "animate-pulse bg-[#d93f32]" : "bg-[#8c1f1f]"
          }`}
        >
          SIMULASI — {list[0]?.name} diubah ke Level {simLevel} ({simStatus[simLevel]}). Bukan data resmi.
        </div>
      )}

      <Sidebar
        section={section}
        place={place}
        open={menuOpen}
        onNavigate={navigate}
        onLocation={openLocation}
        onClose={() => setMenuOpen(false)}
      />

      <div className="min-w-0 md:pl-64">
        <header className="sticky top-0 z-40 flex h-[calc(3.5rem+env(safe-area-inset-top))] items-center justify-between bg-[#8c1f1f] px-4 pt-[env(safe-area-inset-top)] text-white md:hidden">
          <button
            onClick={() => setMenuOpen(true)}
            aria-label="Buka menu"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/10"
          >
            <Icon name="menu" size={20} />
          </button>
          <p className="font-display text-xl leading-none">Magma Loka</p>
          <button
            onClick={openLocation}
            aria-label="Ganti lokasi"
            className="grid h-10 w-10 place-items-center rounded-full bg-white/10"
          >
            <Icon name="location" size={19} />
          </button>
        </header>

        <div className="mx-auto w-full max-w-[900px] overflow-x-hidden">
          {selected ? (
            <DetailView volcano={selected} onBack={() => setSelected(null)} />
          ) : (
            <>
              {section === "home" && (
                <HomeView
                  onNavigate={navigate}
                  place={place}
                  list={list}
                  focus={list.find((v) => v.id === focusId) ?? list[0]}
                  onLocation={openLocation}
                  onSelect={selectVolcano}
                />
              )}
              {section === "map" && (
                <MapView
                  key={`${place.lat}-${place.lng}`}
                  list={list}
                  place={place}
                  onLearn={learnMore}
                  onLocation={openLocation}
                  onRetry={retryAddress}
                />
              )}
              {section === "activity" && <ActivityView />}
              {section === "guide" && <GuideView />}
            </>
          )}
        </div>
      </div>

      {locationOpen && (
        <LocationSheet
          current={place}
          onPick={pickPlace}
          onClose={() => setLocationOpen(false)}
        />
      )}

      <div className="fixed bottom-4 right-4 z-[80] flex flex-col items-end gap-2">
        {simOpen && (
          <div className="w-44 rounded-2xl border border-[#e6dcd0] bg-white/95 p-2 shadow-xl">
            <p className="px-1 text-center text-[9px] font-bold uppercase tracking-[0.14em] text-[#8c1f1f]">
              Uji status · simulasi
            </p>
            <div className="mt-1.5 flex flex-col gap-1.5">
              {([3, 4] as const).map((level) => (
                <button
                  key={level}
                  onClick={() => applySimulation(level)}
                  className={`rounded-xl px-2 py-2 text-[11px] font-bold transition ${
                    simLevel === level
                      ? "bg-[#8c1f1f] text-white"
                      : "bg-[#f6f0e8] text-[#8c1f1f] hover:bg-[#eae1d8]"
                  }`}
                >
                  Level {level} · {simStatus[level]}
                </button>
              ))}
              {simLevel !== null && (
                <button
                  onClick={() => setSimLevel(null)}
                  className="rounded-xl border border-[#ded8d2] px-2 py-2 text-[11px] font-bold text-[#705a57]"
                >
                  Kembali ke data
                </button>
              )}
            </div>
            {notifNote && <p className="mt-1.5 px-1 text-[9px] leading-3 text-[#98878a]">{notifNote}</p>}
            <p className="mt-1 px-1 text-center text-[9px] leading-3 text-[#98878a]">
              Hanya uji tampilan &amp; notifikasi.
            </p>
          </div>
        )}
        <button
          onClick={() => setSimOpen((value) => !value)}
          aria-expanded={simOpen}
          aria-label="Buka panel uji status"
          className="grid h-12 w-12 place-items-center rounded-full bg-[#8c1f1f] text-[11px] font-bold text-white shadow-lg transition hover:bg-[#a32525]"
        >
          Uji
        </button>
      </div>

      {alert4Open && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-label="Peringatan Level IV Awas"
          className="fixed inset-0 z-[90] flex items-center justify-center bg-[#2a0f0f]/75 p-4 backdrop-blur-sm"
        >
          <section className="w-full max-w-sm rounded-[26px] border-2 border-[#d93f32] bg-[#fff7f4] p-5 text-center shadow-2xl">
            <img
              src="/mascot/level-4.png"
              alt=""
              aria-hidden="true"
              className="mx-auto h-24 w-auto object-contain"
            />
            <p className="mt-2 inline-block rounded-full bg-[#d93f32] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
              Peringatan · Level IV (Awas)
            </p>
            <h2 className="font-display mt-3 text-2xl leading-tight text-[#5e1212]">
              Status tertinggi. Ikuti arahan petugas.
            </h2>
            <p className="mt-2 text-xs leading-5 text-[#6e4a47]">
              {simLevel === 4
                ? "Ini SIMULASI untuk uji tampilan dan notifikasi, bukan data resmi. "
                : "Status resmi Level IV (Awas). "}
              Jauhi area yang dilarang dan ikuti arahan resmi PVMBG serta petugas setempat.
            </p>
            <div className="mt-4 grid gap-2">
              <button
                onClick={() => setAlert4Open(false)}
                className="rounded-2xl bg-[#8c1f1f] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#a32525]"
              >
                Saya mengerti
              </button>
              <button
                onClick={() => {
                  setAlert4Open(false);
                  setSimLevel(null);
                }}
                className="rounded-2xl border border-[#ded8d2] px-4 py-2.5 text-xs font-bold text-[#705a57]"
              >
                Akhiri simulasi
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
