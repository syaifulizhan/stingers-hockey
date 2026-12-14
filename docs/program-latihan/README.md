# Hustle Holiday 2026 - Program Latihan Cuti (21 Dis 2026 - 2 Jan 2027)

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

## Notifikasi (2026-12-14)

- Cron `keep-alive` dialih ke `0 22 * * *` UTC = 6 pagi MYT (masa latihan keluar).
  Ia memanggil `hebahkanLatihan` (`src/lib/hebahan-latihan.ts`):
  1. tugasan umum yang baru keluar (36 jam lepas) tanpa notifikasi -> cipta notifikasi broadcast `push_pending = true`;
  2. semua notifikasi broadcast `push_pending` -> push ke PEMAIN sahaja (role member, tidak diban), kemudian tanda selesai.
- Notifikasi pertama: "Selamat datang ke Hustle Holiday 2026!" (`ref_type = 'program'`,
  `ref_id = 'hustle-holiday-2026'`) - senarai latihan, peringatan, amaran MSSD.
- Pemain yang hidupkan notifikasi buat kali pertama terus menerima push selamat datang
  (`hantarSelamatDatang`, program dalam 30 hari lepas).
- SQL: `supabase/migrations/20261214_hustle_holiday_notifikasi.sql`.

## Jurulatih boleh buat sendiri (2026-12-14)

Keputusan pemilik: apa yang dibuat untuk Hustle Holiday mesti boleh dibuat jurulatih dari portal.

- Borang "Beri Tugasan" ada medan **Tarikh keluar** (pilihan). Kosong = keluar sekarang +
  notifikasi + push serta-merta. Ada tarikh = `created_at` 6 pagi MYT hari itu; pemain tidak
  nampak hingga masa itu; cron 6 pagi hebah notifikasi + push (umum: semua pemain; individu: ahli itu).
- Tarikh akhir mesti >= tarikh keluar (disemak di borang dan API).
- Senarai tugasan jurulatih tunjuk label **Dijadualkan <tarikh>** untuk tugasan belum keluar.
- Program berbilang hari = cipta satu tugasan setiap hari dengan tarikh keluar masing-masing.
