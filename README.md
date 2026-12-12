# MAGMA LOKA (Teman Siaga)

Aplikasi web kesiapsiagaan gunung api berbasis lokasi. Menerjemahkan data resmi API MAGMA (PVMBG) menjadi kartu status Level I–IV, maskot deterministik, ringkasan bahasa sehari-hari berdampingan dengan teks VAR asli, glosarium, dan notifikasi perubahan status (VEN).

Data: **MAGMA Indonesia (PVMBG)**.

## Prasyarat

- Node.js 20+ (diuji di Node 22)
- npm

## Cara menjalankan

```bash
npm install
cp .env.example .env.local   # lalu isi nilainya
npm run dev                  # http://localhost:3000
```

Selama kredensial resmi belum turun, biarkan `MAGMA_USE_MOCK=true`.

Package manager yang dipakai saat ini: **pnpm** (`npx pnpm@latest install`, `npx pnpm@latest dev`).
Repo masih menyimpan `package-lock.json` dari npm — konflik lockfile perlu diputuskan sebelum commit.

Endpoint BFF (semua server-only, kredensial tidak pernah dikirim ke frontend):

| Method | Path | Fungsi |
|---|---|---|
| `GET` | `/api/volcanoes/nearby?lat=&lng=&limit=` | Gunung terdekat + jarak lurus |
| `GET` | `/api/volcanoes/[id]` | Detail + VAR asli/ringkasan deterministik |
| `GET` | `/api/glossary` | Glosarium (belum terverifikasi) |
| `GET` | `/api/notifications/ven?simulate=true` | Notifikasi VEN / simulasi |

## Environment variable (server-only)

| Variabel | Fungsi |
|---|---|
| `MAGMA_APP_ID` | `app_id` API MAGMA |
| `MAGMA_SECRET_KEY` | `secret_key` API MAGMA |
| `MAGMA_API_BASE_URL` | Base URL API MAGMA |
| `MAGMA_USE_MOCK` | `true` = pakai data mock |
| `MAGMA_TOKEN_TTL_MINUTES` | TTL cache token (default 55; batas login 1x/jam) |

**Dilarang** memakai prefix `NEXT_PUBLIC_`. `.env.local` sudah ada di `.gitignore`.

## Perintah

```bash
npm run dev         # server development
npm run build       # build produksi
npm run lint        # ESLint
npm test            # unit test Vitest (sekali jalan)
npm run test:watch  # Vitest mode watch
```

## Mode Simulasi VEN

Endpoint `GET /api/notifications/ven?simulate=true` memakai data riwayat resmi dari `src/data/ven-simulation.json` dan diberi label **"Simulasi (Data Riwayat Resmi)"** (diimplementasikan di T06).

## Struktur

Lihat bagian Arsitektur di PRD. Ringkas: `src/app/api/*` (BFF), `src/lib/magma/` (client + cache token), `src/lib/mascot-rules.ts`, `src/lib/geo.ts`, `src/data/*.json`, `tests/` (Vitest).

## Dokumentasi lain

- [DEPENDENCIES.md](./DEPENDENCIES.md) — versi, lisensi, alternatif open source.
