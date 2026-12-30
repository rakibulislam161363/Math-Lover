"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Activity, ArrowRight, ArrowUpRight, BookOpen, CalendarClock, CircleDollarSign, Clock3, GraduationCap, Layers3, UsersRound, Zap } from "lucide-react";
import { getAdminBatches, getAdminCourses, getAdminEnrollments } from "@/api/admin.api";
import { getBatchSessions, type LiveSession } from "@/api/live-classes.api";
import { getAdminPaymentHistory, type AdminPayment } from "@/api/payments.api";
import { useLanguage } from "@/providers/language.provider";

type DashboardData = {
  courses: Awaited<ReturnType<typeof getAdminCourses>>;
  batches: Awaited<ReturnType<typeof getAdminBatches>>;
  enrollments: Awaited<ReturnType<typeof getAdminEnrollments>>;
  payments: AdminPayment[];
  sessions: LiveSession[];
};

async function loadDashboard(): Promise<DashboardData> {
  const [courses, batches, enrollments, paymentResult] = await Promise.all([
    getAdminCourses(), getAdminBatches(), getAdminEnrollments(), getAdminPaymentHistory().catch(() => []),
  ]);
  const sessionResults = await Promise.allSettled(batches.map((batch) => getBatchSessions(batch.id)));
  return { courses, batches, enrollments, payments: paymentResult, sessions: sessionResults.flatMap((result) => result.status === "fulfilled" ? result.value : []) };
}

function dayKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function money(amount: number) {
  return `৳${amount.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`;
}

function shortDate(value: string) {
  return new Intl.DateTimeFormat("en-BD", { month: "short", day: "numeric" }).format(new Date(value));
}

export default function AdminDashboardPage() {
  const { t } = useLanguage();
  const { data, isPending, isError } = useQuery({ queryKey: ["admin-dashboard"], queryFn: loadDashboard, staleTime: 60_000 });

  if (isPending) return <DashboardSkeleton />;
  if (isError || !data) return <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6"><p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-500/[.06] p-4 text-sm text-rose-200">{t("Could not load admin dashboard data. Please refresh and try again.")}</p></main>;

  const activeStudents = new Set(data.enrollments.filter((item) => ["ACTIVE", "COMPLETED"].includes(item.status)).map((item) => item.student.id)).size;
  const successfulPayments = data.payments.filter((payment) => payment.status === "SUCCESS");
  const revenue = successfulPayments.filter((payment) => payment.currency === "BDT").reduce((sum, payment) => sum + Number(payment.amount), 0);
  const now = new Date();
  const upcomingSessions = data.sessions.filter((session) => new Date(session.startsAt) >= now && !["CANCELLED", "COMPLETED"].includes(session.status)).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const batchCounts = data.batches.map((batch) => ({ ...batch, students: data.enrollments.filter((item) => item.batch.id === batch.id && item.status === "ACTIVE").length })).sort((a, b) => b.students - a.students).slice(0, 4);
  const maxBatchStudents = Math.max(1, ...batchCounts.map((batch) => batch.students));

  const chartDays = Array.from({ length: 30 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (29 - index));
    return { key: dayKey(date), date, amount: 0 };
  });
  const chartMap = new Map(chartDays.map((day) => [day.key, day]));
  successfulPayments.filter((payment) => payment.currency === "BDT").forEach((payment) => {
    const day = chartMap.get(dayKey(new Date(payment.validatedAt || payment.createdAt)));
    if (day) day.amount += Number(payment.amount);
  });
  const chartMax = Math.max(1, ...chartDays.map((day) => day.amount));
  const chartPoints = chartDays.map((day, index) => `${8 + index * (584 / 29)},${155 - (day.amount / chartMax) * 118}`).join(" ");

  const activities = [
    ...data.enrollments.filter((item) => ["ACTIVE", "COMPLETED"].includes(item.status)).map((item) => ({ key: `enrollment-${item.id}`, title: `${item.student.fullName} enrolled in ${item.batch.title}`, date: item.enrolledAt, kind: "enrollment" as const })),
    ...successfulPayments.map((payment) => ({ key: `payment-${payment.id}`, title: `Payment received from ${payment.student.fullName}`, date: payment.validatedAt || payment.createdAt, kind: "payment" as const })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).slice(0, 5);

  const stats = [
    { label: t("Total Students"), value: activeStudents.toLocaleString("en-BD"), detail: t("Active and completed enrollments"), icon: UsersRound, color: "text-sky-300", tint: "bg-sky-500/15" },
    { label: t("Total Courses"), value: data.courses.length.toLocaleString("en-BD"), detail: t("Published and draft courses"), icon: BookOpen, color: "text-blue-300", tint: "bg-blue-500/15" },
    { label: t("Upcoming Live Classes"), value: upcomingSessions.length.toLocaleString("en-BD"), detail: t("Scheduled across all batches"), icon: CalendarClock, color: "text-violet-300", tint: "bg-violet-500/15" },
    { label: t("Received Revenue"), value: money(revenue), detail: `${successfulPayments.length} ${t("successful payments")}`, icon: CircleDollarSign, color: "text-amber-300", tint: "bg-amber-500/15" },
  ];

  return <main className="mx-auto w-full max-w-[1440px] px-3 py-4 sm:px-5 sm:py-5 xl:px-7">
    <section id="dashboard" className="relative scroll-mt-20 overflow-hidden rounded-2xl border border-blue-500/45 bg-[radial-gradient(ellipse_at_70%_30%,rgba(29,78,216,.33),transparent_45%),linear-gradient(110deg,#07142e,#06112a_60%,#081b46)] px-5 py-5 sm:px-7">
      <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-32 size-80 rounded-full border border-blue-400/10 shadow-[0_0_0_24px_rgba(37,99,235,.04),0_0_0_52px_rgba(37,99,235,.035)]" />
      <div className="relative flex flex-wrap items-center justify-between gap-4"><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-300">{t("Platform overview")}</p><h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">{t("Welcome back,")}<br className="sm:hidden" /> <span className="text-sky-400">{t("Admin!")}</span> 👋</h1><p className="mt-2 text-xs text-slate-300 sm:text-sm">{t("Manage your platform efficiently from here.")}</p></div><div className="hidden rounded-xl border border-blue-300/15 bg-blue-950/30 px-4 py-3 text-right sm:block"><p className="text-sm font-semibold italic text-blue-100">{t("MathLover")}</p><p className="text-xs text-sky-300">{t("Growing Together!")}</p><p className="mt-1 text-[10px] text-slate-400">{new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(now)}</p></div></div>
    </section>

    <section aria-label={t("Platform statistics")} className="mt-3 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">{stats.map(({ label, value, detail, icon: Icon, color, tint }) => <article key={label} className="rounded-xl border border-blue-500/35 bg-[#061229] p-3.5 transition hover:border-blue-400/50"><div className="flex items-center gap-3"><span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${tint} ${color}`}><Icon className="size-5" /></span><div className="min-w-0"><p className="text-[10px] font-medium text-slate-400">{label}</p><p className="mt-0.5 truncate text-xl font-extrabold text-white">{value}</p></div></div><p className="mt-3 truncate text-[10px] text-slate-500">{detail}</p></article>)}</section>

    <div className="mt-3 grid gap-3 xl:grid-cols-[1.35fr_.9fr]">
      <section className="rounded-xl border border-blue-500/35 bg-[#061229] p-3.5 sm:p-4"><div className="flex items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><Activity className="size-4 text-sky-300" />{t("Revenue Overview")}</h2><span className="rounded-full border border-blue-400/20 bg-blue-500/10 px-2.5 py-1 text-[9px] font-semibold text-blue-200">{t("Last 30 days")}</span></div><div className="mt-4 overflow-hidden rounded-lg border border-blue-400/10 bg-[#030d20] p-2"><div className="flex h-40"><div className="flex w-10 flex-col justify-between py-1 text-[8px] text-slate-500"><span>{money(chartMax)}</span><span>{money(chartMax / 2)}</span><span>৳0</span></div><div className="min-w-0 flex-1"><svg viewBox="0 0 600 170" preserveAspectRatio="none" className="h-full w-full" role="img" aria-label={t("Successful payment revenue over the last 30 days")}><defs><linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#1685ff" stopOpacity=".38"/><stop offset="100%" stopColor="#1685ff" stopOpacity="0"/></linearGradient></defs>{[34, 94, 155].map((y) => <line key={y} x1="8" x2="592" y1={y} y2={y} stroke="#1e3a67" strokeDasharray="3 5" strokeWidth="1"/>)}<polygon points={`8,155 ${chartPoints} 592,155`} fill="url(#revenue-fill)"/><polyline points={chartPoints} fill="none" stroke="#36a3ff" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>{chartDays.filter((_, index) => index % 7 === 0 || index === 29).map((day) => { const x = 8 + chartDays.indexOf(day) * (584 / 29); const y = 155 - (day.amount / chartMax) * 118; return <g key={day.key}><circle cx={x} cy={y} r="4" fill="#061229" stroke="#55b7ff" strokeWidth="2"/><title>{`${shortDate(day.key)}: ${money(day.amount)}`}</title></g>; })}</svg></div></div><div className="ml-10 mt-1 flex justify-between text-[8px] text-slate-500"><span>{shortDate(chartDays[0].key)}</span><span>{shortDate(chartDays[14].key)}</span><span>{shortDate(chartDays[29].key)}</span></div></div></section>

      <section className="rounded-xl border border-blue-500/35 bg-[#061229] p-3.5 sm:p-4"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><Zap className="size-4 fill-amber-400 text-amber-400" />{t("Quick Actions")}</h2><div className="mt-3 grid grid-cols-2 gap-2"><QuickAction href="/courses" icon={<BookOpen className="size-5" />} label={t("Browse Courses")} tone="blue"/><QuickAction href="/admin#live-classes" icon={<CalendarClock className="size-5" />} label={t("View Live Classes")} tone="violet"/><QuickAction href="/admin#students" icon={<UsersRound className="size-5" />} label={t("View Students")} tone="green"/><QuickAction href="/admin#payments" icon={<CircleDollarSign className="size-5" />} label={t("Review Payments")} tone="amber"/></div></section>
    </div>

    <div className="mt-3 grid gap-3 xl:grid-cols-[1.1fr_.9fr]">
      <section id="students" className="scroll-mt-20 rounded-xl border border-blue-500/35 bg-[#061229] p-3.5 sm:p-4"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><Clock3 className="size-4 text-sky-300" />{t("Recent Activity")}</h2><span className="text-[10px] text-slate-500">{t("Latest enrollment and payment records")}</span></div>{activities.length ? <div className="mt-3 space-y-1">{activities.map((activity) => <div key={activity.key} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/[.03]"><span className={`size-2 shrink-0 rounded-full ${activity.kind === "payment" ? "bg-emerald-400" : "bg-sky-400"}`} /><p className="min-w-0 flex-1 truncate text-[11px] text-slate-200">{activity.title}</p><time className="shrink-0 text-[9px] text-slate-500">{new Intl.DateTimeFormat("en-BD", { dateStyle: "medium" }).format(new Date(activity.date))}</time></div>)}</div> : <p className="py-8 text-center text-xs text-slate-500">{t("No enrollment or payment activity yet.")}</p>}</section>

      <section id="courses" className="scroll-mt-20 rounded-xl border border-blue-500/35 bg-[#061229] p-3.5 sm:p-4"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><Layers3 className="size-4 text-amber-300" />{t("Top Batches")}</h2><Link href="/batches" className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-300 hover:text-sky-200">{t("View batches")}<ArrowRight className="size-3" /></Link></div>{batchCounts.length ? <div className="mt-3 space-y-3">{batchCounts.map((batch) => <div key={batch.id}><div className="mb-1 flex items-center gap-2"><span className="max-w-[55%] truncate rounded-full bg-blue-600/20 px-2 py-0.5 text-[9px] font-semibold text-blue-200">{batch.title}</span><span className="min-w-0 flex-1 truncate text-[9px] text-slate-400">{batch.course.title}</span><span className="flex shrink-0 items-center gap-1 text-[9px] text-slate-300"><GraduationCap className="size-3" />{batch.students}</span></div><div className="h-1.5 overflow-hidden rounded-full bg-blue-950"><div className="h-full rounded-full bg-gradient-to-r from-blue-600 to-sky-400" style={{ width: `${Math.max(batch.students ? 8 : 0, batch.students / maxBatchStudents * 100)}%` }} /></div></div>)}</div> : <p className="py-8 text-center text-xs text-slate-500">{t("No batches available yet.")}</p>}</section>
    </div>

    <div className="mt-3 grid gap-3 xl:grid-cols-2">
      <section id="live-classes" className="scroll-mt-20 rounded-xl border border-blue-500/35 bg-[#061229] p-3.5 sm:p-4"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><CalendarClock className="size-4 text-violet-300" />{t("Upcoming Live Classes")}</h2><span className="rounded-full bg-violet-400/10 px-2 py-1 text-[9px] font-semibold text-violet-200">{upcomingSessions.length}</span></div>{upcomingSessions.length ? <div className="mt-3 space-y-1">{upcomingSessions.slice(0, 4).map((session) => { const batch = data.batches.find((item) => item.id === session.batchId); return <div key={session.id} className="flex items-center gap-3 rounded-lg border border-white/[.04] px-2.5 py-2"><span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-violet-500/10 text-violet-200"><CalendarClock className="size-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-semibold text-slate-100">{session.title}</p><p className="truncate text-[9px] text-slate-500">{batch?.title ?? t("Batch")}</p></div><time className="shrink-0 text-[9px] text-slate-400">{new Intl.DateTimeFormat("en-BD", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(session.startsAt))}</time></div>; })}</div> : <p className="py-7 text-center text-xs text-slate-500">{t("No upcoming live classes are scheduled.")}</p>}</section>

      <section id="payments" className="scroll-mt-20 rounded-xl border border-blue-500/35 bg-[#061229] p-3.5 sm:p-4"><div className="flex items-center justify-between"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><CircleDollarSign className="size-4 text-amber-300" />{t("Recent Payments")}</h2><span className="text-[10px] text-slate-500">{t("Successful payments are included in revenue")}</span></div>{data.payments.length ? <div className="mt-3 space-y-1">{[...data.payments].sort((a, b) => new Date(b.validatedAt || b.createdAt).getTime() - new Date(a.validatedAt || a.createdAt).getTime()).slice(0, 4).map((payment) => <div key={payment.id} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-white/[.03]"><span className={`size-2 shrink-0 rounded-full ${payment.status === "SUCCESS" ? "bg-emerald-400" : payment.status === "PENDING" ? "bg-amber-400" : "bg-slate-500"}`} /><div className="min-w-0 flex-1"><p className="truncate text-[11px] text-slate-200">{payment.student.fullName}</p><p className="text-[9px] text-slate-500">{payment.status}</p></div><span className="shrink-0 text-[11px] font-bold text-white">{payment.currency} {Number(payment.amount).toLocaleString("en-BD")}</span></div>)}</div> : <p className="py-7 text-center text-xs text-slate-500">{t("No payment records yet.")}</p>}</section>
    </div>

    <p className="mt-4 flex items-center justify-center gap-1.5 pb-1 text-[9px] text-slate-600"><ArrowUpRight className="size-3" />{t("Dashboard metrics are calculated from current platform records.")}</p>
  </main>;
}

function QuickAction({ href, icon, label, tone }: { href: string; icon: ReactNode; label: string; tone: "blue" | "violet" | "green" | "amber" }) {
  const styles = { blue: "border-blue-400/25 bg-blue-600/20 text-blue-200 hover:bg-blue-600/30", violet: "border-violet-400/25 bg-violet-600/20 text-violet-200 hover:bg-violet-600/30", green: "border-emerald-400/25 bg-emerald-600/15 text-emerald-200 hover:bg-emerald-600/25", amber: "border-amber-400/25 bg-amber-600/15 text-amber-200 hover:bg-amber-600/25" };
  return <Link href={href} className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-lg border px-2 py-2 text-center transition ${styles[tone]}`}>{icon}<span className="text-[9px] font-semibold text-white">{label}</span></Link>;
}

function DashboardSkeleton() {
  return <main aria-label="Loading dashboard" className="mx-auto max-w-[1440px] animate-pulse px-3 py-4 sm:px-5"><div className="h-28 rounded-2xl bg-blue-900/20"/><div className="mt-3 grid gap-3 sm:grid-cols-2 2xl:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <div key={index} className="h-28 rounded-xl bg-blue-900/15" />)}</div><div className="mt-3 grid gap-3 xl:grid-cols-2"><div className="h-64 rounded-xl bg-blue-900/15"/><div className="h-64 rounded-xl bg-blue-900/15"/></div></main>;
}
