import type { SupabaseClient } from "@supabase/supabase-js";
import { sendPush } from "@/lib/push";

// Tugasan umum yang "keluar" dalam tempoh ini tanpa notifikasi akan dihebah.
// Had masa menghalang tugasan lama (sebelum ref_* wujud) dihebah semula.
const TETINGKAP_MS = 36 * 60 * 60 * 1000;

type Notif = { id: string; title: string; body: string | null; link: string | null };

async function idPemain(supabase: SupabaseClient): Promise<string[]> {
  const { data, error } = await supabase
    .from("users")
    .select("clerk_user_id")
    .eq("role", "member")
    .eq("banned", false);
  if (error) throw new Error(`senarai pemain: ${error.message}`);
  return (data ?? []).map((u) => u.clerk_user_id as string);
}

type TugasanKeluar = {
  id: string;
  title: string;
  created_at: string;
  due_date: string | null;
  assigned_to: string | null;
};

const bodyTugasan = (t: TugasanKeluar) =>
  t.due_date
    ? `Buka Tugasan Latihan. Hantar bukti sebelum 11:59 malam, ${t.due_date}.`
    : "Buka Tugasan Latihan.";

// Cipta notifikasi untuk tugasan berjadual yang baru keluar (created_at telah tiba).
// Tugasan umum -> broadcast push_pending (dihantar kepada pemain di bawah);
// tugasan individu -> notifikasi + push terus kepada ahli itu.
async function notifikasiTugasanBaru(supabase: SupabaseClient, now: Date): Promise<number> {
  const { data, error } = await supabase
    .from("tasks")
    .select("id, title, created_at, due_date, assigned_to")
    .lte("created_at", now.toISOString())
    .gt("created_at", new Date(now.getTime() - TETINGKAP_MS).toISOString());
  if (error) throw new Error(`tugasan: ${error.message}`);
  const tasks = (data ?? []) as TugasanKeluar[];
  if (tasks.length === 0) return 0;

  const { data: ada, error: e2 } = await supabase
    .from("notifications")
    .select("ref_id")
    .eq("ref_type", "task")
    .in("ref_id", tasks.map((t) => t.id));
  if (e2) throw new Error(`notifikasi sedia ada: ${e2.message}`);
  const sudah = new Set((ada ?? []).map((n) => n.ref_id as string));

  const baharu = tasks.filter((t) => !sudah.has(t.id));
  if (baharu.length === 0) return 0;
  const { error: e3 } = await supabase.from("notifications").insert(
    baharu.map((t) => ({
      user_id: t.assigned_to,
      title: `Latihan hari ini: ${t.title}`,
      body: bodyTugasan(t),
      link: "/portal/dashboard",
      ref_type: "task",
      ref_id: t.id,
      created_at: t.created_at,
      push_pending: t.assigned_to === null,
    }))
  );
  if (e3) throw new Error(`cipta notifikasi: ${e3.message}`);

  for (const t of baharu.filter((x) => x.assigned_to !== null)) {
    await sendPush(supabase, {
      userIds: [t.assigned_to as string],
      title: `Latihan hari ini: ${t.title}`,
      body: bodyTugasan(t),
      url: "/portal/dashboard",
    });
  }
  return baharu.length;
}

// Push kepada semua pemain (bukan jurulatih/admin).
export async function pushKepadaPemain(
  supabase: SupabaseClient,
  opts: { title: string; body?: string; url?: string }
): Promise<void> {
  const pemain = await idPemain(supabase);
  // sendPush menganggap senarai kosong = SEMUA; jangan panggil tanpa pemain.
  if (pemain.length === 0) return;
  await sendPush(supabase, { userIds: pemain, ...opts });
}

// Hantar push untuk setiap notifikasi broadcast yang ditanda push_pending,
// kepada pemain sahaja (bukan jurulatih/admin).
async function hantarPushTertunda(supabase: SupabaseClient, now: Date): Promise<number> {
  const { data, error } = await supabase
    .from("notifications")
    .select("id, title, body, link")
    .eq("push_pending", true)
    .is("user_id", null)
    .lte("created_at", now.toISOString())
    .order("created_at", { ascending: true });
  if (error) throw new Error(`push tertunda: ${error.message}`);
  const items = (data ?? []) as Notif[];
  if (items.length === 0) return 0;

  for (const n of items) {
    await pushKepadaPemain(supabase, {
      title: n.title,
      body: (n.body ?? "").split("\n")[0],
      url: n.link ?? "/portal/dashboard",
    });
  }
  const { error: e2 } = await supabase
    .from("notifications")
    .update({ push_pending: false })
    .in("id", items.map((n) => n.id));
  if (e2) throw new Error(`tanda push dihantar: ${e2.message}`);
  return items.length;
}

export async function hebahkanLatihan(supabase: SupabaseClient) {
  const now = new Date();
  const tugasan = await notifikasiTugasanBaru(supabase, now);
  const push = await hantarPushTertunda(supabase, now);
  return { tugasan, push };
}

// Pelanggan push BAHARU terus terima hebahan program yang masih aktif
// (notifikasi ref_type 'program' dalam 30 hari lepas).
export async function hantarSelamatDatang(supabase: SupabaseClient, userId: string) {
  const sejak = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await supabase
    .from("notifications")
    .select("title, body, link")
    .eq("ref_type", "program")
    .is("user_id", null)
    .gt("created_at", sejak)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return;
  await sendPush(supabase, {
    userIds: [userId],
    title: data.title as string,
    body: ((data.body as string | null) ?? "").split("\n")[0],
    url: (data.link as string | null) ?? "/portal/dashboard",
  });
}
