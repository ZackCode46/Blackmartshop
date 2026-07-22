# Panduan Deploy — Blackmart Shop

Ringkasan semua yang perlu disiapkan supaya project ini siap hosting, plus
apa saja yang baru ditambahkan di iterasi ini.

## 1. Bug yang diperbaiki

- **`middleware.ts`**: `/api/register` dan `/api/payment/webhook` sebelumnya
  ikut ter-protect NextAuth, menyebabkan redirect loop ke `/login` setiap
  endpoint itu dipanggil tanpa session (register jelas belum punya
  session; webhook Xendit memang tidak pernah bawa session). Sudah
  dikecualikan.
- `app/api/payment/create-invoice/` yang lama kosong dan salah lokasi
  (di luar `app/`, jadi tidak ke-route Next.js sama sekali) — dihapus,
  diganti alur baru lewat `app/api/orders` (lihat bagian 3).
- Halaman `/checkout` sebelumnya cuma `alert()` dummy, tidak pernah
  benar-benar membuat Order di database. Sekarang submit ke
  `POST /api/orders` sungguhan.
- `.gitignore` belum ada sama sekali sebelumnya — kalau sempat di-push ke
  repo publik tanpa ini, `.env` (isi credential DB & secret) serta folder
  `storage/` (dokumen KTP/selfie seller) bisa ikut ter-commit. Sudah
  ditambahkan.

## 2. Environment variables baru

Tambahkan di `.env` (sudah ada placeholder-nya, tinggal isi):

```
XENDIT_SECRET_KEY=...       # dashboard.xendit.co > Settings > API Keys
XENDIT_CALLBACK_TOKEN=...   # dashboard.xendit.co > Settings > Webhooks
FACE_SERVICE_URL=...        # URL hosting face-service (lihat face-service/README.md)
FACE_SERVICE_API_KEY=...    # harus SAMA PERSIS dengan yang di-set di face-service
```

**Sebelum go live**, ganti juga `NEXTAUTH_SECRET` dan password
`DATABASE_URL` di `.env` kamu saat ini — keduanya kelihatan seperti nilai
development (`supersecret123`, dll), jangan dipakai di production. Generate
secret baru dengan:

```bash
openssl rand -base64 32
```

## 3. Alur pembayaran (Xendit QRIS)

- `POST /api/orders` — buat order dari isi keranjang. Kalau
  `paymentMethod: "QRIS"`, otomatis membuat invoice Xendit dan
  mengembalikan `invoiceUrl` untuk di-redirect (halaman invoice Xendit
  sudah menyediakan opsi QRIS built-in).
- `POST /api/payment/webhook` — dipanggil Xendit setelah pembayaran
  selesai. Set URL ini di dashboard Xendit: `https://domainmu.com/api/payment/webhook`,
  dan callback token-nya harus sama dengan `XENDIT_CALLBACK_TOKEN`.
- Wallet top up (`POST /api/wallet/topup`) pakai jalur invoice Xendit yang
  sama.

## 4. Wallet & verifikasi wajah

- Model baru: `Wallet`, `WalletTransaction`, plus `User.faceEmbedding` &
  `User.faceVerifiedAt`. Jalankan migrasi:
  ```bash
  npx prisma migrate deploy
  ```
- **Transfer antar user hanya bisa kalau `faceVerifiedAt` terisi** —
  dicek di `app/api/wallet/transfer/route.ts`. User enroll wajah sekali,
  lalu verifikasi (foto normal + foto berkedip, dicek di server via
  `face-service`) sebelum tombol transfer aktif.
- `face-service/` adalah microservice Python **terpisah**, wajib
  dihosting sendiri (lihat `face-service/README.md`) — tidak bisa jalan
  di serverless function Vercel karena dependency native (`dlib`).
- **Batasan yang perlu kamu tahu**: ini face recognition + blink-liveness
  sederhana, BUKAN iris/kornea (butuh kamera IR khusus yang tidak
  realistis lewat webcam biasa), dan liveness-nya bukan level anti-spoof
  bank. Detail lengkap ada di `face-service/README.md` dan komentar di
  `face-service/main.py`.
- Kalau platform ini akan benar-benar memindahkan saldo antar pengguna
  dalam skala nyata (bukan cuma internal test), ada baiknya dicek dulu ke
  konsultan hukum soal ketentuan Bank Indonesia terkait penyelenggara
  jasa sistem pembayaran — saya bukan pengacara, ini bukan nasihat hukum,
  cuma pengingat supaya tidak kaget di kemudian hari.

## 5. Penyimpanan file (KTP, selfie seller)

`lib/upload.ts` menyimpan dokumen di `storage/seller-docs/` di
filesystem lokal server. Ini **tidak aman untuk hosting serverless**
(Vercel, dsb) karena filesystem-nya ephemeral — file bisa hilang kapan
saja. Kalau kamu deploy ke Vercel, ganti ke object storage (S3-compatible,
Cloudflare R2, atau Vercel Blob) sebelum go-live. Kalau hosting di VM/VPS
biasa (bukan serverless), folder lokal ini aman-aman saja, tinggal
pastikan di luar `public/` (sudah begitu) dan masuk backup rutin.

## 6. Checklist sebelum deploy

- [ ] `npx prisma migrate deploy` di database production
- [ ] Semua env var di atas terisi nilai production (bukan placeholder)
- [ ] `face-service` sudah live dan `FACE_SERVICE_URL` menunjuk ke situ
- [ ] Webhook URL & callback token sudah didaftarkan di dashboard Xendit
- [ ] `npm run make-admin` untuk assign role ADMIN ke akun kamu sendiri
- [ ] `.env` tidak ikut ter-commit (`.gitignore` sudah menghandle ini)
