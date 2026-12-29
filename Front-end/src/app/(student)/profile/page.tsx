"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Award, Bell, BookOpen, Check, CheckCircle2, CircleDollarSign, GraduationCap, MapPin, Save, School, ShieldCheck, Star, UserRound } from "lucide-react";
import { getMyEnrollments } from "@/api/enrollment.api";
import { getMyQuizAttempts } from "@/api/quizzes.api";
import { getMyStudentProfile, saveMyStudentProfile, type StudentProfileInput } from "@/api/users.api";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";

const EMPTY_PROFILE: StudentProfileInput = { classLevel: null, schoolName: null, guardianName: null, guardianPhone: null };
const CLASS_LEVELS = ["CLASS_6", "CLASS_7", "CLASS_8", "CLASS_9", "CLASS_10"];

export default function StudentProfilePage() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const userQuery = useGetMe();
  const profileQuery = useQuery({ queryKey: ["student-profile"], queryFn: getMyStudentProfile, retry: false });
  const enrollmentsQuery = useQuery({ queryKey: ["my-enrollments"], queryFn: getMyEnrollments, retry: false });
  const attemptsQuery = useQuery({ queryKey: ["my-quiz-attempts"], queryFn: getMyQuizAttempts, retry: false });
  const user = userQuery.data?.data.user;
  const profile = profileQuery.data;
  const [form, setForm] = useState<StudentProfileInput>(EMPTY_PROFILE);

  useEffect(() => {
    setForm({ classLevel: profile?.classLevel ?? null, schoolName: profile?.schoolName ?? null, guardianName: profile?.guardianName ?? null, guardianPhone: profile?.guardianPhone ?? null });
  }, [profile]);

  const saveMutation = useMutation({
    mutationFn: saveMyStudentProfile,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["student-profile"] });
    },
  });

  const enrollments = enrollmentsQuery.data ?? [];
  const attempts = attemptsQuery.data ?? [];
  const completed = attempts.filter((attempt) => ["SUBMITTED", "GRADED"].includes(attempt.status));
  const graded = completed.filter((attempt) => attempt.score !== null && Number(attempt.quiz.totalMarks) > 0);
  const averageScore = graded.length ? Math.round(graded.reduce((total, attempt) => total + Number(attempt.score) / Number(attempt.quiz.totalMarks) * 100, 0) / graded.length) : null;
  const isLoading = userQuery.isPending || profileQuery.isPending || enrollmentsQuery.isPending || attemptsQuery.isPending;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveMutation.mutate({ classLevel: form.classLevel, schoolName: form.schoolName?.trim() || null, guardianName: form.guardianName?.trim() || null, guardianPhone: form.guardianPhone?.trim() || null });
  }

  if (isLoading) return <ProfileSkeleton />;
  if (userQuery.isError || !user) return <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6"><p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-500/[.06] p-4 text-sm text-rose-200">{t("Could not load your profile.")}</p><Link href="/login" className="mt-4 inline-block text-sm text-cyan-300 hover:text-cyan-200">{t("Sign in")}</Link></main>;

  const initials = user.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return <main className="mx-auto w-full max-w-[1180px] px-3 py-4 sm:px-6 sm:py-6">
    <header className="relative overflow-hidden rounded-2xl border border-blue-500/50 bg-[radial-gradient(ellipse_at_70%_30%,rgba(29,78,216,.34),transparent_48%),linear-gradient(110deg,#07142e,#06112a_58%,#081b46)] px-5 py-5 sm:px-7"><div className="pointer-events-none absolute -right-10 -top-24 size-64 rounded-full border border-blue-400/10 shadow-[0_0_0_22px_rgba(37,99,235,.04),0_0_0_48px_rgba(37,99,235,.035)]" /><div className="relative flex items-center gap-4"><span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-blue-300/30 bg-blue-500/15 text-blue-200 sm:size-16"><UserRound className="size-8" /></span><div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-300">{t("Student account")}</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{t("Your Profile")}</h1><p className="mt-1 text-xs text-slate-300 sm:text-sm">{t("Manage your personal information and settings.")}</p></div><p className="hidden text-right text-sm font-semibold italic leading-5 text-blue-100 sm:block">MathLover<br />{t("Always with you!")}</p></div></header>

    <div className="mt-3 grid gap-3 xl:grid-cols-[.75fr_1.25fr]">
      <div className="space-y-3"><section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f] p-3.5"><div className="flex flex-col items-center border-b border-blue-400/15 pb-3 text-center"><div className="relative flex size-[88px] items-center justify-center overflow-hidden rounded-full border-2 border-sky-400 bg-gradient-to-br from-blue-500/25 to-indigo-950 text-xl font-extrabold text-blue-100 shadow-[0_0_24px_rgba(14,165,233,.25)]">{user.avatarUrl ? <img src={user.avatarUrl} alt="" className="size-full object-cover" /> : initials || <UserRound className="size-9" />}<span className="absolute bottom-0 right-0 flex size-6 items-center justify-center rounded-full border-2 border-[#07152f] bg-blue-500 text-white"><Check className="size-3.5" /></span></div><h2 className="mt-2 text-sm font-extrabold text-white">{user.fullName}</h2><span className="mt-1 rounded-full bg-blue-500 px-2.5 py-0.5 text-[9px] font-bold text-white">{t(user.role === "ADMIN" ? "Admin" : "Student")}</span><div className="mt-3 grid w-full grid-cols-3 divide-x divide-blue-400/15 border-t border-blue-400/15 pt-3"><Stat icon={<GraduationCap className="size-3.5 text-sky-300" />} label={t("Enrolled Courses")} value={String(enrollments.length)} /><Stat icon={<Award className="size-3.5 text-amber-300" />} label={t("Completed Quizzes")} value={String(completed.length)} /><Stat icon={<Star className="size-3.5 text-amber-300" />} label={t("Average Score")} value={averageScore === null ? "—" : `${averageScore}%`} /></div></div>
          <div className="pt-3"><h3 className="flex items-center gap-2 text-[11px] font-bold text-white"><UserRound className="size-3.5 text-sky-300" />{t("Personal Information")}</h3><dl className="mt-2 space-y-1.5 text-[10px]"><Info label={t("Full Name")} value={user.fullName} /><Info label={t("Email Address")} value={user.email} /><Info label={t("Phone Number")} value={user.phone || "—"} /><Info label={t("Student ID")} value={user.id.slice(0, 8).toUpperCase()} /><Info label={t("Class Level")} value={profile?.classLevel ? t(profile.classLevel) : "—"} /><Info label={t("School")} value={profile?.schoolName || "—"} /><Info label={t("Guardian")} value={profile?.guardianName || "—"} /></dl><div className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-emerald-400/20 bg-emerald-400/[.07] py-1.5 text-[9px] font-bold text-emerald-300"><ShieldCheck className="size-3.5" />{t("Account active")}</div></div></section>

        <section className="rounded-xl border border-blue-500/35 bg-[#07152f] p-3.5"><h2 className="flex items-center gap-2 text-xs font-bold text-white"><ShieldCheck className="size-4 text-emerald-300" />{t("Account Activity")}</h2><div className="mt-3 space-y-2 text-[10px]"><div className="flex items-center gap-2 text-slate-300"><CheckCircle2 className="size-3.5 text-emerald-300" /><span className="flex-1">{t("Account Type")}</span><span>{t(user.role === "ADMIN" ? "Admin" : "Student")}</span></div><div className="flex items-center gap-2 text-slate-300"><MapPin className="size-3.5 text-violet-300" /><span className="flex-1">{t("Student ID")}</span><span className="font-mono">{user.id.slice(0, 8).toUpperCase()}</span></div>{profileQuery.isError && <p role="alert" className="text-rose-300">{t("Could not load student profile details.")}</p>}</div></section></div>

      <div className="space-y-3"><section className="overflow-hidden rounded-xl border border-blue-500/50 bg-[#07152f] shadow-[0_12px_36px_rgba(37,99,235,.12)]"><div className="flex items-center justify-between border-b border-blue-400/15 px-4 py-3"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><UserRound className="size-4 text-sky-300" />{t("Edit Profile")}</h2><span className="rounded-full border border-blue-400/25 bg-blue-500/10 px-2.5 py-1 text-[9px] text-blue-200">{t("Student Details")}</span></div><form onSubmit={submit} className="grid gap-3 p-4 sm:grid-cols-2"><ReadOnlyField label={t("Full Name")} value={user.fullName} /><ReadOnlyField label={t("Email Address")} value={user.email} /><ReadOnlyField label={t("Phone Number")} value={user.phone || "—"} /><label className="block text-[10px] font-semibold text-slate-300">{t("Class Level")}<select value={form.classLevel ?? ""} onChange={(event) => setForm((current) => ({ ...current, classLevel: event.target.value || null }))} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/35 bg-[#091a39] px-3 text-xs text-white outline-none focus:border-sky-400"><option value="">{t("Select class")}</option>{CLASS_LEVELS.map((level) => <option key={level} value={level}>{t(level)}</option>)}</select></label><label className="block text-[10px] font-semibold text-slate-300">{t("School Name")}<span className="relative mt-1.5 block"><School className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" /><input value={form.schoolName ?? ""} onChange={(event) => setForm((current) => ({ ...current, schoolName: event.target.value }))} maxLength={255} className="h-10 w-full rounded-lg border border-blue-400/35 bg-[#091a39] pl-9 pr-3 text-xs text-white outline-none focus:border-sky-400" placeholder={t("Enter school name")} /></span></label><label className="block text-[10px] font-semibold text-slate-300">{t("Guardian Name")}<input value={form.guardianName ?? ""} onChange={(event) => setForm((current) => ({ ...current, guardianName: event.target.value }))} maxLength={100} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/35 bg-[#091a39] px-3 text-xs text-white outline-none focus:border-sky-400" placeholder={t("Enter guardian name")} /></label><label className="block text-[10px] font-semibold text-slate-300">{t("Guardian Phone")}<input value={form.guardianPhone ?? ""} onChange={(event) => setForm((current) => ({ ...current, guardianPhone: event.target.value }))} maxLength={32} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/35 bg-[#091a39] px-3 text-xs text-white outline-none focus:border-sky-400" placeholder={t("Enter guardian phone")} /></label>{saveMutation.isError && <p role="alert" className="text-[10px] text-rose-300 sm:col-span-2">{saveMutation.error instanceof Error ? saveMutation.error.message : t("Could not save your profile.")}</p>}{saveMutation.isSuccess && <p role="status" className="flex items-center gap-1.5 text-[10px] text-emerald-300 sm:col-span-2"><CheckCircle2 className="size-3.5" />{t("Profile saved successfully.")}</p>}<button type="submit" disabled={saveMutation.isPending || profileQuery.isError} className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-sky-500 px-4 text-xs font-bold text-white transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 sm:justify-self-end"><Save className="size-4" />{saveMutation.isPending ? t("Saving...") : t("Save Changes")}</button></form></section>

        <section className="rounded-xl border border-blue-500/35 bg-[#07152f] p-3.5"><h2 className="flex items-center gap-2 text-xs font-bold text-white"><Star className="size-4 text-amber-300" />{t("Quick Actions")}</h2><div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3"><QuickAction href="/dashboard/courses" icon={<BookOpen className="size-5" />} label={t("View Courses")} theme="violet" /><QuickAction href="/dashboard/payments" icon={<CircleDollarSign className="size-5" />} label={t("Payment History")} theme="blue" /><QuickAction href="/dashboard/notifications" icon={<Bell className="size-5" />} label={t("Notifications")} theme="green" /></div></section></div>
    </div>
  </main>;
}

function Stat({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return <div className="px-1.5"><span className="flex items-center justify-center gap-1">{icon}<span className="truncate text-[8px] text-slate-300">{label}</span></span><p className="mt-1 text-xs font-extrabold text-white">{value}</p></div>;
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-2"><dt className="truncate text-slate-400">{label}</dt><dd className="truncate font-medium text-slate-200">{value}</dd></div>;
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return <label className="block text-[10px] font-semibold text-slate-300">{label}<input value={value} readOnly className="mt-1.5 h-10 w-full cursor-not-allowed rounded-lg border border-blue-400/20 bg-[#091a39]/70 px-3 text-xs text-slate-400 outline-none" /></label>;
}

function QuickAction({ href, icon, label, theme }: { href: string; icon: ReactNode; label: string; theme: "violet" | "blue" | "green" }) {
  const colors = { violet: "from-violet-600 to-indigo-600", blue: "from-blue-600 to-sky-500", green: "from-emerald-600 to-teal-500" };
  return <Link href={href} className={`flex min-h-[70px] flex-col items-center justify-center gap-1.5 rounded-xl bg-gradient-to-br ${colors[theme]} px-2 py-3 text-center text-[10px] font-bold text-white shadow-lg transition hover:brightness-110`}>{icon}<span>{label}</span></Link>;
}

function ProfileSkeleton() {
  return <main aria-busy="true" aria-label="Loading profile" className="mx-auto w-full max-w-[1180px] px-3 py-4 sm:px-6 sm:py-6"><div className="h-[82px] animate-pulse rounded-2xl border border-blue-500/40 bg-[#07152f] sm:h-[90px]" /><div className="mt-3 grid gap-3 xl:grid-cols-[.75fr_1.25fr]"><div className="space-y-3"><section className="rounded-xl border border-blue-500/40 bg-[#07152f] p-3.5"><div className="flex flex-col items-center border-b border-blue-400/15 pb-3"><span className="size-[88px] animate-pulse rounded-full bg-blue-400/15" /><span className="mt-3 h-4 w-32 animate-pulse rounded bg-white/10" /><span className="mt-2 h-4 w-16 animate-pulse rounded-full bg-blue-400/15" /><div className="mt-4 grid w-full grid-cols-3 gap-2">{[0, 1, 2].map((item) => <span key={item} className="h-9 animate-pulse rounded bg-blue-400/[.05]" />)}</div></div><div className="space-y-3 pt-3">{[0, 1, 2, 3, 4, 5].map((item) => <div key={item} className="flex justify-between gap-3"><span className="h-2.5 w-20 animate-pulse rounded bg-slate-400/15" /><span className="h-2.5 w-28 animate-pulse rounded bg-white/10" /></div>)}</div></section><section className="h-24 animate-pulse rounded-xl border border-blue-500/35 bg-[#07152f]" /></div><div className="space-y-3"><section className="rounded-xl border border-blue-500/50 bg-[#07152f] p-4"><span className="block h-4 w-28 animate-pulse rounded bg-white/10" /><div className="mt-4 grid grid-cols-2 gap-3">{[0, 1, 2, 3, 4, 5].map((item) => <span key={item} className="h-10 animate-pulse rounded-lg border border-blue-400/15 bg-[#091a39]" />)}</div><span className="mt-4 ml-auto block h-10 w-32 animate-pulse rounded-lg bg-blue-500/20" /></section><section className="rounded-xl border border-blue-500/35 bg-[#07152f] p-3.5"><span className="block h-4 w-24 animate-pulse rounded bg-white/10" /><div className="mt-3 grid grid-cols-3 gap-2">{[0, 1, 2].map((item) => <span key={item} className="h-[70px] animate-pulse rounded-xl bg-blue-500/15" />)}</div></section></div></div></main>;
}
