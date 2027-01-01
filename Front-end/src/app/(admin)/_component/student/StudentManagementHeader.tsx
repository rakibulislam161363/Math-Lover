"use client";

import Link from "next/link";
import { GraduationCap, Plus, UsersRound } from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

export default function StudentManagementHeader() {
  const { t } = useLanguage();
  return <header className="relative flex min-h-20 items-center justify-between gap-4 overflow-hidden rounded-2xl border border-blue-500/45 bg-[radial-gradient(ellipse_at_72%_20%,rgba(29,78,216,.38),transparent_42%),linear-gradient(110deg,#07142e,#06112a_62%,#081b46)] px-4 py-4 sm:px-6">
    <div aria-hidden="true" className="pointer-events-none absolute -right-12 -top-28 size-64 rounded-full border border-blue-300/10 shadow-[0_0_0_20px_rgba(37,99,235,.04),0_0_0_44px_rgba(37,99,235,.035)]" />
    <div className="relative flex min-w-0 items-center gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-xl bg-blue-500/15 text-sky-300 sm:size-14"><UsersRound className="size-8" /></span><div className="min-w-0"><h1 className="text-xl font-extrabold text-white sm:text-2xl">{t("Student Management")}</h1><p className="mt-0.5 text-[10px] text-slate-300 sm:text-xs">{t("Manage and monitor all students on MathLover.")}</p></div></div>
    <div className="relative hidden items-center gap-3 text-blue-200/90 md:flex"><div className="text-right text-xs font-semibold italic leading-4">{t("Learn. Grow.")}<br />{t("Excel!")}</div><GraduationCap className="size-9 -rotate-12 text-sky-300" /></div>
    <Link href="/register" className="relative inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-[10px] font-bold text-white shadow-lg shadow-blue-950/40 transition hover:bg-blue-500 sm:px-4 sm:text-xs"><Plus className="size-4" /><span className="hidden min-[400px]:inline">{t("Add Student")}</span></Link>
  </header>;
}
