insert into public.tasks (title, description, due_date, assigned_to, created_by, created_at)
select v.title, v.description, v.d, null, 'program-cuti-dis2026', (v.d::text || ' 06:00:00+08')::timestamptz
from (values
('2026-12-21'::date, '21 Dis (Isnin) | Hari 1: Asas Daya Tahan', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

1) STAMINA (15 min): larian berterusan 12 minit pada kadar selesa (masih boleh bercakap). Catat jarak.
2) FOKUS (10 min): lontar bola tenis ke dinding dan tangkap. 3 set x 20 tangkapan; set ke-3 tangan kiri sahaja.
3) KAWALAN BOLA (15 min): Indian dribble statik 4 x 45 saat, kepala naik pandang ke depan. Dribble lurus 10 m pergi-balik x 6.
4) PUKULAN (15 min): push ke dinding 3 x 20. Kaki kiri depan, berat badan pindah ke depan; terima semula dengan muka kayu terbuka.
+) TERAS (10 min): plank 3 x 30 saat; side plank 2 x 20 saat setiap sisi.

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR: video 20-30 saat (drill pilihan) ATAU catatan masa/ulangan + 1 perkara yang anda perbaiki hari ini.

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.'),
('2026-12-22'::date, '22 Dis (Selasa) | Hari 2: Kelajuan', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

1) STAMINA (15 min): pecut 10 x 20 m, rehat dengan berjalan balik ke garisan mula.
2) FOKUS (10 min): reaksi nombor. Susun 4 kon berlabel 1-4 dalam segi empat 5 m. Ahli keluarga sebut nombor, anda pecut sentuh kon itu dan kembali ke tengah. 3 set x 8. Bersendirian: guna aplikasi pemasa rawak.
3) KAWALAN BOLA (15 min): V-drag forehand dan reverse 4 x 30 saat; pull-back kemudian bergerak ke tepi 3 x 10.
4) PUKULAN (15 min): slap hit ke sasaran (2 botol 2 m jarak di kaki dinding) 3 x 15.
+) KETANGKASAN (10 min): lompat tali atau lompat kiri-kanan atas garisan 4 x 30 saat.

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR: video 20-30 saat (drill pilihan) ATAU catatan masa/ulangan + 1 perkara yang anda perbaiki hari ini.

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.'),
('2026-12-23'::date, '23 Dis (Rabu) | Hari 3: Teknik (Ringan)', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

1) STAMINA (15 min): jalan laju atau jog ringan 15 minit.
2) FOKUS (10 min): juggling bola atas muka kayu. 5 cubaan, catat rekod terbaik.
3) KAWALAN BOLA (15 min): slalom 6 kon (jarak 1.5 m). Pusingan 1-4 forehand sahaja, pusingan 5-8 Indian dribble. Ambil masa.
4) PUKULAN (15 min): reverse push ke dinding 3 x 15; bola di depan kaki kanan.
+) PERTAHANAN (10 min): jab tackle bayang 3 x 10 setiap sisi; badan rendah, lutut bengkok, kayu di bawah.

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR: video 20-30 saat (drill pilihan) ATAU catatan masa/ulangan + 1 perkara yang anda perbaiki hari ini.

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.'),
('2026-12-24'::date, '24 Dis (Khamis) | Hari 4: Interval', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

1) STAMINA (15 min): interval 30-30: lari laju 30 saat, jalan 30 saat. Ulang 10 kali.
2) FOKUS (10 min): imbasan. Semasa dribble, ahli keluarga angkat jari; sebut nombor tanpa berhenti dribble. 4 x 45 saat. Bersendirian: baca nombor pada kertas di dinding sambil dribble.
3) KAWALAN BOLA (15 min): dribble satu tangan (tangan kiri) 3 x 30 saat; angkat bola melepasi kayu yang terbaring di lantai 3 x 10.
4) PUKULAN (15 min): flick ke sasaran tinggi (kotak atau baldi 5 m) 3 x 10.
+) KEKUATAN (10 min): squat 3 x 15, lunges 3 x 10 setiap kaki, push-up 3 x 10.

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR: video 20-30 saat (drill pilihan) ATAU catatan masa/ulangan + 1 perkara yang anda perbaiki hari ini.

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.'),
('2026-12-25'::date, '25 Dis (Jumaat) | Hari 5: Pemulihan Aktif + Teknik (45 min)', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

Hari ringan. Boleh buat pagi atau petang.

1) STAMINA (15 min): fartlek. Jog 2 minit, laju 30 saat, ulang hingga 15 minit.
2) FOKUS (8 min): pernafasan kotak (sedut 4, tahan 4, hembus 4, tahan 4) 3 minit. Kemudian pejam mata 5 minit, bayangkan 3 situasi perlawanan: terima bola, elak lawan, rembat ke gol.
3) KAWALAN BOLA (10 min): terima bola dari dinding. Forehand 3 x 15, reverse 3 x 15. Matikan bola dalam 1 sentuhan.
4) PUKULAN (10 min): dribble 5 m kemudian push ke sasaran 3 x 10.
+) MOBILITI (5 min): bulatan pinggul, buku lali, bahu.

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR: video 20-30 saat (drill pilihan) ATAU catatan masa/ulangan + 1 perkara yang anda perbaiki hari ini.

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.'),
('2026-12-26'::date, '26 Dis (Sabtu) | Hari 6: UJI KENDIRI 1', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

Rekod nombor anda. Ia akan dibanding dengan Uji Kendiri 2 pada 2 Jan.

1) STAMINA: larian 6 minit, catat jarak (atau bilangan pusingan).
2) KELAJUAN: pecut 20 m x 3, minta orang ambil masa, catat terbaik.
3) FOKUS: juggling atas kayu, rekod terbaik daripada 5 cubaan.
4) KAWALAN BOLA: slalom 6 kon, masa terbaik daripada 3 cubaan.
5) PUKULAN: dari 8 m, 10 push + 10 slap ke sasaran 1 m x 1 m. Kira berapa yang kena.
6) TERAS: plank maksimum (saat).

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR (WAJIB): semua 6 nombor dalam catatan.

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.'),
('2026-12-27'::date, '27 Dis (Ahad) | Hari 7: REHAT AKTIF', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.

Hari ini tiada latihan berat. Badan membina kekuatan semasa berehat.

1) GERAK RINGAN (20-30 min): jalan santai atau berbasikal perlahan.
2) REGANGAN PENUH (15 min): hamstring, quad, pinggul, betis, belakang bawah, bahu. Tahan 30 saat setiap satu.
3) URUT RINGAN: foam roller atau bola tenis di betis dan paha, jika ada.
4) MINDA (10 min): tonton klip perlawanan hoki. Catat 3 perkara yang pemain buat yang anda mahu tiru.
5) PULIH: tidur 8-9 jam, minum sekurang-kurangnya 2 liter air.
6) SEMAK DIRI: beri skor 1-5 untuk tahap letih, sakit otot dan mood.

HANTAR: 3 perkara daripada klip + 3 skor anda.
'),
('2026-12-28'::date, '28 Dis (Isnin) | Hari 8: Daya Tahan +', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

1) STAMINA (18 min): larian berterusan 15 minit (3 minit lebih daripada Hari 1). Catat jarak.
2) FOKUS (10 min): lontar dan tangkap bola tenis, tangan bergilir kiri-kanan. 3 x 20.
3) KAWALAN BOLA (15 min): Indian dribble sambil bergerak, tukar arah setiap 5 m. 6 ulangan, kepala naik.
4) PUKULAN (15 min): push ke sasaran kiri dan kanan secara bergilir 3 x 20.
+) TERAS (10 min): plank 3 x 40 saat; dead bug 3 x 10.

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR: video 20-30 saat (drill pilihan) ATAU catatan masa/ulangan + 1 perkara yang anda perbaiki hari ini.

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.'),
('2026-12-29'::date, '29 Dis (Selasa) | Hari 9: Kelajuan +', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

1) STAMINA (15 min): pecut 12 x 20 m, kemudian 4 x 40 m. Rehat berjalan balik.
2) FOKUS (10 min): reaksi nombor (seperti Hari 2) tetapi sambil membawa bola. 3 set x 8.
3) KAWALAN BOLA (15 min): elak kon sebagai lawan: dummy kanan lepas ke kiri, pull-back, pusing reverse. 3 x 8 setiap gerakan.
4) PUKULAN (15 min): dribble 5 m kemudian slap hit ke sasaran tepi 3 x 12.
+) KETANGKASAN (10 min): T-drill 6 ulangan (ke depan 5 m, sisi kiri, sisi kanan, undur).

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR: video 20-30 saat (drill pilihan) ATAU catatan masa/ulangan + 1 perkara yang anda perbaiki hari ini.

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.'),
('2026-12-30'::date, '30 Dis (Rabu) | Hari 10: Teknik (Ringan)', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

1) STAMINA (15 min): jog 15 minit, tambah 4 x 15 saat langkah laju di hujung.
2) FOKUS (10 min): juggling atas kayu. Cuba pecahkan rekod 26 Dis.
3) KAWALAN BOLA (15 min): slalom 6 kon guna Indian dribble dan reverse sahaja. Ambil masa, banding dengan 23 Dis.
4) PUKULAN (15 min): reverse push dan reverse hit ke sasaran 3 x 12.
+) PERTAHANAN (10 min): block tackle bayang dan langkah sisi (jockey) 3 x 30 saat.

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR: video 20-30 saat (drill pilihan) ATAU catatan masa/ulangan + 1 perkara yang anda perbaiki hari ini.

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.'),
('2026-12-31'::date, '31 Dis (Khamis) | Hari 11: Interval +', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

1) STAMINA (15 min): interval 30-30 x 14 (Hari 4 = 10 kali).
2) FOKUS (10 min): imbasan dribble (seperti Hari 4) dan tukar arah bila diberi isyarat. 5 x 45 saat.
3) KAWALAN BOLA (15 min): angkat bola atas kayu dan kawal semula; dribble 3D melepasi kayu terbaring 3 x 10.
4) PUKULAN (15 min): flick ke penjuru atas kiri dan kanan sasaran 3 x 10.
+) KEKUATAN (10 min): squat 3 x 20, lunges 3 x 12, push-up 3 x 12, wall sit 3 x 30 saat.

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR: video 20-30 saat (drill pilihan) ATAU catatan masa/ulangan + 1 perkara yang anda perbaiki hari ini.

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.'),
('2027-01-01'::date, '1 Jan (Jumaat) | Hari 12: Tahun Baru - Pemulihan Aktif + Matlamat (45 min)', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

Hari ringan. Boleh buat pagi atau petang.

1) STAMINA (18 min): fartlek. Jog 2 minit, laju 30 saat, ulang.
2) FOKUS (10 min): tulis 3 matlamat hoki 2027: 1 kemahiran, 1 kecergasan, 1 untuk pasukan.
3) KAWALAN BOLA (10 min): terima bola dari dinding pada sudut berbeza, pusing badan dan terus dribble 3 x 12.
4) PUKULAN (10 min): push dan slap bergilir ke 2 sasaran 3 x 12.
+) MOBILITI (5 min): pinggul, buku lali, bahu.

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR: 3 matlamat 2027 anda.

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.'),
('2027-01-02'::date, '2 Jan (Sabtu) | Hari 13: UJI KENDIRI 2', 'Program Hustle Holiday Stingers (21 Dis - 2 Jan). Peralatan: kayu, bola, 4-6 kon atau botol, dinding.
PANAS BADAN (10 min): jog ringan 3 min, high knees, butt kicks, lunges berjalan, putar pinggul dan bahu.

Ulang ujian 26 Dis dengan cara yang SAMA, kemudian banding.

1) STAMINA: larian 6 minit, catat jarak.
2) KELAJUAN: pecut 20 m x 3, catat terbaik.
3) FOKUS: juggling atas kayu, rekod terbaik daripada 5 cubaan.
4) KAWALAN BOLA: slalom 6 kon, masa terbaik daripada 3 cubaan.
5) PUKULAN: dari 8 m, 10 push + 10 slap ke sasaran 1 m x 1 m.
6) TERAS: plank maksimum (saat).

SEJUK BADAN (5 min): regangan hamstring, quad, betis, pinggul; tahan 30 saat setiap satu.

HANTAR (WAJIB): 6 nombor hari ini dan bezanya dengan 26 Dis (naik/turun).

KESELAMATAN: minum air; berhenti jika sakit atau pening; pukul bola ke dinding hanya bila tiada orang di sekeliling.')
) as v(d, title, description)
where not exists (select 1 from public.tasks x where x.created_by = 'program-cuti-dis2026' and x.due_date = v.d);

select due_date, title from public.tasks where created_by = 'program-cuti-dis2026' order by due_date;

