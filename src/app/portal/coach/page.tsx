import Link from "next/link";
import { redirect } from "next/navigation";
import { Users, Newspaper, ClipboardList, CalendarCheck, Inbox, Star, Activity, Swords, Trophy, ShoppingBag, CheckSquare } from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";
import { getMyRole, isCoach, isAdmin } from "@/lib/portal-auth";
import { requireCoachPage } from "@/lib/portal-guard";
import { memberName, preferredName } from "@/lib/names";
import { assessmentAverage } from "@/lib/assessments";
import { generateReport } from "@/lib/report";
import PortalNav from "@/components/portal/PortalNav";
import NewsForm from "@/components/portal/coach/NewsForm";
import TaskForm from "@/components/portal/coach/TaskForm";
import MembersPanel from "@/components/portal/coach/MembersPanel";
import SubmissionsReview from "@/components/portal/coach/SubmissionsReview";
import NewsAdminItem from "@/components/portal/coach/NewsAdminItem";
import TaskAdminItem from "@/components/portal/coach/TaskAdminItem";
import AttendancePanel from "@/components/portal/coach/AttendancePanel";
import AttendanceStats from "@/components/portal/coach/AttendanceStats";
import AssessmentForm from "@/components/portal/coach/AssessmentForm";
import FitnessPanel from "@/components/portal/coach/FitnessPanel";
import MatchPanel from "@/components/portal/coach/MatchPanel";
import AchievementsPanel from "@/components/portal/coach/AchievementsPanel";
import CoachSummary from "@/components/portal/coach/CoachSummary";
import ShopAdmin from "@/components/portal/coach/ShopAdmin";
import LegasiAdmin, { type LegasiRow } from "@/components/portal/coach/LegasiAdmin";
import OrderReview from "@/components/portal/coach/OrderReview";
import ReportPanel from "@/components/portal/coach/ReportPanel";
import AllowlistManager from "@/components/portal/admin/AllowlistManager";
import CoachTabs from "@/components/portal/coach/CoachTabs";

type Member = {
  clerk_user_id: string;
  full_name: string | null;
  display_name: string | null;
  year: string | null;
  class: string | null;
  role: string;
  banned: boolean;
  is_goalkeeper: boolean;
  gender: string | null;
};
type NewsRow = { id: string; title: string; body: string | null; published_at: string };
type TaskRow = {
  id: string;
  title: string;
  description: string | null;
  assigned_to: string | null;
  due_date: string | null;
  exceptions: { uid: string; note: string }[];
  created_at: string;
};
type SessionRow = { id: string; title: string; date: string | null; type: string };
type AttendanceRow = { session_id: string; user_id: string; status: string };
type SubmissionRow = {
  id: string;
  task_id: string;
  content: string | null;
  status: string;
  submitted_at: string;
  media_url: string | null;
  user_id: string;
  late: boolean;
  tasks: { title: string } | null;
};

// Hujung hari (11:59:59pm) waktu Malaysia (+08:00) pada satu tarikh.
const myEndOfDay = (date: string) => new Date(`${date}T23:59:59+08:00`).getTime();
// Lewat = dihantar selepas hujung tarikh akhir (waktu Malaysia).
// Dikira terus daripada masa hantar vs tarikh akhir — tak bergantung pada
// nilai `late` lama yang mungkin salah (bug zon masa dulu).
const isLate = (submittedAt: string, due: string | null | undefined) =>
  !!due && new Date(submittedAt).getTime() > myEndOfDay(due);

// Sentiasa render segar — elak Router Cache sajikan data lama selepas navigasi.
export const dynamic = "force-dynamic";

/**
 * Hall of Honour untuk panel jurulatih — draf DAN tersiar.
 *
 * TANGGA JATUH BALIK, dan sebab ia perlu wujud di sini. `tier` dan `stage`
 * ditambah pada masa berlainan, jadi pangkalan data boleh mempunyai kedua-
 * duanya, salah satu, atau tiada. Meminta lajur yang belum wujud menyebabkan
 * Supabase memulangkan RALAT untuk keseluruhan query — dan tab Legasi menjadi
 * kosong sepenuhnya, bukan sekadar kehilangan satu medan.
 *
 * Jadi kita menuruni tangga sehingga sesuatu berjaya. Portal tidak sepatutnya
 * gelap kerana migrasi belum dijalankan.
 *
 * `tier` dan `stage` MESTI diminta di sini. Tanpanya nilai tersimpan dengan
 * betul tetapi tidak pernah dibaca semula, jadi dropdown kembali ke "Belum
 * ditetapkan" selepas refresh dan kelihatan seperti Simpan yang gagal. Ia
 * bukan gagal; borang cuma tidak pernah diberitahu apa yang sudah ada.
 */
async function bacaLegasi(supabase: Awaited<ReturnType<typeof createServerSupabase>>) {
  const asas =
    "id, slug, record_no, cohort, full_name, name_first, name_last, result, category, " +
    "event, school, story, quote_text, quote_by, journey, photos, hero_image, " +
    "card_front, card_back, status, published_at, archived_at, " +
    "legacy_versions(version_no, captured_at)";

  for (const cols of [`tier, stage, ${asas}`, `tier, ${asas}`, asas]) {
    const res = await supabase
      .from("legacy_records")
      .select(cols)
      .order("cohort", { ascending: false })
      .order("record_no", { ascending: true });
    if (!res.error) return res;
  }
  return { data: [], error: null };
}

// Tamat = lepas 11:59:59pm waktu Malaysia (+08:00) pada tarikh akhir.
// Tugasan berjadual: belum keluar kepada pemain (created_at masa depan).
const scheduledFor = (t: TaskRow) =>
  new Date(t.created_at).getTime() > Date.now()
    ? new Date(t.created_at).toLocaleString("ms-MY", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kuala_Lumpur",
      })
    : null;
const isPastDue = (t: TaskRow) => !!t.due_date && Date.now() > myEndOfDay(t.due_date);

export default async function CoachPage() {
  // Pengawal: hanya coach/admin boleh masuk.
  // GATE: log masuk + diluluskan + peranan jurulatih/admin.
  const access = await requireCoachPage();
  const role = access.role;
  const admin = isAdmin(role);

  const supabase = await createServerSupabase();
  const [membersRes, newsRes, tasksRes, sessionsRes, attendanceRes, subsRes, allSubsRes, assessmentsRes, fitnessRes, seasonsRes, matchesRes, matchStatsRes, achievementsRes, legasiRes] =
    await Promise.all([
      supabase
        .from("users")
        .select("clerk_user_id, full_name, display_name, year, class, role, banned, is_goalkeeper, gender")
        .order("full_name", { ascending: true }),
      supabase.from("news").select("id, title, body, published_at").order("published_at", { ascending: false }).limit(10),
      supabase.from("tasks").select("id, title, description, assigned_to, due_date, exceptions, created_at").order("created_at", { ascending: false }).limit(40),
      supabase.from("sessions").select("id, title, date, type").order("created_at", { ascending: false }).limit(30),
      supabase.from("attendance").select("session_id, user_id, status"),
      supabase
        .from("submissions")
        .select("id, task_id, content, status, submitted_at, media_url, user_id, late, tasks(title)")
        .order("submitted_at", { ascending: false })
        .limit(200),
      supabase.from("submissions").select("task_id, user_id, status, late, submitted_at"),
      supabase
        .from("assessments")
        .select("user_id, type, scores, assessed_on")
        .order("assessed_on", { ascending: false }),
      supabase
        .from("fitness_tests")
        .select("user_id, tested_on, results")
        .order("tested_on", { ascending: true }),
      supabase.from("seasons").select("id, name, closed, team").order("created_at", { ascending: false }),
      supabase
        .from("matches")
        .select("id, season_id, opponent, match_date, venue, competition, category, our_score, opp_score")
        .order("match_date", { ascending: false }),
      supabase.from("match_stats").select("id, match_id, user_id, position, stats"),
      supabase
        .from("achievements")
        .select("id, season_id, category, award, player_id, event")
        .order("created_at", { ascending: false }),
      bacaLegasi(supabase),
    ]);

  const members = (membersRes.data ?? []) as unknown as Member[];
  const news = (newsRes.data ?? []) as unknown as NewsRow[];
  const legasiRecords = (legasiRes.data ?? []) as unknown as LegasiRow[];
  const tasks = (tasksRes.data ?? []) as unknown as TaskRow[];
  const sessions = (sessionsRes.data ?? []) as unknown as SessionRow[];
  const attendance = (attendanceRes.data ?? []) as unknown as AttendanceRow[];
  const subs = (subsRes.data ?? []) as unknown as SubmissionRow[];
  const nameById = new Map(
    members.map((m) => [m.clerk_user_id, memberName(m.full_name, m.display_name)])
  );
  // Nama bersih (pilihan coach, tanpa kurungan) — untuk Ringkasan & Laporan.
  const cleanNameById = new Map(
    members.map((m) => [m.clerk_user_id, preferredName(m.full_name, m.display_name)])
  );

  // Skor penilaian TERKINI ikut `${userId}:${type}` (untuk pra-isi borang).
  const assessmentRows = (assessmentsRes.data ?? []) as unknown as {
    user_id: string;
    type: string;
    scores: Record<string, number>;
    assessed_on: string;
  }[];
  const latestAssessment: Record<string, Record<string, number>> = {};
  for (const a of assessmentRows) {
    const key = `${a.user_id}:${a.type}`;
    if (!latestAssessment[key]) latestAssessment[key] = a.scores ?? {}; // tersusun desc → pertama = terkini
  }
  // Sejarah ujian kecergasan ikut pemain (untuk PB/graf).
  const fitnessRows = (fitnessRes.data ?? []) as unknown as {
    user_id: string;
    tested_on: string;
    results: Record<string, number>;
  }[];
  const fitnessByUser: Record<string, { tested_on: string; results: Record<string, number> }[]> = {};
  for (const f of fitnessRows) {
    (fitnessByUser[f.user_id] ??= []).push({ tested_on: f.tested_on, results: f.results ?? {} });
  }

  const seasons = (seasonsRes.data ?? []) as unknown as { id: string; name: string; closed: boolean; team: string }[];
  const matches = (matchesRes.data ?? []) as unknown as {
    id: string;
    season_id: string | null;
    opponent: string;
    match_date: string | null;
    venue: string | null;
    competition: string | null;
    category: string | null;
    our_score: number | null;
    opp_score: number | null;
  }[];
  const matchStats = (matchStatsRes.data ?? []) as unknown as {
    id: string;
    match_id: string;
    user_id: string;
    position: string | null;
    stats: Record<string, number>;
  }[];

  const achievements = (achievementsRes.data ?? []) as unknown as {
    id: string;
    season_id: string | null;
    category: string;
    award: string;
    player_id: string | null;
    event: string | null;
  }[];

  // ── Fasa 7: Ringkasan jurulatih ──
  const playerList = members.filter((m) => m.role === "member" && !m.banned);
  const nameOf = (id: string) => cleanNameById.get(id) || "Ahli";

  const totalSessionsCount = sessions.length;
  const presentCount = new Map<string, number>();
  for (const a of attendance) {
    if (a.status === "present") presentCount.set(a.user_id, (presentCount.get(a.user_id) ?? 0) + 1);
  }

  const goalsByUser = new Map<string, number>();
  const savesByUser = new Map<string, number>();
  for (const s of matchStats) {
    const g = s.stats?.goals ?? 0;
    if (g) goalsByUser.set(s.user_id, (goalsByUser.get(s.user_id) ?? 0) + g);
    const sv = s.stats?.save ?? 0;
    if (sv) savesByUser.set(s.user_id, (savesByUser.get(s.user_id) ?? 0) + sv);
  }

  // Siri penilaian kemahiran (untuk "paling meningkat"); assessmentRows tersusun desc.
  const skillSeries = new Map<string, number[]>();
  for (const r of assessmentRows) {
    if (r.type !== "skill_field") continue;
    const arr = skillSeries.get(r.user_id) ?? [];
    arr.push(assessmentAverage("skill_field", r.scores)); // desc: [0]=terkini
    skillSeries.set(r.user_id, arr);
  }

  type Leader = { name: string; value: string } | null;
  // Pengira pemenang untuk satu kumpulan pemain (dipanggil per-jantina).
  const computeLeaders = (players: typeof playerList) => {
    let mostImproved: Leader = null;
    let bestAttendance: Leader = null;
    let topScorer: Leader = null;
    let bestGK: Leader = null;
    let topImpDelta = 0;
    let topAttPct = -1;
    let topGoals = 0;
    let topSaves = 0;
    for (const m of players) {
      const id = m.clerk_user_id;
      const arr = skillSeries.get(id);
      if (arr && arr.length >= 2) {
        const delta = arr[0] - arr[arr.length - 1];
        if (delta > 0 && delta > topImpDelta) {
          topImpDelta = delta;
          mostImproved = { name: nameOf(id), value: `+${Math.round(delta * 10) / 10}` };
        }
      }
      if (totalSessionsCount > 0) {
        const pct = Math.round(((presentCount.get(id) ?? 0) / totalSessionsCount) * 100);
        if (pct > topAttPct) {
          topAttPct = pct;
          bestAttendance = { name: nameOf(id), value: `${pct}%` };
        }
      }
      const g = goalsByUser.get(id) ?? 0;
      if (g > topGoals) {
        topGoals = g;
        topScorer = { name: nameOf(id), value: `${g} gol` };
      }
      if (m.is_goalkeeper) {
        const sv = savesByUser.get(id) ?? 0;
        if (sv > topSaves) {
          topSaves = sv;
          bestGK = { name: nameOf(id), value: `${sv} save` };
        }
      }
    }
    return { mostImproved, bestAttendance, topScorer, bestGK };
  };

  const malePlayers = playerList.filter((m) => m.gender === "Lelaki");
  const femalePlayers = playerList.filter((m) => m.gender === "Perempuan");
  const leadersMale = computeLeaders(malePlayers);
  const leadersFemale = computeLeaders(femalePlayers);

  // Jumlah statistik perlawanan setiap pemain (untuk laporan ringkas).
  const matchTotalsByUser = new Map<string, Record<string, number>>();
  for (const s of matchStats) {
    const acc = matchTotalsByUser.get(s.user_id) ?? {};
    for (const [k, v] of Object.entries(s.stats ?? {})) acc[k] = (acc[k] ?? 0) + v;
    matchTotalsByUser.set(s.user_id, acc);
  }

  // Laporan ringkas (paparan portal) setiap pemain; versi cetak A4 di /portal/report/[id].
  const reportPlayers = playerList.map((m) => {
    const id = m.clerk_user_id;
    const att =
      totalSessionsCount > 0
        ? Math.round(((presentCount.get(id) ?? 0) / totalSessionsCount) * 100)
        : null;
    const report = generateReport({
      isGoalkeeper: !!m.is_goalkeeper,
      skill: latestAssessment[`${id}:${m.is_goalkeeper ? "skill_gk" : "skill_field"}`] ?? null,
      coachEval: latestAssessment[`${id}:coach_eval`] ?? null,
      attendancePct: att,
      matchTotals: matchTotalsByUser.get(id) ?? {},
    });
    return { id, name: nameOf(id), report };
  });

  // Top pemain — purata gabungan kemahiran + penilaian jurulatih + kehadiran
  // (skala 10). Diasingkan ikut jantina supaya adil (tak didominasi satu pihak).
  const scoredPlayers = playerList
    .map((m) => {
      const id = m.clerk_user_id;
      const parts: number[] = [];
      const sk = latestAssessment[`${id}:skill_field`];
      if (sk) parts.push(assessmentAverage("skill_field", sk));
      const ce = latestAssessment[`${id}:coach_eval`];
      if (ce) parts.push(assessmentAverage("coach_eval", ce));
      if (totalSessionsCount > 0) parts.push(((presentCount.get(id) ?? 0) / totalSessionsCount) * 10);
      const score = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 0;
      return { name: nameOf(id), score: Math.round(score * 10) / 10, gender: m.gender };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score);

  const topMale = scoredPlayers.filter((p) => p.gender === "Lelaki").slice(0, 10);
  const topFemale = scoredPlayers.filter((p) => p.gender === "Perempuan").slice(0, 10);
  const topOther = scoredPlayers
    .filter((p) => p.gender !== "Lelaki" && p.gender !== "Perempuan")
    .slice(0, 10);

  // Ahli aktif (bukan diban) — untuk semua senarai tindakan (task, kehadiran).
  const activeMembers = members.filter((m) => !m.banned);
  const playerMembers = members
    .filter((m) => m.role === "member" && !m.banned)
    .map((m) => ({
      clerk_user_id: m.clerk_user_id,
      full_name: m.full_name,
      display_name: m.display_name,
      is_goalkeeper: m.is_goalkeeper,
    }));

  // Tarikh akhir setiap task — untuk kira "Lewat" terus di tab coach.
  const dueById = new Map(tasks.map((t) => [t.id, t.due_date]));

  const submissions = subs.map((s) => ({
    id: s.id,
    task_id: s.task_id,
    content: s.content,
    status: s.status,
    submitted_at: s.submitted_at,
    media_url: s.media_url,
    late: isLate(s.submitted_at, dueById.get(s.task_id)),
    task_title: s.tasks?.title ?? "Tugasan",
    member_name: nameById.get(s.user_id) || "Ahli",
  }));
  // Hantaran ikut task + helper "lepas tarikh akhir" (selepas 11:59pm hari akhir).
  const subsByTask = new Map<string, typeof submissions>();
  for (const s of submissions) {
    const arr = subsByTask.get(s.task_id) ?? [];
    arr.push(s);
    subsByTask.set(s.task_id, arr);
  }
  // Task lepas tarikh akhir = arkib (hantaran kuncup dalam task itu).
  // Hantaran task AKTIF kekal di seksyen "Semak Hantaran" di bawah.
  const pastDueTaskIds = new Set(tasks.filter(isPastDue).map((t) => t.id));
  const activeSubmissions = submissions.filter((s) => !pastDueTaskIds.has(s.task_id));

  // Peratusan penghantaran (admin sahaja) — berdasarkan AHLI aktif sahaja
  // (bukan admin/coach, dan bukan yang diban).
  const allSubs = (allSubsRes.data ?? []) as unknown as {
    task_id: string;
    user_id: string;
    status: string;
    late: boolean;
    submitted_at: string;
  }[];
  const memberIds = new Set(
    members
      .filter((m) => m.role === "member" && !m.banned)
      .map((m) => m.clerk_user_id)
  );
  const memberCount = memberIds.size;

  // Kiraan setiap task (ahli aktif sahaja).
  const byTask = new Map<string, { submitted: number; reviewed: number; revise: number; late: number }>();
  for (const s of allSubs) {
    if (!memberIds.has(s.user_id)) continue;
    const acc = byTask.get(s.task_id) ?? { submitted: 0, reviewed: 0, revise: 0, late: 0 };
    acc.submitted += 1;
    if (s.status === "reviewed") acc.reviewed += 1;
    if (s.status === "revise") acc.revise += 1;
    if (isLate(s.submitted_at, dueById.get(s.task_id))) acc.late += 1;
    byTask.set(s.task_id, acc);
  }
  const taskSummary = (t: TaskRow) => {
    // Sasaran: 1 ahli jika ditugaskan khusus; jika tidak, semua ahli aktif.
    const target = t.assigned_to ? (memberIds.has(t.assigned_to) ? 1 : 0) : memberCount;
    const c = byTask.get(t.id) ?? { submitted: 0, reviewed: 0, revise: 0, late: 0 };
    const pct = target > 0 ? Math.round((c.submitted / target) * 100) : 0;
    // Tidak hantar: ahli yang langsung tak hantar SELEPAS tarikh akhir tamat.
    // (Sebelum tamat, mereka cuma "belum hantar lagi" — bukan dikira gagal.)
    const notSubmitted = isPastDue(t) ? Math.max(0, target - c.submitted) : 0;
    return { target, ...c, notSubmitted, pct };
  };
  const avgSubmissionPct = tasks.length
    ? Math.round(tasks.reduce((sum, t) => sum + taskSummary(t).pct, 0) / tasks.length)
    : 0;

  // ── Kedai (admin sahaja) — produk, variasi, edisi, tetapan ──
  let shopProducts: Record<string, unknown>[] = [];
  let shopVariants: Record<string, unknown>[] = [];
  let shopEditions: Record<string, unknown>[] = [];
  let shopOrders: Record<string, unknown>[] = [];
  let shopDiscounts: Record<string, unknown>[] = [];
  let shopBatches: Record<string, unknown>[] = [];
  let shopSettings = {
    pakej_discount_percent: 0,
    pakej_min_items: 2,
    current_batch: null as string | null,
  };
  if (admin) {
    const [pRes, vRes, eRes, sRes, oRes, dRes, bRes] = await Promise.all([
      supabase.from("shop_products").select("*"),
      supabase.from("shop_variants").select("*").order("sort_order", { ascending: true }),
      supabase.from("jersey_editions").select("*").order("sort_order", { ascending: true }),
      supabase.from("shop_settings").select("*").eq("id", 1).maybeSingle(),
      supabase.from("shop_orders").select("*").order("created_at", { ascending: false }),
      supabase.from("shop_discounts").select("*").order("sort_order", { ascending: true }),
      supabase.from("shop_batches").select("*").order("opened_at", { ascending: false }),
    ]);
    shopProducts = (pRes.data ?? []) as Record<string, unknown>[];
    shopVariants = (vRes.data ?? []) as Record<string, unknown>[];
    shopEditions = (eRes.data ?? []) as Record<string, unknown>[];
    shopOrders = (oRes.data ?? []) as Record<string, unknown>[];
    shopDiscounts = (dRes.data ?? []) as Record<string, unknown>[];
    shopBatches = (bRes.data ?? []) as Record<string, unknown>[];
    if (sRes.data) shopSettings = sRes.data as typeof shopSettings;
  }

  const sectionTitle =
    "mb-4 flex items-center gap-2 font-sans text-sm font-semibold uppercase tracking-wider text-muted";

  return (
    <div className="mx-auto max-w-3xl px-6 py-10">
      <PortalNav badge="Jurulatih" />

      <h1 className="display mt-8 text-4xl text-paper">Panel Jurulatih</h1>
      <p className="mt-2 font-sans text-sm text-muted">
        <Link href="/portal/dashboard" className="text-amber hover:underline">
          ← Kembali ke dashboard ahli
        </Link>
      </p>

      <CoachTabs
        tabs={[
          {
            id: "ringkasan",
            label: "Ringkasan",
            content: (
              <section>
                <h2 className={sectionTitle}>
                  <Trophy className="h-4 w-4" /> Ringkasan Pasukan
                </h2>
                <CoachSummary
                  totalPlayers={playerList.length}
                  maleCount={malePlayers.length}
                  femaleCount={femalePlayers.length}
                  leadersMale={leadersMale}
                  leadersFemale={leadersFemale}
                  topMale={topMale}
                  topFemale={topFemale}
                  topOther={topOther}
                />
              </section>
            ),
          },
          {
            id: "ahli",
            label: "Ahli",
            content: (
              <section>
                <h2 className={sectionTitle}>
                  <Users className="h-4 w-4" /> Ahli
                </h2>
                <MembersPanel members={members} admin={admin} />
              </section>
            ),
          },
          {
            id: "kehadiran",
            label: "Kehadiran",
            content: (
              <section>
                <h2 className={sectionTitle}>
                  <CalendarCheck className="h-4 w-4" /> Rekod Kehadiran
                </h2>
                <AttendancePanel
                  sessions={sessions}
                  members={activeMembers.map((m) => ({
                    clerk_user_id: m.clerk_user_id,
                    full_name: memberName(m.full_name, m.display_name),
                    role: m.role,
                  }))}
                  attendance={attendance}
                />
                <h3 className="mb-3 mt-8 font-sans text-xs font-semibold uppercase tracking-wider text-muted">
                  📊 Statistik Kehadiran
                </h3>
                <AttendanceStats members={members} sessions={sessions} attendance={attendance} />
              </section>
            ),
          },
          {
            id: "tugasan",
            label: "Tugasan",
            content: (
              <section>
                <h2 className={sectionTitle}>
                  <ClipboardList className="h-4 w-4" /> Beri Tugasan
                </h2>
                {admin && (
                  <div className="mb-4 flex items-center gap-3 rounded-xl border border-amber/40 bg-amber/10 px-5 py-3">
                    <span className="display text-2xl text-amber">{avgSubmissionPct}%</span>
                    <span className="font-sans text-sm text-paper/90">
                      Purata penghantaran ahli ({memberCount}{" "}
                      {memberCount === 1 ? "ahli" : "ahli"})
                    </span>
                  </div>
                )}
                <TaskForm
                  members={activeMembers.map((m) => ({ clerk_user_id: m.clerk_user_id, full_name: memberName(m.full_name, m.display_name) }))}
                />
                {tasks.length > 0 ? (
                  <div className="mt-4 flex flex-col gap-2">
                    {tasks.map((t) => (
                      <TaskAdminItem
                        key={t.id}
                        task={t}
                        members={activeMembers.map((m) => ({
                          clerk_user_id: m.clerk_user_id,
                          full_name: memberName(m.full_name, m.display_name),
                        }))}
                        assigneeName={
                          t.assigned_to
                            ? nameById.get(t.assigned_to) || "ahli"
                            : "Semua ahli"
                        }
                        summary={taskSummary(t)}
                        submissions={subsByTask.get(t.id) ?? []}
                        archived={isPastDue(t)}
                        scheduledFor={scheduledFor(t)}
                        defaultOpen={!isPastDue(t)}
                      />
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 font-sans text-sm text-muted">Belum ada tugasan.</p>
                )}

                <h3 className="mb-4 mt-10 flex items-center gap-2 font-sans text-sm font-semibold uppercase tracking-wider text-muted">
                  <Inbox className="h-4 w-4" /> Semak Hantaran Tugasan
                </h3>
                <SubmissionsReview submissions={activeSubmissions} />
              </section>
            ),
          },
          {
            id: "penilaian",
            label: "Penilaian",
            content: (
              <section>
                <h2 className={sectionTitle}>
                  <Star className="h-4 w-4" /> Penilaian Pemain
                </h2>
                {playerMembers.length > 0 ? (
                  <AssessmentForm members={playerMembers} latest={latestAssessment} />
                ) : (
                  <p className="font-sans text-sm text-muted">Belum ada ahli untuk dinilai.</p>
                )}

                <h3 className="mb-4 mt-10 flex items-center gap-2 font-sans text-sm font-semibold uppercase tracking-wider text-muted">
                  <Activity className="h-4 w-4" /> Ujian Kecergasan
                </h3>
                {playerMembers.length > 0 ? (
                  <FitnessPanel members={playerMembers} history={fitnessByUser} />
                ) : (
                  <p className="font-sans text-sm text-muted">Belum ada ahli untuk diuji.</p>
                )}
              </section>
            ),
          },
          {
            id: "perlawanan",
            label: "Perlawanan",
            content: (
              <section>
                <h2 className={sectionTitle}>
                  <Swords className="h-4 w-4" /> Perlawanan
                </h2>
                {playerMembers.length > 0 ? (
                  <MatchPanel seasons={seasons} matches={matches} players={playerMembers} statsRows={matchStats} />
                ) : (
                  <p className="font-sans text-sm text-muted">Belum ada pemain.</p>
                )}
              </section>
            ),
          },
          {
            id: "laporan",
            label: "Laporan",
            content: (
              <section>
                <h2 className={sectionTitle}>Laporan Kemenjadian</h2>
                <ReportPanel players={reportPlayers} />
              </section>
            ),
          },
          {
            id: "pencapaian",
            label: "Pencapaian",
            content: (
              <section>
                <h2 className={sectionTitle}>
                  <Trophy className="h-4 w-4" /> Pencapaian
                </h2>
                <AchievementsPanel
                  players={playerMembers}
                  seasons={seasons}
                  achievements={achievements}
                />
              </section>
            ),
          },
          {
            id: "legasi",
            label: "Legasi",
            content: (
              <section>
                <h2 className={sectionTitle}>
                  <Trophy className="h-4 w-4" /> Hall of Honour
                </h2>
                <LegasiAdmin records={legasiRecords} />
              </section>
            ),
          },
          {
            id: "berita",
            label: "Berita",
            content: (
              <section>
                <h2 className={sectionTitle}>
                  <Newspaper className="h-4 w-4" /> Post Berita
                </h2>
                <NewsForm />
                {news.length > 0 && (
                  <div className="mt-4 flex flex-col gap-1">
                    {news.map((n) => (
                      <NewsAdminItem key={n.id} news={n} />
                    ))}
                  </div>
                )}
              </section>
            ),
          },
          {
            id: "kelulusan",
            label: "Kelulusan",
            content: (
              <section>
                <h2 className={sectionTitle}>
                  <CheckSquare className="h-4 w-4" /> Allowlist Portal
                </h2>
                <p className="text-muted mb-6 font-sans text-sm">
                  Pra-luluskan emel, atau luluskan/tolak sign up baharu.
                  Sesiapa yang tiada di sini TIDAK boleh masuk portal.
                </p>
                <AllowlistManager />
              </section>
            ),
          },
          ...(admin
            ? [
                {
                  id: "tempahan",
                  label: "Tempahan",
                  content: (
                    <section>
                      <h2 className={sectionTitle}>
                        <ShoppingBag className="h-4 w-4" /> Urus Tempahan Pasukan
                      </h2>
                      {/* key = slot semasa: bila slot baharu dibuka, panel ini
                          dipasang semula supaya pemilih terus menunjuk slot
                          baharu, bukan slot lama yang tersangkut dalam state. */}
                      <OrderReview
                        key={shopSettings.current_batch ?? "tanpa-slot"}
                        orders={shopOrders as never}
                        batches={shopBatches as never}
                        currentBatch={shopSettings.current_batch ?? null}
                      />
                      <ShopAdmin
                        products={shopProducts as never}
                        variants={shopVariants as never}
                        editions={shopEditions as never}
                        settings={shopSettings}
                        discounts={shopDiscounts as never}
                        batches={shopBatches as never}
                      />
                    </section>
                  ),
                },
              ]
            : []),
        ]}
      />
    </div>
  );
}
