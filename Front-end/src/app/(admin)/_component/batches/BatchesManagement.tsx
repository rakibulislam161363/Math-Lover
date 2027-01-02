"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, CalendarDays, Check, Clock3, Eye, Layers3, Pencil, Plus, Search, Trash2, UsersRound, X } from "lucide-react";
import { createAdminBatch, deleteAdminBatch, getAdminBatches, getAdminCourses, getAdminEnrollments, updateAdminBatch, type AdminBatch, type AdminBatchInput } from "@/api/admin.api";
import { useLanguage } from "@/providers/language.provider";

const PAGE_SIZE = 6;
const EMPTY_FORM: AdminBatchInput = { courseId: "", title: "", monthlyFee: 0, capacity: null, startDate: null, endDate: null, enrollmentOpen: false, status: "DRAFT" };

async function loadBatchManagement() {
  const [batches, courses, enrollments] = await Promise.all([getAdminBatches(), getAdminCourses(), getAdminEnrollments()]);
  return { batches, courses, enrollments };
}

function dateInput(value: string | null) {
  return value ? new Date(value).toISOString().slice(0, 10) : "";
}

function dateLabel(value: string | null) {
  return value ? new Intl.DateTimeFormat("en-BD", { month: "short", day: "2-digit", year: "numeric" }).format(new Date(value)) : "—";
}

export default function AdminBatchesPage() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useQuery({ queryKey: ["admin", "batches"], queryFn: loadBatchManagement });
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [classFilter, setClassFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<AdminBatch | null>(null);
  const [viewOnly, setViewOnly] = useState(false);
  const [form, setForm] = useState<AdminBatchInput>(EMPTY_FORM);
  const [dialogError, setDialogError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminBatch | null>(null);

  const batches = data?.batches ?? [];
  const courses = data?.courses ?? [];
  const enrollments = data?.enrollments ?? [];
  const studentCount = (batchId: string) => enrollments.filter((item) => item.batch.id === batchId && ["ACTIVE", "COMPLETED"].includes(item.status)).length;
  const activeCount = batches.filter((batch) => batch.status === "ACTIVE").length;
  const inactiveCount = batches.filter((batch) => batch.status === "INACTIVE").length;
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return batches.filter((batch) => (!term || `${batch.title} ${batch.course.title} ${batch.course.classLevel}`.toLowerCase().includes(term))
      && (courseFilter === "ALL" || batch.course.id === courseFilter)
      && (classFilter === "ALL" || batch.course.classLevel === classFilter)
      && (statusFilter === "ALL" || batch.status === statusFilter));
  }, [batches, classFilter, courseFilter, search, statusFilter]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageRows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["admin", "batches"] }),
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
    queryClient.invalidateQueries({ queryKey: ["admin", "courses"] }),
  ]);
  const saveMutation = useMutation({
    mutationFn: (input: AdminBatchInput) => editing ? updateAdminBatch(editing.id, input) : createAdminBatch(input),
    onSuccess: async () => { await refresh(); setEditing(null); setForm(EMPTY_FORM); setDialogError(""); },
    onError: (error) => setDialogError(error instanceof Error ? error.message : t("Could not save batch.")),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteAdminBatch,
    onSuccess: async () => { await refresh(); setDeleteTarget(null); setDialogError(""); },
    onError: (error) => setDialogError(error instanceof Error ? error.message : t("Could not delete batch.")),
  });

  function openCreate() {
    setEditing(null); setViewOnly(false); setForm({ ...EMPTY_FORM, courseId: courses[0]?.id ?? "" }); setDialogError("");
  }
  function openBatch(batch: AdminBatch, readOnly = false) {
    setEditing(readOnly ? null : batch);
    setViewOnly(readOnly);
    setForm({ courseId: batch.course.id, title: batch.title, monthlyFee: Number(batch.monthlyFee), capacity: batch.capacity, startDate: batch.startDate, endDate: batch.endDate, enrollmentOpen: batch.enrollmentOpen, status: batch.status as AdminBatchInput["status"] });
    setDialogError("");
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    saveMutation.mutate(form);
  }
  function updateDate(key: "startDate" | "endDate", value: string) {
    setForm((current) => ({ ...current, [key]: value ? new Date(`${value}T00:00:00.000Z`).toISOString() : null }));
  }

  const stats = [
    { label: "Total Batches", value: batches.length, icon: CalendarDays, accent: "text-blue-300", iconBg: "bg-blue-500/20" },
    { label: "Active Batches", value: activeCount, icon: Check, accent: "text-emerald-300", iconBg: "bg-emerald-500" },
    { label: "Inactive Batches", value: inactiveCount, icon: Clock3, accent: "text-amber-300", iconBg: "bg-amber-500" },
    { label: "Total Enrollments", value: enrollments.length, icon: UsersRound, accent: "text-blue-300", iconBg: "bg-blue-500/20" },
  ];

  return <main className="mx-auto w-full max-w-[1440px] space-y-2.5 px-3 py-3 sm:px-4">
    <section className="relative overflow-hidden rounded-xl border border-blue-500/60 bg-[radial-gradient(ellipse_at_70%_30%,rgba(29,78,216,.4),transparent_45%),linear-gradient(110deg,#07142e,#06112a_60%,#081b46)] px-4 py-3.5 sm:px-6">
      <div className="pointer-events-none absolute -right-10 -top-16 size-48 rounded-full bg-blue-500/15 blur-3xl" />
      <div className="relative flex items-center gap-4"><span className="grid size-12 shrink-0 place-items-center rounded-xl text-blue-500 sm:size-14"><UsersRound className="size-11 fill-blue-500" /></span><div><p className="text-[10px] font-bold uppercase tracking-[.16em] text-blue-300">{t("Admin workspace")}</p><h1 className="mt-0.5 text-xl font-extrabold text-white sm:text-2xl">{t("Batch")} <span className="text-sky-500">{t("Management")}</span></h1><p className="text-[11px] text-slate-300">{t("Create and manage your batches here.")}</p></div><Layers3 className="ml-auto hidden size-11 text-blue-400 sm:block" /></div>
    </section>

    <section aria-label={t("Batch summary")} className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
      {stats.map(({ label, value, icon: Icon, accent, iconBg }) => <article key={label} className="flex min-h-[54px] items-center gap-2.5 rounded-xl border border-blue-500/55 bg-[#061229] px-2.5 py-2 sm:px-3"><span className={`grid size-8 shrink-0 place-items-center rounded-full ${iconBg} ${label === "Active Batches" || label === "Inactive Batches" ? "text-white" : accent}`}><Icon className="size-5" /></span><div><p className="text-base font-extrabold leading-5 text-white">{isPending ? <span className="inline-block h-5 w-9 animate-pulse rounded bg-white/10 align-middle" /> : value.toLocaleString("en-BD")}</p><p className="text-[9px] text-slate-300 sm:text-[10px]">{t(label)}</p></div></article>)}
    </section>

    <section className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder={t("Search batches by course, class or name...")} className="h-9 w-full rounded-full border border-blue-500/45 bg-[#061229] pl-9 pr-3 text-[11px] text-white outline-none placeholder:text-slate-500 focus:border-sky-400" /></label>
      <select aria-label={t("Filter by course")} value={courseFilter} onChange={(event) => { setCourseFilter(event.target.value); setPage(1); }} className="h-9 rounded-full border border-blue-500/45 bg-[#061229] px-3 text-[10px] text-slate-200 outline-none"><option value="ALL">{t("All Courses")}</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select>
      <select aria-label={t("Filter by class")} value={classFilter} onChange={(event) => { setClassFilter(event.target.value); setPage(1); }} className="h-9 rounded-full border border-blue-500/45 bg-[#061229] px-3 text-[10px] text-slate-200 outline-none"><option value="ALL">{t("All Classes")}</option>{[...new Set(courses.map((course) => course.classLevel))].sort().map((level) => <option key={level} value={level}>{level.replace("CLASS_", "Class ")}</option>)}</select>
      <select aria-label={t("Filter by status")} value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="h-9 rounded-full border border-blue-500/45 bg-[#061229] px-3 text-[10px] text-slate-200 outline-none"><option value="ALL">{t("All Status")}</option>{["ACTIVE", "INACTIVE", "DRAFT", "COMPLETED"].map((status) => <option key={status} value={status}>{t(status[0] + status.slice(1).toLowerCase())}</option>)}</select>
      <button type="button" onClick={openCreate} disabled={isPending || !courses.length} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-blue-600 px-4 text-[11px] font-bold text-white shadow-lg shadow-blue-900/30 hover:bg-blue-500 disabled:opacity-50"><Plus className="size-4" />{t("Create Batch")}</button>
    </section>

    {isError ? <p role="alert" className="rounded-xl border border-rose-400/20 bg-rose-500/[.06] p-4 text-sm text-rose-200">{t("Could not load batch data. Please refresh and try again.")}</p> : <section className="overflow-hidden rounded-xl border border-blue-500/50 bg-[#020b1c]">
      <div className="overflow-x-auto"><table className="w-full min-w-[810px] border-collapse text-left"><thead className="bg-blue-500/[.08] text-[9px] font-semibold text-slate-300"><tr>{["#", "Course", "Class", "Batch Name", "Start Date", "End Date", "Status", "Students", "Actions"].map((label) => <th key={label} className="px-2.5 py-2.5">{t(label)}</th>)}</tr></thead>
        <tbody className="divide-y divide-blue-400/10">{isPending ? Array.from({ length: PAGE_SIZE }, (_, index) => <tr key={index}>{Array.from({ length: 9 }, (_, cell) => <td key={cell} className="px-2.5 py-2.5"><span className="block h-4 animate-pulse rounded bg-white/[.07]" /></td>)}</tr>) : pageRows.length ? pageRows.map((batch, index) => <tr key={batch.id} className="text-[9px] text-slate-200 transition hover:bg-blue-500/[.035]">
          <td className="px-2.5 py-2 text-slate-400">{((page - 1) * PAGE_SIZE + index + 1).toLocaleString("en-BD")}</td>
          <td className="max-w-40 px-2.5 py-2"><span className="flex items-center gap-2 truncate"><span className="grid size-6 shrink-0 place-items-center rounded-full bg-orange-500 text-white"><BookOpen className="size-3.5" /></span><span className="truncate">{batch.course.title}</span></span></td>
          <td className="px-2.5 py-2"><span className="rounded-full bg-blue-700 px-2 py-1 text-[9px] font-semibold text-white">{batch.course.classLevel.replace("CLASS_", "Class ")}</span></td>
          <td className="px-2.5 py-2 font-medium text-white">{batch.title}</td><td className="whitespace-nowrap px-2.5 py-2">{dateLabel(batch.startDate)}</td><td className="whitespace-nowrap px-2.5 py-2">{dateLabel(batch.endDate)}</td>
          <td className="px-2.5 py-2"><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${batch.status === "ACTIVE" ? "bg-emerald-500/25 text-emerald-300" : batch.status === "INACTIVE" ? "bg-amber-500/25 text-amber-300" : "bg-slate-500/20 text-slate-300"}`}>{t(batch.status[0] + batch.status.slice(1).toLowerCase())}</span></td>
          <td className="px-2.5 py-2">{studentCount(batch.id).toLocaleString("en-BD")}</td>
          <td className="px-2.5 py-2"><div className="flex items-center gap-1"><button type="button" title={t("View batch")} aria-label={t("View batch")} onClick={() => openBatch(batch, true)} className="grid size-6 place-items-center rounded-md bg-blue-600 text-white hover:bg-blue-500"><Eye className="size-3" /></button><button type="button" title={t("Edit batch")} aria-label={t("Edit batch")} onClick={() => openBatch(batch)} className="grid size-6 place-items-center rounded-md bg-blue-600 text-white hover:bg-blue-500"><Pencil className="size-3" /></button><button type="button" title={t("Delete batch")} aria-label={t("Delete batch")} onClick={() => { setDialogError(""); setDeleteTarget(batch); }} className="grid size-6 place-items-center rounded-md bg-rose-700 text-white hover:bg-rose-600"><Trash2 className="size-3" /></button></div></td>
        </tr>) : <tr><td colSpan={9} className="p-8 text-center text-xs text-slate-400">{t(batches.length ? "No batches match these filters." : "No batches available yet.")}</td></tr>}</tbody>
      </table></div>
      <footer className="flex items-center justify-between gap-3 border-t border-blue-400/10 px-2.5 py-2 text-[9px] text-slate-300"><span>{t("Showing")} {filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0} {t("to")} {Math.min(page * PAGE_SIZE, filtered.length)} {t("of")} {filtered.length} {t("batches")}</span><div className="flex items-center gap-1"><button type="button" aria-label={t("Previous page")} onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1} className="grid size-6 place-items-center rounded border border-blue-500/30 disabled:opacity-40">‹</button><span className="grid size-6 place-items-center rounded bg-blue-600 text-white">{page.toLocaleString("en-BD")}</span><button type="button" aria-label={t("Next page")} onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page >= pageCount} className="grid size-6 place-items-center rounded border border-blue-500/30 disabled:opacity-40">›</button></div></footer>
    </section>}

    {(editing || viewOnly || form.courseId) && <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !saveMutation.isPending) { setEditing(null); setViewOnly(false); setForm(EMPTY_FORM); } }}><section role="dialog" aria-modal="true" aria-labelledby="batch-dialog-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-blue-400/30 bg-[#07152f] p-5 shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-[10px] uppercase tracking-widest text-sky-300">{t("Batch Management")}</p><h2 id="batch-dialog-title" className="mt-1 text-lg font-bold text-white">{t(viewOnly ? "Batch Details" : editing ? "Edit Batch" : "Create Batch")}</h2></div><button type="button" aria-label={t("Close")} onClick={() => { setEditing(null); setViewOnly(false); setForm(EMPTY_FORM); }} className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10"><X className="size-4" /></button></div>
      <form onSubmit={submit} className="mt-4 grid gap-3 sm:grid-cols-2"><label className="block text-xs text-slate-300 sm:col-span-2">{t("Course")}<select required disabled={viewOnly} value={form.courseId} onChange={(event) => setForm((current) => ({ ...current, courseId: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white outline-none">{courses.map((course) => <option key={course.id} value={course.id}>{course.title} · {course.classLevel.replace("CLASS_", "Class ")}</option>)}</select></label>
        <label className="block text-xs text-slate-300 sm:col-span-2">{t("Batch Name")}<input required disabled={viewOnly} maxLength={255} value={form.title} onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white outline-none focus:border-sky-400" /></label>
        <label className="block text-xs text-slate-300">{t("Monthly Fee")}<input required disabled={viewOnly} type="number" min="0.01" step="0.01" value={form.monthlyFee || ""} onChange={(event) => setForm((current) => ({ ...current, monthlyFee: Number(event.target.value) }))} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white outline-none" /></label>
        <label className="block text-xs text-slate-300">{t("Student Capacity")}<input disabled={viewOnly} type="number" min="1" value={form.capacity ?? ""} onChange={(event) => setForm((current) => ({ ...current, capacity: event.target.value ? Number(event.target.value) : null }))} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white outline-none" /></label>
        <label className="block text-xs text-slate-300">{t("Start Date")}<input disabled={viewOnly} type="date" value={dateInput(form.startDate)} onChange={(event) => updateDate("startDate", event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white outline-none" /></label>
        <label className="block text-xs text-slate-300">{t("End Date")}<input disabled={viewOnly} type="date" value={dateInput(form.endDate)} onChange={(event) => updateDate("endDate", event.target.value)} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white outline-none" /></label>
        <label className="block text-xs text-slate-300">{t("Status")}<select disabled={viewOnly} value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as AdminBatchInput["status"] }))} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white outline-none">{["DRAFT", "ACTIVE", "INACTIVE", "COMPLETED"].map((status) => <option key={status} value={status}>{t(status[0] + status.slice(1).toLowerCase())}</option>)}</select></label>
        <label className="flex items-center gap-2 self-end pb-3 text-xs text-slate-300"><input type="checkbox" disabled={viewOnly} checked={form.enrollmentOpen} onChange={(event) => setForm((current) => ({ ...current, enrollmentOpen: event.target.checked }))} className="size-4 accent-blue-500" />{t("Enrollment Open")}</label>
        {dialogError && <p role="alert" className="text-xs text-rose-300 sm:col-span-2">{dialogError}</p>}{!viewOnly && <button type="submit" disabled={saveMutation.isPending || !courses.length} className="rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50 sm:col-span-2">{saveMutation.isPending ? t("Saving...") : t(editing ? "Save Changes" : "Create Batch")}</button>}
      </form></section></div>}

    {deleteTarget && <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4"><section role="alertdialog" aria-modal="true" aria-labelledby="delete-batch-title" className="w-full max-w-md rounded-2xl border border-rose-400/30 bg-[#07152f] p-5"><h2 id="delete-batch-title" className="text-lg font-bold text-white">{t("Delete batch?")}</h2><p className="mt-2 text-sm leading-6 text-slate-300">{t("Delete this batch?")} <strong>{deleteTarget.title}</strong></p>{dialogError && <p role="alert" className="mt-3 text-xs text-rose-300">{dialogError}</p>}<div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setDeleteTarget(null)} className="rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300">{t("Cancel")}</button><button type="button" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget.id)} className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{deleteMutation.isPending ? t("Deleting...") : t("Delete Batch")}</button></div></section></div>}
  </main>;
}
