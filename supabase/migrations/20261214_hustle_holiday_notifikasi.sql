alter table public.notifications add column if not exists push_pending boolean not null default false;

update public.tasks set description = replace(description, 'Program Latihan Cuti Stingers', 'Program Hustle Holiday Stingers') where created_by = 'program-cuti-dis2026';

insert into public.notifications (user_id, title, body, link, ref_type, ref_id, push_pending)
select null, 'Selamat datang ke Hustle Holiday 2026!',
'Program latihan harian 21 Dis - 2 Jan. Latihan baharu keluar 6 pagi setiap hari.
LATIHAN: Stamina, Fokus, Kawalan Bola, Pukulan + 1 latihan tambahan. Uji Kendiri 26 Dis dan 2 Jan. Ahad 27 Dis Rehat Aktif.
PERINGATAN: buka Tugasan Latihan, hantar bukti sebelum 11:59 malam hari yang sama. Kekalkan notifikasi hidup.
AMARAN: tidak berlatih atau lewat hantar tanpa alasan yang diterima jurulatih akan direkod dan diambil kira untuk pemilihan MSSD.',
'/portal/dashboard', 'program', 'hustle-holiday-2026', true
where not exists (select 1 from public.notifications where ref_type = 'program' and ref_id = 'hustle-holiday-2026');

select title, push_pending from public.notifications where ref_type = 'program';
