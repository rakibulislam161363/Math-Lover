"use client";

import { Activity, CircleCheck, Pause, UsersRound } from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

const styles = ["text-sky-300 bg-sky-500/15", "text-emerald-300 bg-emerald-500/15", "text-amber-300 bg-amber-500/15", "text-violet-300 bg-violet-500/15"];

export default function StudentStats({ total, active, inactive, growth }: { total: number; active: number; inactive: number; growth: number }) {
  const { t } = useLanguage();
  const stats = [
    { label: "Total Students", value: total.toLocaleString("en-BD"), icon: UsersRound },
    { label: "Active Students", value: active.toLocaleString("en-BD"), icon: CircleCheck },
    { label: "Inactive Students", value: inactive.toLocaleString("en-BD"), icon: Pause },
    { label: "Growth Rate", value: `${growth > 0 ? "+" : ""}${growth.toLocaleString("en-BD")}%`, icon: Activity },
  ];
  return <section aria-label={t("Student statistics")} className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">{stats.map(({ label, value, icon: Icon }, index) => <article key={label} className="rounded-xl border border-blue-500/30 bg-[#061229] p-3 sm:p-3.5"><div className="flex items-center gap-2.5"><span className={`grid size-9 shrink-0 place-items-center rounded-xl ${styles[index]}`}><Icon className="size-5" /></span><div className="min-w-0"><p className="truncate text-[9px] text-slate-400 sm:text-[10px]">{t(label)}</p><p className="mt-0.5 text-lg font-extrabold leading-5 text-white sm:text-xl">{value}</p></div></div></article>)}</section>;
}
