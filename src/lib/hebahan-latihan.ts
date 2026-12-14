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

// Cipta notifikasi untuk tugasan berjadual yang baru keluar (created_at telah tiba).
async function notifikasiTugasanBaru(supabase: SupabaseClient, now: Date): Promise<number> {
  const { data: tasks, error } = await supabase
    .from("tasks")
    .select("id, title, created_at")
    .is("assigned_to", null)
    .lte("created_at", now.toISOString())
    .gt("created_at", new Date(now.getTime() - TETINGKAP_MS).toISOString());
  if (error) throw new Error(`tugasan: ${error.message}`);
  if (!tasks?.length) return 0;

  const ids = tasks.map((t) => t.id as string);
  const { data: ada, error: e2 } = await supabase
    .from("notifications")
    .select("ref_id")
    .eq("ref_type", "task")
    .in("ref_id", ids);
  if (e2) throw new Error(`notifikasi sedia ada: ${e2.message}`);
  const sudah = new Set((ada ?? []).map((n) => n.ref_id as string));

  const baharu = tasks
    .filter((t) => !sudah.has(t.id as string))
    .map((t) => ({
      user_id: null,
      title: `Latihan hari ini: ${t.title as string}`,
      body: "Buka Tugasan Latihan. Hantar bukti sebelum 11:59 malam ini.",
      link: "/portal/dashboard",
      ref_type: "task",
      ref_id: t.id as string,
      created_at: t.created_at as string,
      push_pending: true,
    }));
  if (baharu.length === 0) return 0;
  const { error: e3 } = await supabase.from("notifications").insert(baharu);
  if (e3) throw new Error(`cipta notifikasi: ${e3.message}`);
  return baharu.length;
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

  const pemain = await idPemain(supabase);
  // sendPush menganggap senarai kosong = SEMUA; jangan panggil tanpa pemain.
  if (pemain.length > 0) {
    for (const n of items) {
      await sendPush(supabase, {
        userIds: pemain,
        title: n.title,
        body: (n.body ?? "").split("\n")[0],
        url: n.link ?? "/portal/dashboard",
      });
    }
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
