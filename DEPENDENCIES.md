# DEPENDENCIES

Versi dan lisensi dicatat dari hasil `npm install` aktual (lihat `package-lock.json`).

## Dependensi runtime

| Paket | Versi | Lisensi |
|---|---|---|
| `next` | 16.5.1 | MIT |
| `react` | 19.3.1 | MIT |
| `react-dom` | 19.3.1 | MIT |
| `leaflet` | 1.9.4 | BSD-2-Clause |
| `@fontsource/dm-sans` | 5.3.1 | PERLU CEK |
| `@fontsource/newsreader` | 5.3.1 | PERLU CEK |

## Dependensi pengembangan

| Paket | Versi | Lisensi |
|---|---|---|
| `typescript` | 5.9.3 | Apache-2.0 |
| `tailwindcss` | 4.3.5 | MIT |
| `@tailwindcss/postcss` | 4.3.5 | MIT |
| `postcss` | 8.5.35 | MIT |
| `vitest` | 5.1.2 | MIT |
| `vite-tsconfig-paths` | 6.1.1 | MIT |
| `eslint` | 9.39.5 | MIT |
| `eslint-config-next` | 16.5.1 | MIT |
| `@types/node` | 26.6.12 | MIT |
| `@types/react` | 19.3.3 | MIT |
| `@types/react-dom` | 19.3.0 | MIT |
| `@types/leaflet` | 1.9.23 | MIT |

## Layanan pihak ketiga

| Layanan | Kegunaan | Catatan lisensi |
|---|---|---|
| Tile OpenStreetMap | Base layer peta Leaflet | Data ODbL; atribusi OSM wajib tampil di peta |
| API MAGMA Indonesia (PVMBG) | Sumber data gunung api, VAR, VEN | Atribusi PVMBG wajib di setiap kartu |
| Vercel | Hosting/deploy | **Proprietary** (lihat alternatif di bawah) |

## Alternatif open source untuk layanan proprietary

**Hosting (Vercel):** aplikasi dapat dijalankan self-hosted dengan Docker + VPS atau Coolify (open source). Vercel dipilih karena deploy Next.js instan dan mendukung environment variable server-only. Perbedaan utama: di Vercel (serverless) *in-memory cache* token bisa ter-reset saat cold start, sedangkan server Node.js persisten tidak. `Dockerfile` sederhana ditambahkan pada T15/T16.

> Dicatat ulang saat ada dependensi baru yang ditambahkan.
