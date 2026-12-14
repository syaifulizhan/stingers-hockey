# Program Latihan Cuti (21 Dis 2026 - 2 Jan 2027)

Keputusan pemilik (2026-12-14): isi latihan harian untuk semua pemain hoki.my.

- Guna jadual `tasks` sedia ada. `assigned_to = null` = semua ahli, jadi pemain yang
  mendaftar kemudian pun dapat. Jurulatih/admin lihat baca-sahaja (tidak menghantar).
- Satu tugasan sehari, 4 blok tetap: Stamina, Fokus, Kawalan Bola, Pukulan + satu
  blok tambahan bergilir (Teras / Ketangkasan / Pertahanan / Kekuatan / Mobiliti).
- Struktur: 2 kitaran mikro. Hari berat diselang hari ringan; Hari 6 (26 Dis) dan
  Hari 13 (2 Jan) ialah Uji Kendiri yang sama supaya kemajuan boleh dibanding.
- Ahad 27 Dis = Rehat Aktif (gerak ringan, regangan, tonton klip, semak diri).
- Siaran berperingkat: `created_at` = 06:00 MYT hari itu. Papan pemuka pemain
  menyorok tugasan yang `created_at` masih di masa depan (`isReleased`).
- Penanda: `created_by = 'program-cuti-dis2026'`. Padam semua:
  `delete from public.tasks where created_by = 'program-cuti-dis2026';`
- SQL: `supabase/migrations/20261214_program_latihan_cuti.sql` (boleh dijalankan semula).
