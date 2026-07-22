# BlackMartShop

E-commerce marketplace dengan 4 role (ADMIN, BUYER, SELLER, CS), verifikasi wajah untuk
transfer saldo antar akun, dan pembayaran QRIS via Xendit.

## Setup

```bash
npm install
cp .env.example .env   # isi semua nilainya
npx prisma migrate deploy
npx prisma generate
npm run build
npm start
```

### Isi `.env`

| Variabel | Keterangan |
|---|---|
| `DATABASE_URL` | Koneksi PostgreSQL |
| `NEXTAUTH_URL`, `NEXTAUTH_SECRET` | Wajib untuk NextAuth (`openssl rand -hex 32` untuk secret) |
| `GOOGLE_CLIENT_ID/SECRET`, `FACEBOOK_CLIENT_ID/SECRET` | Login OAuth (opsional, bisa dikosongkan kalau tidak dipakai) |
| `FACE_AUTH_SERVICE_URL`, `FACE_AUTH_SERVICE_KEY` | Alamat & shared-secret ke `face-auth-service/` (lihat di bawah) |
| `XENDIT_SECRET_KEY`, `XENDIT_CALLBACK_TOKEN` | Dari dashboard Xendit — Settings > API Keys & Settings > Webhooks |

### Jadikan akun pertama sebagai ADMIN

Tidak ada jalur signup untuk admin lewat form (sengaja, demi keamanan). Daftar biasa dulu,
lalu jalankan:

```bash
npm run make-admin -- emailkamu@gmail.com
```

### Jalankan face-auth-service (wajib untuk fitur transfer saldo)

```bash
cd face-auth-service
python3 -m venv venv && source venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 127.0.0.1 --port 8001
```

Lihat `face-auth-service/README.md` untuk detail & batasan teknisnya.

## Struktur role

- **ADMIN** — satu-satunya cara jadi admin lewat `npm run make-admin`. Kelola user/role,
  moderasi produk, verifikasi pengajuan seller, pantau transaksi, kelola voucher — semua di `/dashboard`.
- **BUYER** — role default saat daftar. Bisa belanja, upgrade jadi seller, verifikasi wajah untuk transfer saldo.
- **SELLER** — didapat lewat pengajuan di `/account` (tab "Jadi Seller") yang di-approve admin.
  Kelola produk sendiri di `/seller/products`.
- **CS** — hanya bisa di-assign oleh admin lewat `/dashboard` (Kelola User). Akses `/cs-dashboard`.

## Yang belum ada / batasan yang perlu diketahui

- Foto KTP/selfie/seller docs disimpan di disk lokal (`storage/`) — kalau hosting di
  platform serverless (Vercel dkk), ini **tidak persist**. Butuh diganti ke S3/Cloudinary
  untuk itu.
- Transfer saldo adalah ledger internal (bukan uang asli/bank) — konsultasikan ke ahli
  hukum sebelum dipakai dengan uang sungguhan (di Indonesia ini masuk ranah regulasi BI).
- Verifikasi wajah pakai blink-detection + face-matching biasa (bukan iris/kornea beneran —
  itu butuh sensor inframerah yang tidak dimiliki webcam biasa). Cukup untuk mencegah
  penipuan kasual (foto statis), bukan bank-grade eKYC.
- Notifikasi email/push belum ada.
