import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";
import { requireCoachApi } from "@/lib/portal-guard";
import { pushKepadaPemain } from "@/lib/hebahan-latihan";
import { sendPush } from "@/lib/push";

// Coach cipta tugasan. assignedTo kosong = semua ahli.
// Pengecualian dalam tugasan umum: ahli + arahan/limit khas.
const exceptionSchema = z
  .array(z.object({ uid: z.string().min(1), note: z.string().trim().min(1).max(500) }))
  .max(50)
  .optional();

const tarikh = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const schema = z
  .object({
    title: z.string().trim().min(1, { message: "Tajuk diperlukan." }).max(200),
    description: z.string().trim().max(2000).optional().or(z.literal("")),
    dueDate: z.string().optional().or(z.literal("")),
    assignedTo: z.string().optional().or(z.literal("")),
    exceptions: exceptionSchema,
    // Tarikh keluar: tugasan disorok daripada pemain hingga 6 pagi MYT hari itu,
    // kemudian cron harian (keep-alive, 6 pagi) hebah notifikasi + push.
    releaseDate: tarikh.optional().or(z.literal("")),
  })
  .refine((d) => !d.releaseDate || !d.dueDate || d.dueDate >= d.releaseDate, {
    message: "Tarikh akhir mesti sama atau selepas tarikh keluar.",
    path: ["dueDate"],
  });

// 6 pagi MYT pada tarikh keluar, sama dengan jadual cron hebahan.
const masaKeluar = (date: string) => new Date(`${date}T06:00:00+08:00`);

export async function POST(request: Request) {
  // GATE ALLOWLIST — akaun mesti diluluskan admin sebelum apa-apa data disentuh.
  const gate = await requireCoachApi();
  if (!gate.ok) return gate.response;

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ ok: false, error: "Sila log masuk." }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Permintaan tidak sah." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, errors: parsed.error.flatten().fieldErrors },
      { status: 422 }
    );
  }
  const d = parsed.data;
  const keluar = d.releaseDate ? masaKeluar(d.releaseDate) : null;
  const dijadual = !!keluar && keluar.getTime() > Date.now();

  const supabase = await createServerSupabase();
  const { data: created, error } = await supabase
    .from("tasks")
    .insert({
      title: d.title,
      description: d.description || null,
      due_date: d.dueDate || null,
      assigned_to: d.assignedTo || null,
      // Pengecualian hanya untuk tugasan umum (Semua ahli).
      exceptions: d.assignedTo ? [] : d.exceptions ?? [],
      created_by: userId,
      ...(dijadual ? { created_at: keluar.toISOString() } : {}),
    })
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("[coach/task] gagal:", error.message);
    return NextResponse.json(
      { ok: false, error: "Gagal cipta tugasan (mungkin anda bukan jurulatih)." },
      { status: 403 }
    );
  }

  // Dijadualkan: notifikasi + push dibuat oleh cron pada hari keluar.
  if (dijadual) return NextResponse.json({ ok: true, dijadual: true });

  // Notifikasi (kepada ahli tertentu, atau broadcast jika "Semua ahli").
  // ref_* supaya notifikasi turut terpadam bila tugasan dipadam.
  await supabase.from("notifications").insert({
    user_id: d.assignedTo || null,
    title: `Tugasan baharu: ${d.title}`,
    link: "/portal/dashboard",
    ref_type: "task",
    ref_id: created?.id ?? null,
  });

  // Push serta-merta ke telefon (ahli tertentu, atau semua pemain).
  try {
    const push = { title: `Tugasan baharu: ${d.title}`, body: "Buka Tugasan Latihan.", url: "/portal/dashboard" };
    if (d.assignedTo) await sendPush(supabase, { userIds: [d.assignedTo], ...push });
    else await pushKepadaPemain(supabase, push);
  } catch (err) {
    // Tugasan sudah tersimpan; kegagalan push tidak menggagalkannya.
    console.error("[coach/task] push gagal:", err);
  }

  return NextResponse.json({ ok: true });
}

// Edit tugasan.
const editSchema = z.object({
  id: z.string().uuid(),
  title: z.string().trim().min(1, { message: "Tajuk diperlukan." }).max(200),
  description: z.string().trim().max(2000).optional().or(z.literal("")),
  dueDate: z.string().optional().or(z.literal("")),
  assignedTo: z.string().optional().or(z.literal("")),
  exceptions: exceptionSchema,
});

export async function PATCH(request: Request) {
  // GATE ALLOWLIST — akaun mesti diluluskan admin sebelum apa-apa data disentuh.
  const gate = await requireCoachApi();
  if (!gate.ok) return gate.response;

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ ok: false, error: "Sila log masuk." }, { status: 401 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Permintaan tidak sah." }, { status: 400 });
  }
  const parsed = editSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Data tidak sah." }, { status: 422 });
  }
  const d = parsed.data;
  const supabase = await createServerSupabase();
  const { error } = await supabase
    .from("tasks")
    .update({
      title: d.title,
      description: d.description || null,
      due_date: d.dueDate || null,
      assigned_to: d.assignedTo || null,
      exceptions: d.assignedTo ? [] : d.exceptions ?? [],
    })
    .eq("id", d.id);
  if (error) {
    console.error("[coach/task] edit gagal:", error.message);
    return NextResponse.json({ ok: false, error: "Gagal kemas kini tugasan." }, { status: 403 });
  }
  return NextResponse.json({ ok: true });
}

// Padam tugasan (RLS: hanya coach/admin). Hantaran berkaitan turut terpadam (cascade).
export async function DELETE(request: Request) {
  // GATE ALLOWLIST — akaun mesti diluluskan admin sebelum apa-apa data disentuh.
  const gate = await requireCoachApi();
  if (!gate.ok) return gate.response;

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ ok: false, error: "Sila log masuk." }, { status: 401 });
  }
  const id = new URL(request.url).searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, error: "id diperlukan." }, { status: 400 });
  }

  const supabase = await createServerSupabase();

  // Hantaran task ini akan terpadam (cascade) — ambil id-nya dulu supaya
  // notifikasi "disemak/minta ulang" berkaitan turut boleh dipadam.
  const { data: subs } = await supabase.from("submissions").select("id").eq("task_id", id);
  const subIds = (subs ?? []).map((s) => s.id as string);

  const { error } = await supabase.from("tasks").delete().eq("id", id);
  if (error) {
    console.error("[coach/task] padam gagal:", error.message);
    return NextResponse.json({ ok: false, error: "Gagal padam." }, { status: 403 });
  }

  // Buang notifikasi berkaitan supaya tak tertinggal di loceng.
  await supabase.from("notifications").delete().eq("ref_type", "task").eq("ref_id", id);
  if (subIds.length > 0) {
    await supabase.from("notifications").delete().eq("ref_type", "submission").in("ref_id", subIds);
  }

  return NextResponse.json({ ok: true });
}
