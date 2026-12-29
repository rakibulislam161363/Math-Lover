"use client";

import { useMemo, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { Bell, BookOpenCheck, CalendarDays, Check, CheckCheck, ChevronRight, CircleDollarSign, FileText, Megaphone, Search, Send, ShieldCheck, Volume2 } from "lucide-react";
import { getMyNotifications, markNotificationRead, type StudentNotification } from "@/api/notifications.api";
import { useLanguage } from "@/providers/language.provider";

type Filter = "ALL" | "UNREAD" | "READ" | "QUIZ" | "GENERAL";

function typeGroup(type: string) {
  if (type === "QUIZ") return "QUIZ";
  if (type === "ANNOUNCEMENT" || type === "GENERAL") return "GENERAL";
  if (type === "PAYMENT_REMINDER") return "PAYMENT";
  if (type === "SCHEDULE_UPDATE" || type === "NEW_LESSON") return "UPDATE";
  return "OTHER";
}

function typePresentation(type: string) {
  const group = typeGroup(type);
  if (group === "QUIZ") return { label: "Quiz", className: "bg-violet-400/15 text-violet-200", tile: "bg-violet-500/15 text-violet-300", icon: BookOpenCheck };
  if (group === "PAYMENT") return { label: "Payment", className: "bg-emerald-400/15 text-emerald-200", tile: "bg-blue-500/15 text-blue-300", icon: CircleDollarSign };
  if (group === "UPDATE") return { label: "Update", className: "bg-amber-400/15 text-amber-200", tile: "bg-pink-500/15 text-pink-300", icon: Megaphone };
  if (group === "OTHER") return { label: "Assignment", className: "bg-indigo-400/15 text-indigo-200", tile: "bg-indigo-500/15 text-indigo-300", icon: FileText };
  return { label: "General", className: "bg-blue-400/15 text-blue-200", tile: "bg-blue-500/15 text-blue-300", icon: Volume2 };
}

function dateLabel(value: string, language: "bn" | "en") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

function timeLabel(value: string, language: "bn" | "en") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en", { hour: "numeric", minute: "2-digit" }).format(date);
}

function isToday(value: string) {
  const date = new Date(value);
  const now = new Date();
  return !Number.isNaN(date.getTime()) && date.getFullYear() === now.getFullYear() && date.getMonth() === now.getMonth() && date.getDate() === now.getDate();
}

export default function NotificationsPage() {
  const { t, language } = useLanguage();
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState("");
  const notificationsQuery = useQuery({ queryKey: ["notifications"], queryFn: getMyNotifications, retry: false });
  const notifications = notificationsQuery.data ?? [];
  const unread = notifications.filter((item) => !item.readAt);
  const readCount = notifications.length - unread.length;
  const todayCount = notifications.filter((item) => isToday(item.createdAt)).length;
  const filtered = useMemo(() => notifications.filter((item) => {
    const group = typeGroup(item.type);
    const matches = filter === "ALL" || (filter === "UNREAD" ? !item.readAt : filter === "READ" ? Boolean(item.readAt) : filter === "QUIZ" ? group === "QUIZ" : group === "GENERAL");
    const query = search.trim().toLowerCase();
    return matches && (!query || `${item.title} ${item.message}`.toLowerCase().includes(query));
  }), [notifications, filter, search]);
  const selected = filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? notifications[0];
  const groups = [
    { id: "GENERAL", label: "General", color: "#facc15", count: notifications.filter((item) => typeGroup(item.type) === "GENERAL").length },
    { id: "UPDATE", label: "Updates", color: "#06b6d4", count: notifications.filter((item) => typeGroup(item.type) === "UPDATE").length },
    { id: "QUIZ", label: "Quiz", color: "#a855f7", count: notifications.filter((item) => typeGroup(item.type) === "QUIZ").length },
    { id: "OTHER", label: "Others", color: "#64748b", count: notifications.filter((item) => ["OTHER", "PAYMENT"].includes(typeGroup(item.type))).length },
  ];
  const totalGroups = groups.reduce((total, group) => total + group.count, 0);
  let currentPercent = 0;
  const donut = totalGroups ? `conic-gradient(${groups.map((group) => {
    const start = currentPercent;
    currentPercent += (group.count / totalGroups) * 100;
    return `${group.color} ${start}% ${currentPercent}%`;
  }).join(", ")})` : "conic-gradient(#1e3a8a 0% 100%)";
  const markAllMutation = useMutation({
    mutationFn: () => Promise.all(unread.map((item) => markNotificationRead(item.id))),
    onSuccess: () => {
      const readAt = new Date().toISOString();
      queryClient.setQueryData<StudentNotification[]>(["notifications"], (current) => current?.map((item) => item.readAt ? item : { ...item, readAt }));
    },
    onSettled: () => { void queryClient.invalidateQueries({ queryKey: ["notifications"] }); },
  });

  const markOneMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: (_result, id) => queryClient.setQueryData<StudentNotification[]>(["notifications"], (current) => current?.map((item) => item.id === id ? { ...item, readAt: new Date().toISOString() } : item)),
  });

  function openNotification(item: StudentNotification) {
    setSelectedId(item.id);
    if (!item.readAt) markOneMutation.mutate(item.id);
  }

  return <main className="mx-auto w-full max-w-[1180px] px-3 py-4 sm:px-6 sm:py-6">
    <header className="relative overflow-hidden rounded-2xl border border-blue-500/50 bg-[radial-gradient(ellipse_at_72%_24%,rgba(29,78,216,.34),transparent_48%),linear-gradient(110deg,#07142e,#06112a_58%,#081b46)] px-5 py-5 sm:px-7"><div className="pointer-events-none absolute -right-10 -top-24 size-64 rounded-full border border-blue-400/10 shadow-[0_0_0_22px_rgba(37,99,235,.04),0_0_0_48px_rgba(37,99,235,.035)]" /><div className="relative flex items-center gap-4"><span className="flex size-14 shrink-0 items-center justify-center rounded-2xl border border-blue-300/30 bg-blue-500/15 text-blue-200 sm:size-16"><Bell className="size-8" /></span><div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[.18em] text-blue-300">{t("Student account")}</p><h1 className="mt-1 text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{t("Notifications")}</h1><p className="mt-1 text-xs text-slate-300 sm:text-sm">{t("Stay updated with your latest activities and alerts.")}</p></div><div className="hidden items-center gap-3 sm:flex"><p className="text-right text-sm font-semibold italic leading-5 text-blue-100">{t("You're Always")}<br />{t("in the Loop!")}</p><Send className="size-9 -rotate-12 text-blue-400" /></div></div></header>

    {notificationsQuery.isPending ? <NotificationsSkeleton /> : notificationsQuery.isError ? <div role="alert" className="mt-3 rounded-xl border border-rose-400/20 bg-rose-500/[.06] p-5 text-sm text-rose-200">{t("Could not load notifications. Please try again later.")}</div> : <>
      <section className="mt-3 grid grid-cols-2 gap-2.5 xl:grid-cols-4"><Metric icon={<Bell className="size-5" />} label={t("Total Notifications")} value={String(notifications.length)} /><Metric icon={<Bell className="size-5" />} label={t("Unread")} value={String(unread.length)} amber /><Metric icon={<CheckCheck className="size-5" />} label={t("Read")} value={String(readCount)} green /><Metric icon={<CalendarDays className="size-5" />} label={t("Today")} value={String(todayCount)} /></section>

      <div className="mt-3 flex flex-col gap-2 sm:flex-row"><label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("Search notifications...")} className="h-10 w-full rounded-full border border-blue-500/40 bg-[#07152f] pl-9 pr-4 text-xs text-white outline-none placeholder:text-slate-400 focus:border-sky-400" /></label><div className="flex gap-1.5 overflow-x-auto pb-0.5">{(["ALL", "UNREAD", "READ", "QUIZ", "GENERAL"] as Filter[]).map((value) => <button key={value} type="button" onClick={() => setFilter(value)} className={`h-10 shrink-0 rounded-full border px-3 text-[10px] font-bold transition ${filter === value ? "border-blue-400 bg-blue-600 text-white shadow-lg shadow-blue-950/30" : "border-blue-400/30 bg-[#07152f] text-slate-300 hover:border-blue-400/60"}`}>{t(value === "ALL" ? "All Notifications" : value === "UNREAD" ? "Unread" : value === "READ" ? "Read" : value === "QUIZ" ? "Quiz" : "General")}{value === "UNREAD" && <span className="ml-1">({unread.length})</span>}</button>)}</div></div>

      <div className="mt-3 grid gap-3 lg:grid-cols-[1.65fr_0.95fr]"><section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]"><div className="flex items-center justify-between border-b border-blue-400/15 px-4 py-3"><h2 className="flex items-center gap-2 text-sm font-bold text-white"><Bell className="size-4 text-blue-300" />{t("Recent Notifications")}</h2><span className="text-[10px] text-slate-400">{filtered.length} {t("items")}</span></div><div className="space-y-1.5 p-2">{filtered.length ? filtered.map((item) => <NotificationRow key={item.id} item={item} active={selected?.id === item.id} onOpen={() => openNotification(item)} />) : <div className="px-4 py-10 text-center"><Bell className="mx-auto size-7 text-blue-300/70" /><p className="mt-2 text-xs font-semibold text-slate-300">{t("No notifications found")}</p><p className="mt-1 text-[10px] text-slate-500">{t("Try another filter or search term.")}</p></div>}</div></section>

        <aside className="space-y-3"><section className="overflow-hidden rounded-xl border border-blue-500/45 bg-[#07152f]"><h2 className="flex items-center gap-2 border-b border-blue-400/15 px-4 py-3 text-sm font-bold text-white"><SparkIcon />{t("Quick Info")}</h2><div className="p-3.5 text-center"><div className="relative mx-auto flex size-20 items-center justify-center rounded-full bg-[radial-gradient(circle,rgba(37,99,235,.25),rgba(7,21,47,.8)_70%)] text-blue-300"><Bell className="size-11" /><span className="absolute -right-1 top-0 text-amber-300">✦</span></div><p className="mt-2 text-[10px] text-slate-300">{t("You have")}</p><p className="text-xs font-bold text-white"><span className="text-amber-300">{unread.length}</span> {t("unread notifications")}</p><button type="button" disabled={!unread.length || markAllMutation.isPending} onClick={() => markAllMutation.mutate()} className="mt-3 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-sky-500 text-[10px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-50"><Check className="size-3.5" />{markAllMutation.isPending ? t("Marking as read...") : t("Mark All as Read")}</button>{markAllMutation.isError && <p role="alert" className="mt-2 text-[10px] text-rose-300">{t("Could not update all notifications. Please try again.")}</p>}</div></section>

        <section className="rounded-xl border border-blue-500/45 bg-[#07152f] p-3.5"><h2 className="text-[10px] font-bold text-white">{t("Notification Types")}</h2><div className="mt-3 flex items-center gap-4"><div aria-label={t("Notification type distribution")} className="size-[76px] shrink-0 rounded-full p-[11px]" style={{ background: donut }}><div className="flex size-full items-center justify-center rounded-full bg-[#07152f]"><Bell className="size-5 text-blue-300" /></div></div><div className="min-w-0 flex-1 space-y-1.5">{groups.map((group) => <div key={group.id} className="flex items-center gap-1.5 text-[9px] text-slate-300"><span className="size-2 shrink-0 rounded-full" style={{ backgroundColor: group.color }} /><span className="min-w-0 flex-1 truncate">{t(group.label)}</span><span className="text-slate-400">{totalGroups ? Math.round((group.count / totalGroups) * 100) : 0}%</span></div>)}</div></div></section>

        <section className="relative overflow-hidden rounded-xl border border-blue-500/35 bg-[linear-gradient(120deg,#0b2451,#07152f_72%)] p-3.5"><Send className="absolute right-3 top-3 size-6 -rotate-12 text-sky-300" /><h2 className="text-[11px] font-bold text-white">{t("Stay Connected!")}</h2><p className="mt-1 max-w-[80%] text-[9px] leading-4 text-slate-300">{t("Get the latest updates about your courses, classes and more.")}</p><Link href="/dashboard" className="mt-2 inline-flex items-center gap-1 text-[9px] font-bold text-sky-300">{t("Go to Dashboard")}<ChevronRight className="size-3" /></Link></section>
        </aside></div>
    </>}
  </main>;
}

function Metric({ icon, label, value, amber = false, green = false }: { icon: ReactNode; label: string; value: string; amber?: boolean; green?: boolean }) {
  return <article className="flex min-h-[70px] items-center gap-3 rounded-xl border border-blue-500/40 bg-[#07152f] px-3 py-2.5 sm:px-4"><span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${green ? "bg-emerald-500/15 text-emerald-300" : amber ? "bg-amber-400/15 text-amber-300" : "bg-blue-500/15 text-blue-300"}`}>{icon}</span><div><p className="text-[9px] text-slate-400">{label}</p><p className={`text-lg font-extrabold leading-5 ${green ? "text-emerald-300" : amber ? "text-amber-300" : "text-white"}`}>{value}</p></div></article>;
}

function NotificationRow({ item, active, onOpen }: { item: StudentNotification; active: boolean; onOpen: () => void }) {
  const { t, language } = useLanguage();
  const style = typePresentation(item.type);
  const Icon = style.icon;
  return <button type="button" onClick={onOpen} aria-pressed={active} className={`flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition sm:gap-3 ${active ? "border-blue-400/60 bg-blue-500/[.10]" : "border-blue-400/15 bg-[#091a39] hover:border-blue-400/40"}`}><span className={`flex size-10 shrink-0 items-center justify-center rounded-lg ${style.tile}`}><Icon className="size-5" /></span><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-1.5"><span className="truncate text-[11px] font-bold text-white">{item.title}</span><span className={`rounded-full px-1.5 py-0.5 text-[8px] font-bold ${style.className}`}>{t(style.label)}</span></span><span className="mt-0.5 line-clamp-1 block text-[10px] text-slate-400">{item.message}</span><span className="mt-1 flex items-center gap-1 text-[9px] text-slate-500"><CalendarDays className="size-3" />{dateLabel(item.createdAt, language)} · {timeLabel(item.createdAt, language)}</span></span><span className="flex shrink-0 flex-col items-end gap-2">{item.readAt ? <span className="rounded-full bg-slate-500/20 px-2 py-1 text-[8px] font-bold text-slate-300">{t("Read")}</span> : <span className="rounded-full bg-blue-500 px-2 py-1 text-[8px] font-bold text-white">{t("New")}</span>}<ChevronRight className="size-4 text-blue-300" /></span></button>;
}

function SparkIcon() { return <ShieldCheck className="size-4 text-amber-300" />; }

function NotificationsSkeleton() {
  return <div aria-busy="true" aria-label="Loading notifications" className="mt-3"><div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">{[0, 1, 2, 3].map((item) => <div key={item} className="flex min-h-[70px] items-center gap-3 rounded-xl border border-blue-500/40 bg-[#07152f] px-3 py-2.5"><span className="size-9 animate-pulse rounded-xl bg-blue-400/10" /><span><span className="block h-2.5 w-20 animate-pulse rounded bg-slate-400/20" /><span className="mt-2 block h-5 w-8 animate-pulse rounded bg-white/10" /></span></div>)}</div><div className="mt-3 flex gap-2"><span className="h-10 flex-1 animate-pulse rounded-full bg-[#07152f]" /><span className="h-10 w-24 animate-pulse rounded-full bg-blue-500/20" /><span className="h-10 w-20 animate-pulse rounded-full bg-[#07152f]" /></div><div className="mt-3 grid gap-3 lg:grid-cols-[1.65fr_0.95fr]"><section className="space-y-1.5 rounded-xl border border-blue-500/45 bg-[#07152f] p-2"><div className="h-9 animate-pulse border-b border-blue-400/15 px-2" />{[0, 1, 2, 3].map((item) => <div key={item} className="flex min-h-[72px] items-center gap-3 rounded-xl border border-blue-400/15 bg-[#091a39] p-2.5"><span className="size-10 animate-pulse rounded-lg bg-blue-400/15" /><span className="flex-1"><span className="block h-3 w-40 max-w-[75%] animate-pulse rounded bg-white/10" /><span className="mt-2 block h-2.5 w-full animate-pulse rounded bg-slate-300/10" /><span className="mt-2 block h-2 w-24 animate-pulse rounded bg-slate-300/10" /></span><span className="h-4 w-10 animate-pulse rounded-full bg-blue-400/15" /></div>)}</section><aside className="space-y-3"><div className="h-44 animate-pulse rounded-xl border border-blue-500/45 bg-[#07152f]" /><div className="h-32 animate-pulse rounded-xl border border-blue-500/45 bg-[#07152f]" /><div className="h-20 animate-pulse rounded-xl border border-blue-500/35 bg-[#0b2451]" /></aside></div></div>;
}
