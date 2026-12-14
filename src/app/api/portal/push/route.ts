import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { createServerSupabase } from "@/lib/supabase/server";
import { requireApprovedApi } from "@/lib/portal-guard";
import { hantarSelamatDatang } from "@/lib/hebahan-latihan";

// Simpan langganan push pengguna semasa.
const schema = z.object({
  endpoint: z.string().url(),
  keys: z.object({ p256dh: z.string(), auth: z.string() }),
});

export async function POST(request: Request) {
  // GATE ALLOWLIST — akaun mesti diluluskan admin sebelum apa-apa data disentuh.
  const gate = await requireApprovedApi();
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
    return NextResponse.json({ ok: false, error: "Data tidak sah." }, { status: 422 });
  }
  const supabase = await createServerSupabase();
  // Langganan pertama pengguna ini? Jika ya, terus hantar hebahan program aktif.
  const { count: sedia } = await supabase
    .from("push_subscriptions")
    .select("id", { head: true, count: "exact" })
    .eq("user_id", userId);
  const { error } = await supabase.from("push_subscriptions").upsert(
    {
      user_id: userId,
      endpoint: parsed.data.endpoint,
      p256dh: parsed.data.keys.p256dh,
      auth: parsed.data.keys.auth,
    },
    { onConflict: "endpoint" }
  );
  if (error) {
    console.error("[push] simpan gagal:", error.message);
    return NextResponse.json({ ok: false, error: "Gagal simpan langganan." }, { status: 500 });
  }
  if (sedia === 0) {
    try {
      await hantarSelamatDatang(supabase, userId);
    } catch (err) {
      // Langganan sudah tersimpan; kegagalan push selamat datang tidak menggagalkannya.
      console.error("[push] selamat datang gagal:", err);
    }
  }
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  // GATE ALLOWLIST — akaun mesti diluluskan admin sebelum apa-apa data disentuh.
  const gate = await requireApprovedApi();
  if (!gate.ok) return gate.response;

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.json({ ok: false, error: "Sila log masuk." }, { status: 401 });
  }
  const endpoint = new URL(request.url).searchParams.get("endpoint");
  if (!endpoint) {
    return NextResponse.json({ ok: false, error: "endpoint diperlukan." }, { status: 400 });
  }
  const supabase = await createServerSupabase();
  await supabase
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", endpoint)
    .eq("user_id", userId);
  return NextResponse.json({ ok: true });
}
