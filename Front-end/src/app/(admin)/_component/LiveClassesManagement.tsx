"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Activity, ArrowRight, CalendarDays, Check, Clock3, ExternalLink, Lightbulb, Pencil, Play, Plus, Radio, UsersRound, Video, X } from "lucide-react";
import { getAdminBatches, getAdminCourses, type AdminBatch } from "@/api/admin.api";
import { createBatchSession, getBatchSessions, updateLiveSession, type LiveSession, type LiveSessionInput } from "@/api/live-classes.api";
import { useLanguage } from "@/providers/language.provider";

type Mode = "list" | "create" | "detail" | "edit";
type Props = { mode?: Mode; liveClassId?: string };
type FormState = { batchId: string; title: string; topic: string; date: string; startTime: string; endTime: string; meetUrl: string };

const emptyForm: FormState = { batchId: "", title: "", topic: "", date: "", startTime: "", endTime: "", meetUrl: "" };
const datePart = (value: string) => new Date(value).toLocaleDateString("en-CA");
const timePart = (value: string) => new Date(value).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });
const dateTime = (date: string, time: string) => new Date(`${date}T${time}:00`).toISOString();

async function loadLiveClasses() {
  const [batches, courses] = await Promise.all([getAdminBatches(), getAdminCourses()]);
  const results = await Promise.allSettled(batches.map((batch) => getBatchSessions(batch.id)));
  const sessions = results.flatMap((result) => result.status === "fulfilled" ? result.value : []);
  const batchById = new Map(batches.map((batch) => [batch.id, batch]));
  const rows = sessions.flatMap((session) => {
    const batch = batchById.get(session.batchId);
    return batch ? [{ ...session, batch }] : [];
  }).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  return { batches, courses, rows };
}

function displayStatus(session: LiveSession, now: number) {
  if (session.status === "CANCELLED") return "CANCELLED";
  if (session.status === "COMPLETED" || new Date(session.endsAt).getTime() <= now) return "COMPLETED";
  if (session.status === "LIVE" || (new Date(session.startsAt).getTime() <= now && new Date(session.endsAt).getTime() > now)) return "LIVE";
  return "SCHEDULED";
}

export default function LiveClassesManagement({ mode = "list", liveClassId }: Props) {
  const { t } = useLanguage();
  const router = useRouter();
  const routeParams = useParams<{ liveClassId?: string }>();
  const resolvedLiveClassId = liveClassId ?? routeParams?.liveClassId;
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useQuery({ queryKey: ["admin", "live-classes"], queryFn: loadLiveClasses });
  const [form, setForm] = useState<FormState>(emptyForm);
  const [formError, setFormError] = useState("");
  const batches = data?.batches ?? [];
  const courses = data?.courses ?? [];
  const rows = data?.rows ?? [];
  const current = rows.find((session) => session.id === resolvedLiveClassId);
  const now = Date.now();
  const tableRows = rows.filter((session) => !["CANCELLED", "COMPLETED"].includes(displayStatus(session, now)));

  useEffect(() => {
    if (current && (mode === "edit" || mode === "detail")) {
      setForm({ batchId: current.batchId, title: current.title, topic: current.topic ?? "", date: datePart(current.startsAt), startTime: timePart(current.startsAt), endTime: timePart(current.endsAt), meetUrl: current.meetUrl ?? "" });
    } else if (batches.length && !form.batchId) {
      setForm((value) => ({ ...value, batchId: batches[0].id }));
    }
  }, [batches, current, form.batchId, mode]);

  const selectedBatch = batches.find((batch) => batch.id === form.batchId);
  const eligibleBatches = useMemo(() => selectedBatch ? batches.filter((batch) => batch.course.id === selectedBatch.course.id) : batches, [batches, selectedBatch]);
  const counts = {
    total: rows.filter((session) => session.status !== "CANCELLED").length,
    upcoming: rows.filter((session) => displayStatus(session, now) === "SCHEDULED").length,
    ongoing: rows.filter((session) => displayStatus(session, now) === "LIVE").length,
    completed: rows.filter((session) => displayStatus(session, now) === "COMPLETED").length,
  };

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin", "live-classes"] });
  const saveMutation = useMutation({
    mutationFn: (input: LiveSessionInput) => mode === "edit" && resolvedLiveClassId
      ? updateLiveSession(resolvedLiveClassId, input)
      : createBatchSession(form.batchId, input),
    onSuccess: async () => {
      await refresh();
      setFormError("");
      if (mode !== "list") router.push("/admin/live-classes");
      else setForm({ ...emptyForm, batchId: form.batchId });
    },
    onError: (error) => setFormError(error instanceof Error ? error.message : t("Could not save live class.")),
  });
  const cancelMutation = useMutation({
    mutationFn: (sessionId: string) => updateLiveSession(sessionId, { status: "CANCELLED" }),
    onSuccess: refresh,
  });

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (!form.date || !form.startTime || !form.endTime) return setFormError(t("Select a date, start time and end time."));
    const startsAt = dateTime(form.date, form.startTime);
    const endsAt = dateTime(form.date, form.endTime);
    if (new Date(endsAt) <= new Date(startsAt)) return setFormError(t("End time must be after start time."));
    saveMutation.mutate({ title: form.title.trim(), topic: form.topic.trim() || null, startsAt, endsAt, meetUrl: form.meetUrl.trim() || null, status: mode === "edit" ? current?.status as LiveSessionInput["status"] : "SCHEDULED" });
  }

  const formSection = <section className="rounded-xl border border-blue-500/50 bg-[#061229] p-3"><h2 className="flex items-center gap-2 text-xs font-bold text-white"><CalendarDays className="size-4 text-sky-300" />{t(mode === "edit" ? "Edit Live Class" : "Schedule Live Class")}</h2>
    <form onSubmit={submit} className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
      <label className="min-w-0 text-[10px] text-slate-300">{t("Select Course")}<select required value={selectedBatch?.course.id ?? ""} onChange={(event) => { const nextBatch = batches.find((batch) => batch.course.id === event.target.value); setForm((value) => ({ ...value, batchId: nextBatch?.id ?? "" })); }} className="mt-1 h-9 w-full rounded-lg border border-blue-500/35 bg-[#030d20] px-2 text-[10px] text-white"><option value="">{t("Select Course")}</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
      <label className="min-w-0 text-[10px] text-slate-300">{t("Select Batch")}<select required value={form.batchId} onChange={(event) => setForm((value) => ({ ...value, batchId: event.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-blue-500/35 bg-[#030d20] px-2 text-[10px] text-white"><option value="">{t("Select Batch")}</option>{eligibleBatches.map((batch) => <option key={batch.id} value={batch.id}>{batch.title}</option>)}</select></label>
      <label className="min-w-0 text-[10px] text-slate-300">{t("Class Title / Topic")}<input required maxLength={255} value={form.title} onChange={(event) => setForm((value) => ({ ...value, title: event.target.value, topic: event.target.value }))} placeholder={t("Class title or topic")} className="mt-1 h-9 w-full rounded-lg border border-blue-500/35 bg-[#030d20] px-2 text-[10px] text-white placeholder:text-slate-500" /></label>
      <label className="min-w-0 text-[10px] text-slate-300">{t("Date")}<input required type="date" value={form.date} onChange={(event) => setForm((value) => ({ ...value, date: event.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-blue-500/35 bg-[#030d20] px-2 text-[10px] text-white" /></label>
      <label className="min-w-0 text-[10px] text-slate-300">{t("Start Time")}<input required type="time" value={form.startTime} onChange={(event) => setForm((value) => ({ ...value, startTime: event.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-blue-500/35 bg-[#030d20] px-2 text-[10px] text-white" /></label>
      <label className="min-w-0 text-[10px] text-slate-300">{t("End Time")}<input required type="time" value={form.endTime} onChange={(event) => setForm((value) => ({ ...value, endTime: event.target.value }))} className="mt-1 h-9 w-full rounded-lg border border-blue-500/35 bg-[#030d20] px-2 text-[10px] text-white" /></label>
      <label className="min-w-0 text-[10px] text-slate-300 sm:col-span-2">{t("Google Meet Link")}<input type="url" value={form.meetUrl} onChange={(event) => setForm((value) => ({ ...value, meetUrl: event.target.value }))} placeholder="https://meet.google.com/..." className="mt-1 h-9 w-full rounded-lg border border-blue-500/35 bg-[#030d20] px-2 text-[10px] text-white placeholder:text-slate-500" /></label>
      {formError && <p role="alert" className="text-[10px] text-rose-300 sm:col-span-2 lg:col-span-4">{formError}</p>}
      <div className="flex gap-2 sm:col-span-2 lg:col-span-4"><button type="submit" disabled={saveMutation.isPending || !batches.length} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-[10px] font-bold text-white hover:bg-blue-500 disabled:opacity-50"><Plus className="size-3.5" />{t(saveMutation.isPending ? "Saving..." : mode === "edit" ? "Save Changes" : "Schedule Class")}</button>{mode !== "list" && <Link href="/admin/live-classes" className="inline-flex h-9 items-center rounded-lg border border-white/10 px-3 text-[10px] text-slate-300">{t("Cancel")}</Link>}</div>
    </form>
  </section>;

  return <main className="mx-auto w-full max-w-[1440px] space-y-2.5 px-3 py-3 sm:px-4">
    <section className="relative overflow-hidden rounded-xl border border-blue-500/60 bg-[radial-gradient(ellipse_at_70%_30%,rgba(29,78,216,.4),transparent_45%),linear-gradient(110deg,#07142e,#06112a_60%,#081b46)] px-4 py-3.5 sm:px-6"><div className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-blue-500/15 blur-3xl" /><div className="relative flex items-center gap-3"><span className="grid size-12 place-items-center rounded-xl text-sky-400"><Radio className="size-10" /></span><div><h1 className="text-xl font-extrabold text-white sm:text-2xl">{t("Live")} <span className="text-sky-500">{t("Classes")}</span></h1><p className="text-[11px] text-slate-300">{t("Schedule and manage your live classes here.")}</p></div><Video className="ml-auto hidden size-10 text-emerald-400 sm:block" /></div></section>

    {mode === "detail" && <section className="rounded-xl border border-blue-500/40 bg-[#061229] p-4">{current ? <><div className="flex flex-wrap items-start justify-between gap-3"><div><p className="text-[10px] text-sky-300">{current.batch.course.title} · {current.batch.title}</p><h2 className="mt-1 text-lg font-bold text-white">{current.title}</h2><p className="mt-1 text-xs text-slate-400">{current.topic}</p></div><Link href={`/admin/live-classes/${current.id}/edit`} className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white">{t("Edit Class")}</Link></div><p className="mt-4 text-sm text-slate-200">{new Intl.DateTimeFormat("en-BD", { dateStyle: "full", timeStyle: "short" }).format(new Date(current.startsAt))} – {new Intl.DateTimeFormat("en-BD", { timeStyle: "short" }).format(new Date(current.endsAt))}</p>{current.meetUrl && <a href={current.meetUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs text-sky-300">{t("Google Meet Link")} <ExternalLink className="size-3" /></a>}</> : <p className="text-sm text-slate-400">{t(isPending ? "Loading..." : "Live class not found.")}</p>}</section>}
    {mode === "list" && <section aria-label={t("Live class overview")} className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">{[
      { label: "Total Live Classes", value: counts.total, icon: CalendarDays, color: "text-blue-300", bg: "bg-blue-500/20" },
      { label: "Upcoming Classes", value: counts.upcoming, icon: Check, color: "text-emerald-300", bg: "bg-emerald-500" },
      { label: "Ongoing Classes", value: counts.ongoing, icon: Activity, color: "text-violet-300", bg: "bg-violet-500/20" },
      { label: "Completed Classes", value: counts.completed, icon: Clock3, color: "text-sky-300", bg: "bg-blue-500/20" },
    ].map(({ label, value, icon: Icon, color, bg }) => <article key={label} className="flex min-h-[54px] items-center gap-2.5 rounded-xl border border-blue-500/50 bg-[#061229] px-3 py-2"><span className={`grid size-8 place-items-center rounded-full ${bg} ${label === "Upcoming Classes" ? "text-white" : color}`}><Icon className="size-5" /></span><div><p className="text-base font-extrabold leading-5 text-white">{isPending ? <span className="inline-block h-5 w-8 animate-pulse rounded bg-white/10" /> : value.toLocaleString("en-BD")}</p><p className="text-[9px] text-slate-300">{t(label)}</p></div></article>)}</section>}

    {mode === "edit" && current && formSection}
    {mode === "edit" && !current && <section className="rounded-xl border border-blue-500/40 bg-[#061229] p-4 text-sm text-slate-400">{t(isPending ? "Loading..." : "Live class not found.")}</section>}
    {mode === "create" && formSection}
    {mode === "list" && formSection}

    {mode === "list" && <section className="overflow-hidden rounded-xl border border-blue-500/50 bg-[#020b1c]"><header className="flex items-center justify-between border-b border-blue-400/10 px-3 py-2"><h2 className="flex items-center gap-2 text-xs font-bold text-white"><Video className="size-4 text-blue-400" />{t("Upcoming Live Classes")}</h2><Link href="/admin/live-classes/create" className="inline-flex items-center gap-1 text-[10px] font-semibold text-sky-300">{t("Schedule Class")} <ArrowRight className="size-3" /></Link></header>
      {cancelMutation.isError && <p role="alert" className="px-3 pt-2 text-[10px] text-rose-300">{cancelMutation.error instanceof Error ? cancelMutation.error.message : t("Could not cancel live class.")}</p>}{isError ? <p role="alert" className="p-4 text-xs text-rose-300">{t("Could not load live classes. Please refresh and try again.")}</p> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] border-collapse text-left"><thead className="bg-blue-500/[.06] text-[9px] font-semibold text-slate-400"><tr>{["#", "Course", "Batch", "Topic", "Date & Time", "Meet Link", "Status", "Actions"].map((label) => <th key={label} className="px-2.5 py-2">{t(label)}</th>)}</tr></thead><tbody className="divide-y divide-blue-400/10">{isPending ? Array.from({ length: 3 }, (_, index) => <tr key={index} aria-hidden="true">{Array.from({ length: 8 }, (_, cell) => <td key={cell} className="px-2.5 py-2.5"><span className="block h-4 animate-pulse rounded bg-white/[.07]" /></td>)}</tr>) : tableRows.length ? tableRows.map((session, index) => {
        const status = displayStatus(session, now);
        return <tr key={session.id} className="text-[9px] text-slate-200 hover:bg-blue-500/[.035]"><td className="px-2.5 py-2 text-slate-400">{(index + 1).toLocaleString("en-BD")}</td><td className="max-w-40 truncate px-2.5 py-2"><span className="mr-2 inline-grid size-5 place-items-center rounded-full bg-orange-500 text-white"><UsersRound className="size-3" /></span>{session.batch.course.title}</td><td className="px-2.5 py-2"><span className="rounded-full bg-blue-700 px-2 py-1 text-white">{session.batch.course.classLevel.replace("CLASS_", "Class ")}</span> <span className="ml-1">{session.batch.title}</span></td><td className="px-2.5 py-2">{session.topic || session.title}</td><td className="whitespace-nowrap px-2.5 py-2">{new Intl.DateTimeFormat("en-BD", { dateStyle: "medium", timeStyle: "short" }).format(new Date(session.startsAt))}</td><td className="px-2.5 py-2">{session.meetUrl ? <a href={session.meetUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full bg-blue-700 px-2 py-1 text-white">{t("Join Link")} <ExternalLink className="size-2.5" /></a> : <span className="text-slate-500">—</span>}</td><td className="px-2.5 py-2"><span className={`rounded-full px-2 py-1 font-bold ${status === "SCHEDULED" ? "bg-emerald-500/20 text-emerald-300" : status === "LIVE" ? "bg-violet-500/20 text-violet-300" : "bg-slate-500/20 text-slate-300"}`}>{t(status[0] + status.slice(1).toLowerCase())}</span></td><td className="px-2.5 py-2"><div className="flex items-center gap-1"><Link href={`/admin/live-classes/${session.id}`} title={t("View class")} aria-label={t("View class")} className="grid size-6 place-items-center rounded-md bg-blue-600 text-white"><ExternalLink className="size-3" /></Link><Link href={`/admin/live-classes/${session.id}/edit`} title={t("Edit class")} aria-label={t("Edit class")} className="grid size-6 place-items-center rounded-md bg-blue-600 text-white"><Pencil className="size-3" /></Link><button type="button" title={t("Cancel class")} aria-label={t("Cancel class")} disabled={cancelMutation.isPending} onClick={() => cancelMutation.mutate(session.id)} className="grid size-6 place-items-center rounded-md bg-rose-700 text-white disabled:opacity-50"><X className="size-3" /></button></div></td></tr>;
      }) : <tr><td colSpan={8} className="p-7 text-center text-xs text-slate-400">{t("No live classes are scheduled.")}</td></tr>}</tbody></table></div>}</section>}

    {mode === "list" && <section className="grid gap-2 sm:grid-cols-2"><article className="rounded-xl border border-blue-500/40 bg-[#061229] p-3"><h2 className="flex items-center gap-1.5 text-[11px] font-bold text-white"><Lightbulb className="size-4 text-amber-300" />{t("Live Class Guidelines")}</h2><ul className="mt-2 space-y-1 text-[9px] text-slate-300"><li>✅ {t("Use Google Meet for live classes.")}</li><li>✅ {t("Only eligible students in the selected batch can access the class.")}</li><li>✅ {t("Join becomes available shortly before the class starts.")}</li></ul></article><article className="rounded-xl border border-blue-500/40 bg-[#061229] p-3"><h2 className="flex items-center gap-1.5 text-[11px] font-bold text-white"><Check className="size-4 text-amber-300" />{t("Quick Actions")}</h2><div className="mt-2 grid grid-cols-2 gap-2"><Link href="/admin/live-classes" className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-2 text-center text-[9px] font-semibold text-white"><CalendarDays className="size-3.5" />{t("View All Classes")}</Link><Link href="/admin/live-classes/create" className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg bg-violet-700 px-2 text-center text-[9px] font-semibold text-white"><Plus className="size-3.5" />{t("Schedule Live Class")}</Link></div></article></section>}

    {mode === "detail" && current && <section className="grid gap-2 rounded-xl border border-blue-500/30 bg-[#061229] p-3 sm:grid-cols-2"><div><h3 className="flex items-center gap-1.5 text-[11px] font-bold text-white"><Lightbulb className="size-4 text-amber-300" />{t("Live Class Guidelines")}</h3><p className="mt-2 text-[10px] text-slate-300">{t("The class is visible to eligible students in this batch.")}</p></div><div><h3 className="text-[11px] font-bold text-white">{t("Quick Actions")}</h3><a href={current.meetUrl ?? "#"} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-[10px] font-semibold text-white"><Play className="size-3" />{t("Open Google Meet")}</a></div></section>}
  </main>;
}
