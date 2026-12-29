"use client";

import { useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, BookOpenCheck, CalendarDays, Check, CheckCheck, ChevronRight, CircleDollarSign, FileText, Megaphone, Search, Sparkles, Volume2 } from "lucide-react";
import { getMyNotifications, markNotificationRead, type StudentNotification } from "@/api/notifications.api";
import { useLanguage } from "@/providers/language.provider";

type NoticeFilter = "ALL" | "UNREAD" | "EXAM" | "GENERAL" | "CLASS";

function noticeCategory(type: string) {
  if (type === "QUIZ") return "EXAM";
  if (type === "SCHEDULE_UPDATE" || type === "NEW_LESSON") return "CLASS";
  if (type === "ANNOUNCEMENT" || type === "GENERAL") return "GENERAL";
  if (type === "ASSIGNMENT") return "ASSIGNMENT";
  if (type === "PAYMENT_REMINDER") return "PAYMENT";
  return "GENERAL";
}

function categoryStyle(type: string) {
  const category = noticeCategory(type);
  if (category === "EXAM") return { label: "Exam", badge: "bg-violet-400/15 text-violet-200", icon: BookOpenCheck, tile: "bg-violet-500/15 text-violet-300" };
  if (category === "CLASS") return { label: "Class", badge: "bg-amber-400/15 text-amber-200", icon: Megaphone, tile: "bg-pink-500/15 text-pink-300" };
  if (category === "PAYMENT") return { label: "Payment", badge: "bg-cyan-400/15 text-cyan-200", icon: CircleDollarSign, tile: "bg-blue-500/15 text-blue-300" };
  if (category === "ASSIGNMENT") return { label: "Assignment", badge: "bg-indigo-400/15 text-indigo-200", icon: FileText, tile: "bg-indigo-500/15 text-indigo-300" };
  return { label: "General", badge: "bg-blue-400/15 text-blue-200", icon: Volume2, tile: "bg-blue-500/15 text-blue-300" };
}

function dateLabel(value: string, language?: "bn" | "en") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  const locale = language ?? (typeof document !== "undefined" && document.documentElement.lang === "bn" ? "bn" : "en");
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function timeLabel(value: string, language?: "bn" | "en") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const locale = language ?? (typeof document !== "undefined" && document.documentElement.lang === "bn" ? "bn" : "en");
  return new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en", { hour: "numeric", minute: "2-digit" }).format(date);
}

export default function NoticesPage() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<NoticeFilter>("ALL");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const noticesQuery = useQuery({ queryKey: ["notifications"], queryFn: getMyNotifications, retry: false });
  const notices = noticesQuery.data ?? [];
  const unreadCount = notices.filter((notice) => !notice.readAt).length;
  const readCount = notices.length - unreadCount;
  const filteredNotices = useMemo(() => notices.filter((notice) => {
    const category = noticeCategory(notice.type);
    const matchesFilter = filter === "ALL" || (filter === "UNREAD" ? !notice.readAt : filter === category);
    const query = search.trim().toLowerCase();
    return matchesFilter && (!query || `${notice.title} ${notice.message}`.toLowerCase().includes(query));
  }), [notices, filter, search]);
  const selected = filteredNotices.find((notice) => notice.id === selectedId) ?? filteredNotices[0] ?? notices[0];
  const readMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: (_result, id) => {
      queryClient.setQueryData<StudentNotification[]>(["notifications"], (current) => current?.map((notice) => notice.id === id ? { ...notice, readAt: new Date().toISOString() } : notice));
    },
  });

  function openNotice(notice: StudentNotification) {
    setSelectedId(notice.id);
    if (!notice.readAt && !readMutation.isPending) readMutation.mutate(notice.id);
  }

  return (
    <main className="mx-auto w-full max-w-[1180px] px-3 py-4 sm:px-6 sm:py-6">
      <header className="relative overflow-hidden rounded-2xl border border-blue-500/50 bg-[radial-gradient(ellipse_at_70%_30%,rgba(29,78,216,.34),transparent_48%),linear-gradient(110deg,#07142e,#06112a_58%,#081b46)] px-5 py-5 sm:px-7">
        <div className="pointer-events-none absolute -right-10 -top-24 size-64 rounded-full border border-blue-400/10 shadow-[0_0_0_22px_rgba(37,99,235,.04),0_0_0_48px_rgba(37,99,235,.035)]" />
        <div className="relative flex items-center gap-4"><span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-blue-300/30 bg-blue-500/15 text-blue-200 sm:size-16"><Megaphone className="size-8" /></span><div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-300">{t("Student account")}</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{t("Notice Board")}</h1><p className="mt-1 text-xs text-slate-300 sm:text-sm">{t("Stay updated with the latest announcements from MathLover.")}</p></div><div className="hidden items-center gap-3 sm:flex"><p className="text-right text-sm font-semibold italic leading-5 text-blue-100">{t("Never Miss")}<br />{t("Any Important Update!")}</p><Bell className="size-10 text-blue-400" /></div></div>
      </header>

      {noticesQuery.isPending ? <NoticeBoardSkeleton /> : noticesQuery.isError ? <div role="alert" className="mt-3 rounded-xl border border-rose-400/20 bg-rose-500/[.06] p-5 text-sm text-rose-200">{t("Could not load notices. Please try again later.")}</div> : <>
        <section className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Summary icon={<FileText className="size-5" />} label={t("Total Notices")} value={String(notices.length)} />
          <Summary icon={<Bell className="size-5" />} label={t("Unread Notices")} value={String(unreadCount)} amber />
          <Summary icon={<CheckCheck className="size-5" />} label={t("Read Notices")} value={String(readCount)} green />
        </section>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row">
          <label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("Search notices...")} className="h-10 w-full rounded-full border border-blue-500/40 bg-[#07152f] pl-9 pr-4 text-xs text-white outline-none placeholder:text-slate-400 focus:border-sky-400" /></label>
          <div className="flex gap-1.5 overflow-x-auto pb-0.5">{(["ALL", "UNREAD", "EXAM", "CLASS", "GENERAL"] as NoticeFilter[]).map((value) => <button key={value} type="button" onClick={() => setFilter(value)} className={`h-10 shrink-0 rounded-full border px-3 text-[10px] font-bold transition ${filter === value ? "border-blue-400 bg-blue-600 text-white shadow-lg shadow-blue-950/30" : "border-blue-400/30 bg-[#07152f] text-slate-300 hover:border-blue-400/60"}`}>{t(value === "ALL" ? "All Notices" : value === "UNREAD" ? "Unread" : value === "EXAM" ? "Exam" : value === "CLASS" ? "Class" : "General")}</button>)}</div>
        </div>

        <div className="mt-3 grid gap-3 lg:grid-cols-[1.65fr_0.95fr]">
          <section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]"><div className="flex items-center justify-between border-b border-blue-400/15 px-4 py-3"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><Megaphone className="size-4 text-blue-300" />{t("Recent Announcements")}</h2><span className="text-[10px] text-slate-400">{filteredNotices.length} {t("notices")}</span></div>
            <div className="space-y-1.5 p-2">{filteredNotices.length ? filteredNotices.map((notice) => <NoticeRow key={notice.id} notice={notice} active={selected?.id === notice.id} onOpen={() => openNotice(notice)} />) : <div className="px-4 py-10 text-center"><Bell className="mx-auto size-7 text-blue-300/70" /><p className="mt-2 text-xs font-semibold text-slate-300">{t("No notices found")}</p><p className="mt-1 text-[10px] text-slate-500">{t("Try another filter or search term.")}</p></div>}</div>
          </section>

          <section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]"><div className="flex items-center gap-2 border-b border-blue-400/15 px-4 py-3"><Sparkles className="size-4 text-amber-300" /><h2 className="text-sm font-bold text-white">{t("Featured Notice")}</h2></div>
            {selected ? <FeaturedNotice notice={selected} onOpen={() => openNotice(selected)} /> : <div className="flex min-h-48 flex-col items-center justify-center p-6 text-center"><Bell className="size-8 text-blue-300/70" /><p className="mt-3 text-xs text-slate-400">{t("Your notices will appear here.")}</p></div>}
          </section>
        </div>
      </>}
    </main>
  );
}

function Summary({ icon, label, value, amber = false, green = false }: { icon: ReactNode; label: string; value: string; amber?: boolean; green?: boolean }) {
  return <article className="flex min-h-[76px] items-center gap-3 rounded-xl border border-blue-500/40 bg-[#07152f] px-4 py-3"><span className={`flex size-10 items-center justify-center rounded-xl ${green ? "bg-emerald-500/15 text-emerald-300" : amber ? "bg-amber-400/15 text-amber-300" : "bg-blue-500/15 text-blue-300"}`}>{icon}</span><div><p className="text-[10px] text-slate-400">{label}</p><p className={`text-xl font-extrabold leading-6 ${green ? "text-emerald-300" : amber ? "text-amber-300" : "text-white"}`}>{value}</p></div></article>;
}

function NoticeRow({ notice, active, onOpen }: { notice: StudentNotification; active: boolean; onOpen: () => void }) {
  const { t } = useLanguage();
  const style = categoryStyle(notice.type);
  const Icon = style.icon;
  return <button type="button" onClick={onOpen} className={`flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition sm:gap-3 ${active ? "border-blue-400/60 bg-blue-500/[.10]" : "border-blue-400/15 bg-[#091a39] hover:border-blue-400/40"}`}><span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${style.tile}`}><Icon className="size-5" /></span><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-1.5"><span className="truncate text-[11px] font-bold text-white">{notice.title}</span><span className={`rounded-full px-1.5 py-0.5 text-[8px] font-bold ${style.badge}`}>{t(style.label)}</span></span><span className="mt-0.5 line-clamp-1 block text-[10px] text-slate-400">{notice.message}</span><span className="mt-1 flex flex-wrap items-center gap-x-2 text-[9px] text-slate-500"><span className="flex items-center gap-1"><CalendarDays className="size-3" />{dateLabel(notice.createdAt)} · {timeLabel(notice.createdAt)}</span>{notice.relatedEntityId && <><span>·</span><span>{t("Related update")}</span></>}</span></span><span className="flex shrink-0 flex-col items-end gap-2">{notice.readAt ? <span className="rounded-full bg-slate-500/20 px-2 py-1 text-[8px] font-bold text-slate-300">{t("Read")}</span> : <span className="rounded-full bg-blue-500 px-2 py-1 text-[8px] font-bold text-white">{t("New")}</span>}<ChevronRight className="size-4 text-blue-300" /></span></button>;
}

function FeaturedNotice({ notice, onOpen }: { notice: StudentNotification; onOpen: () => void }) {
  const { t } = useLanguage();
  const style = categoryStyle(notice.type);
  const Icon = style.icon;
  return <div className="p-2.5"><div className="relative overflow-hidden rounded-xl border border-blue-400/25 bg-[radial-gradient(circle_at_80%_15%,rgba(56,189,248,.25),transparent_30%),linear-gradient(125deg,#123d97,#07152f_72%)] p-4"><div className="absolute -right-4 -top-5 opacity-20"><Bell className="size-28 text-blue-200" /></div><div className="relative flex items-start gap-3"><span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-blue-300/15 text-blue-100"><Icon className="size-7" /></span><div className="min-w-0"><span className={`inline-flex rounded-full px-2 py-1 text-[8px] font-bold ${style.badge}`}>{t(style.label)}</span><h3 className="mt-2 text-base font-extrabold leading-5 text-white">{notice.title}</h3></div></div><div className="relative mt-4 flex flex-wrap gap-x-4 gap-y-1.5 border-t border-white/15 pt-3 text-[10px] text-blue-100"><span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />{dateLabel(notice.createdAt)}</span><span className="flex items-center gap-1.5"><Bell className="size-3.5" />{timeLabel(notice.createdAt)}</span></div></div><p className="mt-3 whitespace-pre-wrap text-xs leading-5 text-slate-300">{notice.message}</p><button type="button" onClick={onOpen} className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 text-[10px] font-bold text-white transition hover:brightness-110">{notice.readAt ? t("Notice Details") : t("Read Full Notice")}<ChevronRight className="size-3.5" /></button></div>;
}

function NoticeBoardSkeleton() {
  return <div aria-busy="true" aria-label="Loading notice board" className="mt-3"><div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="flex min-h-[76px] items-center gap-3 rounded-xl border border-blue-500/40 bg-[#07152f] px-4 py-3"><span className={`size-10 animate-pulse rounded-xl ${item === 1 ? "bg-amber-400/15" : item === 2 ? "bg-emerald-400/15" : "bg-blue-400/15"}`} /><span><span className="block h-2.5 w-20 animate-pulse rounded bg-slate-400/20" /><span className="mt-2 block h-5 w-9 animate-pulse rounded bg-white/10" /></span></div>)}</div><div className="mt-3 flex gap-2"><span className="h-10 flex-1 animate-pulse rounded-full border border-blue-400/20 bg-[#07152f]" /><span className="h-10 w-24 animate-pulse rounded-full bg-blue-400/15" /><span className="h-10 w-20 animate-pulse rounded-full border border-blue-400/20 bg-[#07152f]" /><span className="h-10 w-20 animate-pulse rounded-full border border-blue-400/20 bg-[#07152f]" /></div><div className="mt-3 grid gap-3 lg:grid-cols-[1.65fr_0.95fr]"><section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]"><div className="h-[45px] border-b border-blue-400/15 px-4 py-3"><span className="block h-4 w-36 animate-pulse rounded bg-white/10" /></div><div className="space-y-1.5 p-2">{[0, 1, 2, 3].map((item) => <div key={item} className="flex min-h-[78px] items-center gap-3 rounded-xl border border-blue-400/15 bg-[#091a39] p-2.5"><span className="size-10 animate-pulse rounded-lg bg-blue-400/15" /><span className="flex-1"><span className="block h-3 w-44 max-w-[75%] animate-pulse rounded bg-white/10" /><span className="mt-2 block h-2.5 w-full animate-pulse rounded bg-slate-400/10" /><span className="mt-2 block h-2 w-28 animate-pulse rounded bg-slate-400/10" /></span><span className="h-4 w-10 animate-pulse rounded-full bg-blue-400/15" /></div>)}</div></section><section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]"><div className="h-[45px] border-b border-blue-400/15 px-4 py-3"><span className="block h-4 w-28 animate-pulse rounded bg-white/10" /></div><div className="p-2.5"><div className="h-36 animate-pulse rounded-xl border border-blue-400/20 bg-[linear-gradient(125deg,rgba(37,99,235,.22),rgba(7,21,47,.9))]" /><span className="mt-3 block h-3 w-4/5 animate-pulse rounded bg-white/10" /><span className="mt-2 block h-3 w-full animate-pulse rounded bg-white/[.06]" /><span className="mt-2 block h-3 w-2/3 animate-pulse rounded bg-white/[.06]" /><span className="mt-4 block h-9 animate-pulse rounded-full bg-blue-400/20" /></div></section></div></div>;
}
