# DEPLOY & AKSES DARI HP

## A. Cepat: HP di Wi-Fi yang sama (LAN)

Server produksi sudah dijalankan di port 3000 pada semua interface:

```powershell
cd "D:\00 COMPETITION\MAGMA API\magma-loka"
npx pnpm@latest build
npx pnpm@latest exec next start -H 0.0.0.0 -p 3000
```

IP LAN mesin: **&lt;IP-LAN-LAPTOP&gt;** (cek dengan `ipconfig`).

1. Buka di HP: `http://<IP-LAN-LAPTOP>:3000` (lihat IP dengan `ipconfig` di laptop).
2. Jika tidak bisa dibuka, izinkan port di Windows Firewall (sekali, butuh Administrator):

```powershell
netsh advfirewall firewall add rule name="MAGMA LOKA 3000" dir=in action=allow protocol=TCP localport=3000
```

3. Pastikan HP dan laptop berada di jaringan Wi-Fi yang sama, dan jaringan bertanda "Private" di Windows.

**Keterangan:** di HTTP LAN, notifikasi browser / service worker tidak tersedia (butuh HTTPS). Peringatan Level 4 tetap muncul sebagai modal di layar + getar.

## B. Deploy ke Vercel (HTTPS, bisa diakses dari mana pun)

Repo: `https://github.com/pindosamuderapasai/MAGMA.LOKA` · branch kode: `fullstack-kevin`.

Saya tidak bisa login ke akun Vercel Anda, jadi langkah ini manual:

1. Push kode terbaru ke GitHub (branch `fullstack-kevin` atau merge ke `main`).
2. Buka vercel.com → **Add New → Project** → import repo GitHub.
3. **Root Directory:** pilih folder tempat `package.json` Next.js berada (sesuai struktur repo - saat ini `magma-loka`).
4. Framework: Next.js (otomatis).
5. Tambahkan **Environment Variables** (Production & Preview) - JANGAN upload `.env.local`:
   - `MAGMA_APP_ID`
   - `MAGMA_SECRET_KEY`
   - `MAGMA_API_BASE_URL=https://vsi.esdm.go.id/data`
   - `MAGMA_USE_MOCK=false`
   - `MAGMA_TOKEN_TTL_MINUTES=55`
6. Deploy. Setelah dapat URL HTTPS, buka di HP dari jaringan mana pun.

### Kendala API (ditemukan 12 Des 2026)

- Login dari server (lokal maupun Vercel) ditolak **403** oleh WAF MAGMA dengan pesan: *"Request Rejected … aktivitas mencurigakan pada perangkat dan atau jaringan"* (Support ID `131755773133066016591`).
- Kredensial tidak kedaluwarsa: `sub` JWT cocok dengan `app_id`, `exp` 13 Des 2026 00:00 UTC.
- Dari browser asli, host yang sama menjawab JSON `401 Unauthorized` normal (bukan WAF) - jadi WAF memblokir klien non-browser, bukan kredensial.
- Tindakan: tanyakan ke panitia (kanal resmi) apakah ada whitelist User-Agent/IP atau endpoint alternatif untuk request server-to-server. Sertakan Support ID di atas.
- Mitigasi terpasang: endpoint BFF tidak lagi membalas 502. Jika API MAGMA gagal, endpoint membalas 200 dengan `source: "MOCK"` + `note` yang menyebut kode kegagalan dan data contoh. UI tetap berjalan.

### Catatan penting untuk Vercel

- **Jangan commit `.env.local`** (sudah di `.gitignore`).
- **Lockfile:** repo masih punya `package-lock.json` dan `pnpm-lock.yaml`. Pilih satu sebelum deploy agar build deterministik.
- **Cache token in-memory** bisa ter-reset saat serverless cold start. Karena login dibatasi 1x/jam, berpotensi kena 429. Mitigasi: hindari banyak instance/cold start, atau simpan token di storage eksternal (belum diimplementasikan).
- Kredensial API hanya dipakai dari Route Handlers (server), tidak pernah dikirim ke browser.
- Kredensial berlaku sampai 14 Desember 2026 pukul 07.00 WIB.
