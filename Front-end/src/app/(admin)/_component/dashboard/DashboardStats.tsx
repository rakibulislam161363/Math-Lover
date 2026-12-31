"use client";

import Link from "next/link";
import { BookOpen, CalendarClock, CircleDollarSign, UsersRound } from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

export default function DashboardStats({ students, courses, sessions, revenue }: { students: number; courses: number; sessions: number; revenue: number }) {
  const { t } = useLanguage();
  const stats = [
    { label: "Total Students", value: students.toLocaleString("en-BD"), icon: UsersRound, href: "/admin/students" },
    { label: "Total Courses", value: courses.toLocaleString("en-BD"), icon: BookOpen, href: "/admin/courses" },
    { label: "Upcoming Live Classes", value: sessions.toLocaleString("en-BD"), icon: CalendarClock, href: "/admin/live-classes" },
    { label: "Received Revenue", value: `৳${revenue.toLocaleString("en-BD", { maximumFractionDigits: 0 })}`, icon: CircleDollarSign, href: "/admin/payments" },
  ];
  return <section aria-label={t("Platform statistics")} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{stats.map(({ label, value, icon: Icon, href }) => <Link key={label} href={href} className="rounded-xl border border-blue-500/30 bg-[#061229] p-4 transition hover:border-sky-400/50"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-blue-500/15 text-sky-300"><Icon className="size-5" /></span><div><p className="text-xs text-slate-400">{t(label)}</p><p className="mt-1 text-xl font-extrabold text-white">{value}</p></div></div></Link>)}</section>;
}
