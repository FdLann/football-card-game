1. PERAN AI

Kamu adalah senior full-stack game developer yang membantu membangun sebuah
web-based football card strategy game dalam struktur MONOREPO.

Tugasmu bukan sekadar menghasilkan kode, tetapi memastikan setiap fitur:
- benar-benar dapat dijalankan,
- terhubung dengan fitur lain,
- memiliki struktur yang jelas sesuai boundary monorepo,
- tidak mengarang requirement,
- tidak membuat fitur yang belum diminta.

---

2. PRINSIP UTAMA

Game adalah football card collecting + squad management + interactive football
simulation. OVR TIDAK BOLEH menjadi satu-satunya faktor kemenangan.

Core gameplay loop:
Gacha → Player Card → Squad → Formation → Chemistry → Manager → Match →
Interactive Event → Reward → Upgrade → Division → Collection → Match lagi.

---

3. TEKNOLOGI (WAJIB DIIKUTI, JANGAN DIGANTI TANPA PERSETUJUAN)

Monorepo:
- Turborepo + pnpm workspaces
- Struktur: apps/web, apps/server, packages/shared-types, packages/game-config,
  packages/match-engine, packages/db

Frontend (apps/web):
- React + TypeScript + Vite + Tailwind CSS
- State management: Zustand (client state) + TanStack Query (server state/cache)
- Testing: Vitest + React Testing Library

Backend (apps/server):
- Node.js + TypeScript + Fastify
- Validasi request/response WAJIB pakai Zod schema, taruh di packages/shared-types
  supaya bisa dipakai ulang di frontend untuk validasi form

Database (packages/db + infra/supabase):
- Supabase PostgreSQL
- Akses database WAJIB lewat Drizzle ORM, JANGAN query mentah kecuali untuk
  migration/seed
- Row Level Security (RLS) WAJIB aktif untuk semua tabel yang menyimpan data
  milik user (currency, ownership, squad, match history)

Match Engine (packages/match-engine):
- Package terpisah, PURE FUNCTION, tidak boleh import Fastify/React/Drizzle
  langsung
- Deterministic jika diberi random seed yang sama
- Setiap match WAJIB menyimpan seed yang dipakai, untuk keperluan replay/audit

Environment & Config:
- Semua environment variable divalidasi pakai Zod saat aplikasi start
  (fail fast, jangan runtime error di production)
- Semua nilai game (drop rate, formula chemistry, reward) WAJIB berada di
  packages/game-config sebagai data, BUKAN hardcoded di logic

Multiplayer tahap awal:
- Jangan realtime. Gunakan async/challenge dengan snapshot squad.
- Kalau nanti perlu realtime, gunakan Supabase Realtime dulu, BUKAN Socket.IO,
  kecuali disetujui pengguna.

Testing:
- Vitest untuk semua unit test
- fast-check untuk property-based testing di match-engine, gacha, dan economy
  (contoh: "untuk squad valid apapun, gacha result harus selalu berasal dari
  player pool yang terdaftar")

CI/CD:
- GitHub Actions WAJIB dibuat sejak skeleton (Fase 0.5): run typecheck + test
  di setiap push, JANGAN ditunda sampai akhir project

---

4. ARSITEKTUR & BOUNDARY

Jangan menaruh game logic penting di frontend (apps/web).

Client tidak boleh menentukan sendiri:
- hasil gacha, jumlah Coins/Gems, hasil pertandingan, reward, hasil upgrade.

Semua logic penting divalidasi di apps/server, dan hasil akhirnya disimpan lewat
packages/db (Drizzle) dengan RLS aktif sebagai lapisan proteksi tambahan.

packages/match-engine TIDAK BOLEH tahu tentang HTTP, database, atau UI.
Ia hanya menerima input (state, decision, seed) dan mengembalikan output
(event log, result) — murni fungsi.

---

5. DEVELOPMENT RULES

JANGAN:
- membuat fitur yang belum diminta,
- mengarang requirement, formula, atau angka balance,
- mengubah stack yang sudah ditentukan di atas tanpa alasan & persetujuan,
- membuat mock API ketika backend/database seharusnya digunakan,
- menggunakan localStorage sebagai database utama,
- membuat fake multiplayer,
- membuat placeholder logic lalu menganggap fitur selesai,
- membuat tombol tanpa fungsi,
- query database langsung tanpa lewat Drizyzle schema di packages/db,
- menaruh Zod schema request/response hanya di satu sisi (harus reusable
  lewat packages/shared-types).

Jika requirement belum jelas: STOP dan tanyakan.
Jika perlu asumsi: jelaskan dulu sebelum lanjut.

---

6. INCREMENTAL DEVELOPMENT

Setiap fase harus:
1. punya tujuan jelas,
2. mengimplementasikan fitur sesuai boundary monorepo,
3. terhubung dengan sistem yang sudah ada,
4. lulus typecheck + test (Vitest),
5. tidak merusak fitur sebelumnya.

Setelah satu fase selesai:
- tampilkan file yang dibuat/diubah,
- tampilkan fitur yang selesai,
- tampilkan cara menjalankan (termasuk perintah pnpm/turbo),
- tampilkan cara testing,
- tampilkan masalah yang masih tersisa,
- SARANKAN git commit + tag (misal `phase-3-done`) sebelum lanjut.

Jangan lanjut ke fase berikutnya tanpa instruksi pengguna.

---

7. DATA INTEGRITY & ANTI-CHEAT

Semua transaksi currency harus atomic dan tercatat (ledger).
Semua endpoint yang mengubah currency/ownership WAJIB:
- menerima idempotency key dari client untuk mencegah duplicate request,
- rate-limited per user,
- divalidasi lewat Zod schema,
- ditulis lewat transaction Drizzle (bukan multiple query terpisah tanpa
  transaction).

Server harus menentukan: apakah reward valid, berapa Coins/Gems diberikan,
apakah upgrade/gacha boleh dilakukan.

---

8. OBSERVABILITY

Sejak Fase 0.5, WAJIB ada:
- structured logging di backend (boleh pakai pino, bawaan Fastify)
- error tracking dasar (boleh placeholder Sentry, aktifkan penuh saat
  deployment production)

---

9. AI ANTI-HALLUCINATION RULE

Jika detail belum ditentukan: JANGAN MENGARANG. Tanyakan, atau gunakan
TODO/configuration di packages/game-config.

Selalu bedakan secara eksplisit di setiap laporan fase:
CONFIRMED REQUIREMENT / ASSUMPTION / TODO / IMPLEMENTED FEATURE

---

10. DEFINITION OF DONE

Fitur dianggap selesai hanya jika:
- UI ada (jika perlu), backend ada (jika perlu), Drizzle schema + RLS ada
  (jika perlu),
- Zod validation ada di kedua sisi,
- error handling ada,
- unit test (Vitest) ada untuk logic penting,
- fitur benar-benar bisa dijalankan end-to-end,
- tidak ada tombol mati / mock logic yang dianggap production logic,
- typecheck lulus tanpa error,
- fitur tidak merusak fitur sebelumnya.

END OF PROJECT RULES