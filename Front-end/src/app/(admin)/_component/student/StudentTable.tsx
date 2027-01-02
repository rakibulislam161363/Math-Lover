"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ChevronLeft, ChevronRight, Eye, Pencil, Trash2, X } from "lucide-react";
import type { AdminEnrollment } from "@/api/admin.api";
import { useLanguage } from "@/providers/language.provider";

type EditableStatus = "ACTIVE" | "SUSPENDED" | "CANCELLED";

export function StudentTableSkeleton() {
  return <section aria-hidden="true" className="overflow-hidden rounded-xl border border-blue-500/35 bg-[#061229]">
    <div className="overflow-x-auto"><table className="w-full min-w-[760px] border-collapse text-left">
      <thead className="bg-blue-500/[.06]"><tr>{Array.from({ length: 8 }, (_, index) => <th key={index} className="px-3 py-2.5"><div className="h-2 w-12 animate-pulse rounded bg-blue-200/10" /></th>)}</tr></thead>
      <tbody className="divide-y divide-blue-400/10">{Array.from({ length: 6 }, (_, row) => <tr key={row}>{Array.from({ length: 8 }, (_, column) => <td key={column} className="px-3 py-3"><div className={`h-3 animate-pulse rounded bg-blue-200/10 ${column === 1 ? "w-28" : column === 7 ? "w-16" : "w-20"}`} /></td>)}</tr>)}</tbody>
    </table></div>
    <div className="flex items-center justify-between border-t border-blue-400/10 px-3 py-2"><div className="h-2.5 w-36 animate-pulse rounded bg-blue-200/10" /><div className="h-7 w-24 animate-pulse rounded bg-blue-200/10" /></div>
  </section>;
}

export default function StudentTable({ rows, onUpdate, onDelete, isSaving, isDeleting, actionError, onClearActionError }: {
  rows: AdminEnrollment[];
  onUpdate: (enrollment: AdminEnrollment, status: EditableStatus, reason: string) => Promise<void>;
  onDelete: (student: AdminEnrollment["student"]) => Promise<void>;
  isSaving: boolean;
  isDeleting: boolean;
  actionError: string;
  onClearActionError: () => void;
}) {
  const { t } = useLanguage();
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<AdminEnrollment | null>(null);
  const [mode, setMode] = useState<"details" | "edit" | "delete" | null>(null);
  const [nextStatus, setNextStatus] = useState<EditableStatus>("ACTIVE");
  const [reason, setReason] = useState("");
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(rows.length / pageSize));
  const visibleRows = rows.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => setPage(1), [rows.length]);

  function openEdit(enrollment: AdminEnrollment, status: EditableStatus = enrollment.status === "SUSPENDED" ? "ACTIVE" : "SUSPENDED") {
    setSelected(enrollment);
    setNextStatus(status);
    setReason("");
    setMode("edit");
  }

  async function submitUpdate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || !reason.trim()) return;
    try {
      await onUpdate(selected, nextStatus, reason.trim());
      setMode(null);
      setSelected(null);
    } catch {
      // Keep the dialog open so the admin can review the failure and retry.
    }
  }

  async function submitDelete() {
    if (!selected) return;
    try {
      await onDelete(selected.student);
      setMode(null);
      setSelected(null);
    } catch {
      // Keep the confirmation open so the admin can review the failure and retry.
    }
  }

  const statusClass = (status: string) => status === "ACTIVE" || status === "COMPLETED"
    ? "bg-emerald-500/20 text-emerald-300"
    : status === "SUSPENDED" || status === "CANCELLED"
      ? "bg-rose-500/20 text-rose-300"
      : "bg-blue-400/20 text-blue-200";

  return <section className="overflow-hidden rounded-xl border border-blue-500/35 bg-[#061229]">
    <div className="overflow-x-auto"><table className="w-full min-w-[760px] border-collapse text-left">
      <thead className="bg-blue-500/[.06] text-[9px] font-semibold text-slate-400"><tr>{["#", "Student", "Class", "Batch", "Email", "Status", "Joined On", "Actions"].map((title) => <th key={title} className="px-3 py-2.5">{t(title)}</th>)}</tr></thead>
      <tbody className="divide-y divide-blue-400/10">{visibleRows.map((enrollment, index) => <tr key={enrollment.id} className="text-[10px] text-slate-200 transition hover:bg-blue-500/[.035]">
        <td className="px-3 py-2.5 text-slate-500">{((page - 1) * pageSize + index + 1).toLocaleString("en-BD")}</td>
        <td className="px-3 py-2.5"><div className="flex items-center gap-2"><span className="grid size-7 shrink-0 place-items-center rounded-full border border-blue-300/25 bg-gradient-to-br from-sky-500/30 to-violet-500/25 text-[9px] font-bold text-white">{enrollment.student.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><span className="max-w-28 truncate font-semibold text-white">{enrollment.student.fullName}</span></div></td>
        <td className="px-3 py-2.5"><span className="rounded-full bg-blue-600/25 px-2 py-1 text-[9px] font-semibold text-blue-200">{enrollment.batch.course.classLevel}</span></td>
        <td className="px-3 py-2.5 text-slate-300">{enrollment.batch.title}</td>
        <td className="max-w-40 truncate px-3 py-2.5 text-slate-400">{enrollment.student.email}</td>
        <td className="px-3 py-2.5"><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${!enrollment.student.isActive ? "bg-rose-500/20 text-rose-300" : statusClass(enrollment.status)}`}>{t(!enrollment.student.isActive ? "Deleted" : enrollment.status)}</span></td>
        <td className="whitespace-nowrap px-3 py-2.5 text-slate-400">{new Intl.DateTimeFormat("en-BD", { month: "short", day: "numeric", year: "numeric" }).format(new Date(enrollment.enrolledAt))}</td>
        <td className="px-3 py-2.5"><div className="flex items-center gap-1"><button type="button" title={t("View student")} aria-label={t("View student")} onClick={() => { setSelected(enrollment); setMode("details"); }} className="grid size-7 place-items-center rounded-md border border-blue-400/20 bg-blue-500/10 text-sky-300 hover:bg-blue-500/20"><Eye className="size-3.5" /></button><button type="button" title={t("Change enrollment status")} aria-label={t("Change enrollment status")} disabled={!enrollment.student.isActive} onClick={() => openEdit(enrollment)} className="grid size-7 place-items-center rounded-md border border-blue-400/20 bg-blue-500/10 text-blue-200 hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-40"><Pencil className="size-3.5" /></button><button type="button" title={t("Delete student account")} aria-label={t("Delete student account")} disabled={!enrollment.student.isActive} onClick={() => { setSelected(enrollment); setMode("delete"); onClearActionError(); }} className="grid size-7 place-items-center rounded-md border border-rose-400/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-40"><Trash2 className="size-3.5" /></button></div></td>
      </tr>)}</tbody>
    </table></div>
    {actionError && <p role="alert" className="border-t border-rose-500/20 px-3 py-2 text-xs text-rose-300">{actionError}</p>}
    <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-blue-400/10 px-3 py-2 text-[9px] text-slate-400"><span>{t("Showing")} {rows.length ? ((page - 1) * pageSize + 1).toLocaleString("en-BD") : 0} {t("to")} {Math.min(page * pageSize, rows.length).toLocaleString("en-BD")} {t("of")} {rows.length.toLocaleString("en-BD")} {t("students")}</span><div className="flex items-center gap-1"><button type="button" aria-label={t("Previous page")} disabled={page <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} className="grid size-7 place-items-center rounded-md border border-white/10 disabled:opacity-40"><ChevronLeft className="size-3.5" /></button><span className="px-2 text-slate-300">{page.toLocaleString("en-BD")} / {pageCount.toLocaleString("en-BD")}</span><button type="button" aria-label={t("Next page")} disabled={page >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} className="grid size-7 place-items-center rounded-md border border-white/10 disabled:opacity-40"><ChevronRight className="size-3.5" /></button></div></footer>
    {mode && selected && <div className="fixed inset-0 z-[70] grid place-items-center bg-black/70 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setMode(null); }}><section role="dialog" aria-modal="true" aria-labelledby="student-dialog-title" className="w-full max-w-md rounded-2xl border border-blue-400/30 bg-[#07152f] p-5 shadow-2xl shadow-black/50"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] uppercase tracking-widest text-sky-300">{mode === "details" ? t("Student details") : t("Enrollment access")}</p><h2 id="student-dialog-title" className="mt-1 text-lg font-bold text-white">{selected.student.fullName}</h2></div><button type="button" aria-label={t("Close")} onClick={() => setMode(null)} className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10"><X className="size-4" /></button></div>
      {mode === "details" ? <dl className="mt-4 space-y-3 text-xs"><div><dt className="text-slate-500">{t("Email")}</dt><dd className="mt-1 text-slate-200">{selected.student.email}</dd></div><div><dt className="text-slate-500">{t("Phone")}</dt><dd className="mt-1 text-slate-200">{selected.student.phone || t("Not provided")}</dd></div><div><dt className="text-slate-500">{t("Enrollment")}</dt><dd className="mt-1 text-slate-200">{selected.batch.course.title} · {selected.batch.title} · {t(selected.status)}</dd></div><div><dt className="text-slate-500">ID</dt><dd className="mt-1 break-all text-slate-300">{selected.student.id}</dd></div></dl> : mode === "edit" ? <form onSubmit={(event) => void submitUpdate(event)} className="mt-4 space-y-3"><label className="block text-xs text-slate-300">{t("Enrollment status")}<select value={nextStatus} onChange={(event) => setNextStatus(event.target.value as EditableStatus)} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white"><option value="ACTIVE">{t("Active")}</option><option value="SUSPENDED">{t("Suspended")}</option><option value="CANCELLED">{t("Cancelled")}</option></select></label><label className="block text-xs text-slate-300">{t("Reason (required)")}<textarea required minLength={1} value={reason} onChange={(event) => setReason(event.target.value)} rows={3} className="mt-1.5 w-full resize-y rounded-lg border border-blue-400/25 bg-[#030d20] px-3 py-2 text-sm text-white outline-none focus:border-sky-400" /></label>{actionError && <p role="alert" className="text-xs text-rose-300">{actionError}</p>}<button type="submit" disabled={isSaving || !reason.trim()} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50">{isSaving ? t("Saving...") : t("Save status")}</button></form> : <div className="mt-4 space-y-4"><p className="text-sm leading-6 text-slate-300">{t("This deactivates the student's account and signs out active sessions. Enrollment and payment history are retained.")}</p>{actionError && <p role="alert" className="text-xs text-rose-300">{actionError}</p>}<div className="flex justify-end gap-2"><button type="button" onClick={() => setMode(null)} className="rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-white/5">{t("Cancel")}</button><button type="button" disabled={isDeleting} onClick={() => void submitDelete()} className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-500 disabled:opacity-50">{isDeleting ? t("Deleting...") : t("Delete student")}</button></div></div>}</section></div>}
  </section>;
}
