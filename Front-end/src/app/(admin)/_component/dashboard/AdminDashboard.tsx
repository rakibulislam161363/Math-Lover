"use client";

import { useQuery } from "@tanstack/react-query";
import { GraduationCap } from "lucide-react";
import { getAdminBatches, getAdminCourses, getAdminEnrollments } from "@/api/admin.api";
import { getBatchSessions } from "@/api/live-classes.api";
import { getAdminPaymentHistory } from "@/api/payments.api";
import { useLanguage } from "@/providers/language.provider";
import DashboardStats from "./DashboardStats";
import DashboardUpcomingClasses from "./DashboardUpcomingClasses";

async function loadDashboard() {
  const [courses, batches, enrollments, payments] = await Promise.all([
    getAdminCourses(), getAdminBatches(), getAdminEnrollments(), getAdminPaymentHistory().catch(() => []),
  ]);
  const sessionResults = await Promise.allSettled(batches.map((batch) => getBatchSessions(batch.id)));
  const sessions = sessionResults.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  return { courses, batches, enrollments, payments, sessions, loadedAt: Date.now() };
}

export default function AdminDashboard() {
  const { t } = useLanguage();
  const { data, isPending, isError } = useQuery({ queryKey: ["admin-dashboard"], queryFn: loadDashboard, staleTime: 60_000 });

  if (isPending) return <div className="mx-auto grid max-w-7xl animate-pulse gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-28 rounded-xl bg-blue-900/20" />)}</div>;
  if (isError || !data) return <p role="alert" className="m-5 rounded-xl border border-rose-400/20 bg-rose-500/[.06] p-4 text-sm text-rose-200">{t("Could not load admin dashboard data. Please refresh and try again.")}</p>;

  const students = new Set(data.enrollments.filter((item) => ["ACTIVE", "COMPLETED"].includes(item.status)).map((item) => item.student.id)).size;
  const successfulPayments = data.payments.filter((payment) => payment.status === "SUCCESS");
  const revenue = successfulPayments.filter((payment) => payment.currency === "BDT").reduce((sum, payment) => sum + Number(payment.amount), 0);
  const sessions = data.sessions.filter((session) => new Date(session.startsAt).getTime() >= data.loadedAt && !["CANCELLED", "COMPLETED"].includes(session.status)).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return <div className="mx-auto w-full max-w-[1440px] space-y-4 px-3 py-4 sm:px-6">
    <section className="rounded-2xl border border-blue-500/40 bg-[radial-gradient(ellipse_at_70%_30%,rgba(29,78,216,.33),transparent_45%),linear-gradient(110deg,#07142e,#06112a_60%,#081b46)] px-5 py-6 sm:px-7">
      <p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-300">{t("Platform overview")}</p>
      <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">{t("Welcome back,")} <span className="text-sky-400">{t("Admin!")}</span></h1>
      <p className="mt-2 text-sm text-slate-300">{t("Manage your platform efficiently from here.")}</p>
    </section>
    <DashboardStats students={students} courses={data.courses.length} sessions={sessions.length} revenue={revenue} />
    <div className="grid gap-4 xl:grid-cols-2">
      <DashboardUpcomingClasses sessions={sessions} batches={data.batches} />
      <section className="rounded-xl border border-blue-500/30 bg-[#061229] p-4"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><GraduationCap className="size-4 text-sky-300" />{t("Top Batches")}</h2>{data.batches.length ? <ul className="mt-3 space-y-2">{[...data.batches].sort((a, b) => data.enrollments.filter((e) => e.batch.id === b.id && e.status === "ACTIVE").length - data.enrollments.filter((e) => e.batch.id === a.id && e.status === "ACTIVE").length).slice(0, 5).map((batch) => <li key={batch.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/[.05] px-3 py-2"><span className="truncate text-sm text-slate-100">{batch.title}<span className="ml-2 text-xs text-slate-500">{batch.course.title}</span></span><span className="shrink-0 text-xs text-slate-300">{data.enrollments.filter((e) => e.batch.id === batch.id && e.status === "ACTIVE").length} {t("students")}</span></li>)}</ul> : <p className="py-7 text-center text-sm text-slate-500">{t("No batches available yet.")}</p>}</section>
    </div>
  </div>;
}
