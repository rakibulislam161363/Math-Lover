"use client";

import Link from "next/link";
import { Activity, CalendarClock } from "lucide-react";
import type { AdminBatch } from "@/api/admin.api";
import type { LiveSession } from "@/api/live-classes.api";
import { useLanguage } from "@/providers/language.provider";

export default function DashboardUpcomingClasses({ sessions, batches }: { sessions: LiveSession[]; batches: AdminBatch[] }) {
  const { t } = useLanguage();
  return <section className="rounded-xl border border-blue-500/30 bg-[#061229] p-4"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><CalendarClock className="size-4 text-violet-300" />{t("Upcoming Live Classes")}</h2>{sessions.length ? <ul className="mt-3 space-y-2">{sessions.slice(0, 6).map((session) => <li key={session.id} className="flex items-center justify-between gap-3 rounded-lg border border-white/[.05] px-3 py-2"><div className="min-w-0"><p className="truncate text-sm text-slate-100">{session.title}</p><p className="text-xs text-slate-500">{batches.find((batch) => batch.id === session.batchId)?.title ?? t("Batch")}</p></div><time className="shrink-0 text-xs text-slate-400">{new Intl.DateTimeFormat("en-BD", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(session.startsAt))}</time></li>)}</ul> : <p className="py-7 text-center text-sm text-slate-500">{t("No upcoming live classes are scheduled.")}</p>}<Link className="mt-3 inline-flex items-center gap-2 text-xs font-semibold text-sky-300 hover:text-sky-200" href="/admin/live-classes">{t("Manage Live Classes")}<Activity className="size-3" /></Link></section>;
}
