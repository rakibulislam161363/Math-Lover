"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookOpen, Check, Clock3, Eye, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { createAdminCourse, deleteAdminCourse, getAdminBatches, getAdminCourses, getAdminEnrollments, updateAdminCourse, type AdminCourse, type AdminCourseInput } from "@/api/admin.api";
import { useLanguage } from "@/providers/language.provider";

const CLASS_LEVELS = ["CLASS_6", "CLASS_7", "CLASS_8", "CLASS_9", "CLASS_10"] as const;
const emptyForm: AdminCourseInput = { title: "", slug: "", classLevel: "CLASS_6", description: "", thumbnailUrl: "", isPublished: false };

function toSlug(value: string) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function loadCourses() {
  const [courses, batches, enrollments] = await Promise.all([getAdminCourses(), getAdminBatches(), getAdminEnrollments()]);
  return { courses, batches, enrollments };
}

export default function CourseManagement() {
  const { t } = useLanguage();
  const queryClient = useQueryClient();
  const { data, isPending, isError } = useQuery({ queryKey: ["admin", "courses"], queryFn: loadCourses });
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("ALL");
  const [classLevel, setClassLevel] = useState("ALL");
  const [editing, setEditing] = useState<AdminCourse | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewOnly, setViewOnly] = useState(false);
  const [form, setForm] = useState<AdminCourseInput>(emptyForm);
  const [dialogError, setDialogError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<AdminCourse | null>(null);

  const refresh = () => Promise.all([
    queryClient.invalidateQueries({ queryKey: ["admin", "courses"] }),
    queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] }),
  ]);
  const saveMutation = useMutation({
    mutationFn: (input: AdminCourseInput) => editing ? updateAdminCourse({ ...input, id: editing.id }) : createAdminCourse(input),
    onSuccess: async () => { await refresh(); setEditing(null); setDialogOpen(false); setForm(emptyForm); setDialogError(""); },
    onError: (error) => setDialogError(error instanceof Error ? error.message : t("Could not save course.")),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteAdminCourse,
    onSuccess: async () => { await refresh(); setDeleteTarget(null); setDialogError(""); },
    onError: (error) => setDialogError(error instanceof Error ? error.message : t("Could not delete course.")),
  });

  const courses = data?.courses ?? [];
  const visible = useMemo(() => {
    const normalized = search.trim().toLowerCase();
    return courses.filter((course) => (!normalized || course.title.toLowerCase().includes(normalized))
      && (status === "ALL" || (status === "PUBLISHED" ? course.isPublished : !course.isPublished))
      && (classLevel === "ALL" || course.classLevel === classLevel));
  }, [classLevel, courses, search, status]);

  function openCreate() {
    setEditing(null); setForm(emptyForm); setDialogError(""); setViewOnly(false); setDialogOpen(true);
  }

  function openEdit(course: AdminCourse) {
    setEditing(course);
    setForm({ title: course.title, slug: course.slug, classLevel: course.classLevel as AdminCourseInput["classLevel"], description: course.description ?? "", thumbnailUrl: course.thumbnailUrl ?? "", isPublished: course.isPublished });
    setDialogError(""); setViewOnly(false); setDialogOpen(true);
  }

  function openView(course: AdminCourse) {
    setEditing(course);
    setForm({ title: course.title, slug: course.slug, classLevel: course.classLevel, description: course.description ?? "", thumbnailUrl: course.thumbnailUrl ?? "", isPublished: course.isPublished });
    setDialogError(""); setViewOnly(true); setDialogOpen(true);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setDialogError("");
    saveMutation.mutate({ ...form, title: form.title.trim(), slug: form.slug.trim(), description: form.description?.trim() || null, thumbnailUrl: form.thumbnailUrl?.trim() || null });
  }

  const published = courses.filter((course) => course.isPublished).length;
  const className = (value: string) => value.replace("CLASS_", "Class ");
  const countForCourse = (courseId: string) => {
    const batchIds = new Set((data?.batches ?? []).filter((batch) => batch.course.id === courseId).map((batch) => batch.id));
    return (data?.enrollments ?? []).filter((enrollment) => batchIds.has(enrollment.batch.id)).length;
  };
  const batchCount = (courseId: string) => (data?.batches ?? []).filter((batch) => batch.course.id === courseId).length;

  return <main className="mx-auto w-full max-w-[1440px] space-y-4 px-3 py-4 sm:px-6">
    <section className="relative overflow-hidden rounded-2xl border border-blue-500/40 bg-[radial-gradient(ellipse_at_70%_30%,rgba(29,78,216,.33),transparent_45%),linear-gradient(110deg,#07142e,#06112a_60%,#081b46)] px-5 py-5 sm:px-7">
      <div className="pointer-events-none absolute -right-10 -top-20 size-64 rounded-full bg-blue-500/10 blur-3xl" />
      <div className="relative flex items-center gap-4"><span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-sky-300/20 bg-sky-400/10 text-sky-300 sm:size-[68px]"><BookOpen className="size-8" /></span><div><p className="text-[10px] font-bold uppercase tracking-[.2em] text-blue-300">{t("Admin workspace")}</p><h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">{t("Course")} <span className="text-sky-400">{t("Management")}</span></h1><p className="mt-1 text-xs text-slate-300">{t("Add, edit and manage your courses easily.")}</p></div></div>
    </section>

    <section aria-label={t("Course summary")} className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
      {[
        { label: "Total Courses", value: courses.length, icon: BookOpen, color: "text-sky-300", bg: "bg-blue-500/15" },
        { label: "Published", value: published, icon: Check, color: "text-emerald-300", bg: "bg-emerald-500/15" },
        { label: "Draft", value: courses.length - published, icon: Clock3, color: "text-amber-300", bg: "bg-amber-500/15" },
        { label: "Total Enrollments", value: (data?.enrollments ?? []).length, icon: Eye, color: "text-violet-300", bg: "bg-violet-500/15" },
      ].map(({ label, value, icon: Icon, color, bg }) => <div key={label} className="flex min-h-[68px] items-center gap-3 rounded-xl border border-blue-500/30 bg-[#061229] px-3 py-2.5"><span className={`grid size-9 shrink-0 place-items-center rounded-xl ${bg} ${color}`}><Icon className="size-5" /></span><div><p className="text-lg font-extrabold leading-5 text-white">{isPending ? <span aria-hidden="true" className="inline-block h-5 w-9 animate-pulse rounded bg-white/10 align-middle" /> : value.toLocaleString("en-BD")}</p><p className="mt-1 text-[10px] text-slate-400">{t(label)}</p></div></div>)}
    </section>

    <section className="flex flex-col gap-2 sm:flex-row sm:items-center">
      <label className="relative min-w-0 flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("Search courses by title...")} className="h-10 w-full rounded-full border border-blue-500/35 bg-[#061229] pl-9 pr-4 text-xs text-white outline-none placeholder:text-slate-500 focus:border-sky-400" /></label>
      <select aria-label={t("Filter by status")} value={status} onChange={(event) => setStatus(event.target.value)} className="h-10 rounded-full border border-blue-500/35 bg-[#061229] px-4 text-xs text-slate-200 outline-none"><option value="ALL">{t("All Status")}</option><option value="PUBLISHED">{t("Published")}</option><option value="DRAFT">{t("Draft")}</option></select>
      <select aria-label={t("Filter by class")} value={classLevel} onChange={(event) => setClassLevel(event.target.value)} className="h-10 rounded-full border border-blue-500/35 bg-[#061229] px-4 text-xs text-slate-200 outline-none"><option value="ALL">{t("All Classes")}</option>{CLASS_LEVELS.map((level) => <option key={level} value={level}>{className(level)}</option>)}</select>
      <button type="button" onClick={openCreate} className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-blue-600 px-5 text-xs font-bold text-white shadow-lg shadow-blue-900/30 hover:bg-blue-500"><Plus className="size-4" />{t("Add Course")}</button>
    </section>

    <section className="overflow-hidden rounded-xl border border-blue-500/35 bg-[#061229]">
      <div className="overflow-x-auto"><table className="w-full min-w-[820px] border-collapse text-left"><thead className="bg-blue-500/[.06] text-[10px] font-semibold text-slate-400"><tr>{["#", "Course Image", "Course Title", "Class", "Batches", "Status", "Enrollments", "Created At", "Actions"].map((label) => <th key={label} className="px-3 py-3">{t(label)}</th>)}</tr></thead>
        <tbody aria-busy={isPending} className="divide-y divide-blue-400/10">{isPending ? Array.from({ length: 3 }, (_, row) => <tr key={`course-skeleton-${row}`} aria-hidden="true" className="animate-pulse text-[10px]">
          <td className="px-3 py-2.5"><span className="block h-3 w-4 rounded bg-slate-400/10" /></td>
          <td className="px-3 py-2.5"><span className="grid size-9 place-items-center rounded-lg border border-blue-400/15 bg-blue-500/10"><span className="size-4 rounded bg-sky-300/15" /></span></td>
          <td className="max-w-56 px-3 py-2.5"><span className="block h-3 w-32 max-w-full rounded bg-white/10" /><span className="mt-2 block h-2 w-40 max-w-full rounded bg-slate-400/10" /></td>
          <td className="px-3 py-2.5"><span className="block h-5 w-14 rounded-full bg-blue-500/20" /></td>
          <td className="px-3 py-2.5"><span className="block h-3 w-4 rounded bg-slate-300/10" /></td>
          <td className="px-3 py-2.5"><span className="block h-5 w-14 rounded-full bg-emerald-400/10" /></td>
          <td className="px-3 py-2.5"><span className="block h-3 w-5 rounded bg-slate-300/10" /></td>
          <td className="px-3 py-2.5"><span className="block h-3 w-20 rounded bg-slate-300/10" /></td>
          <td className="px-3 py-2.5"><span className="flex gap-1"><span className="size-7 rounded-md bg-blue-500/15" /><span className="size-7 rounded-md bg-blue-500/15" /><span className="size-7 rounded-md bg-rose-500/10" /></span></td>
        </tr>) : isError ? <tr><td colSpan={9}><p role="alert" className="p-6 text-sm text-rose-300">{t("Could not load course data. Please refresh and try again.")}</p></td></tr> : visible.length ? visible.map((course, index) => <tr key={course.id} className="text-[10px] text-slate-200 transition hover:bg-blue-500/[.035]">
          <td className="px-3 py-2.5 text-slate-500">{(index + 1).toLocaleString("en-BD")}</td>
          <td className="px-3 py-2.5"><div role={course.thumbnailUrl ? "img" : undefined} aria-label={course.thumbnailUrl ? course.title : undefined} className="grid size-9 place-items-center overflow-hidden rounded-lg border border-blue-400/20 bg-gradient-to-br from-sky-500/20 to-violet-500/20 text-sky-300" style={course.thumbnailUrl ? { backgroundImage: `url("${course.thumbnailUrl}")`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}>{!course.thumbnailUrl && <BookOpen className="size-4" />}</div></td>
          <td className="max-w-56 px-3 py-2.5"><p className="truncate font-semibold text-white">{course.title}</p><p className="mt-1 truncate text-[9px] text-slate-500">{course.slug}</p></td>
          <td className="px-3 py-2.5"><span className="rounded-full bg-blue-600/25 px-2 py-1 text-[9px] font-semibold text-blue-200">{className(course.classLevel)}</span></td>
          <td className="px-3 py-2.5 text-slate-300">{batchCount(course.id).toLocaleString("en-BD")}</td>
          <td className="px-3 py-2.5"><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${course.isPublished ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>{t(course.isPublished ? "Published" : "Draft")}</span></td>
          <td className="px-3 py-2.5 text-slate-300">{countForCourse(course.id).toLocaleString("en-BD")}</td>
          <td className="whitespace-nowrap px-3 py-2.5 text-slate-400">{new Intl.DateTimeFormat("en-BD", { month: "short", day: "2-digit", year: "numeric" }).format(new Date(course.createdAt))}</td>
          <td className="px-3 py-2.5"><div className="flex items-center gap-1"><button type="button" title={t("View course")} aria-label={t("View course")} onClick={() => openView(course)} className="grid size-7 place-items-center rounded-md border border-blue-400/20 bg-blue-500/10 text-sky-300 hover:bg-blue-500/20"><Eye className="size-3.5" /></button><button type="button" title={t("Edit course")} aria-label={t("Edit course")} onClick={() => openEdit(course)} className="grid size-7 place-items-center rounded-md border border-blue-400/20 bg-blue-500/10 text-blue-200 hover:bg-blue-500/20"><Pencil className="size-3.5" /></button><button type="button" title={t(batchCount(course.id) ? "Cannot delete a course with batches" : "Delete course")} aria-label={t(batchCount(course.id) ? "Cannot delete a course with batches" : "Delete course")} disabled={batchCount(course.id) > 0} onClick={() => { setDeleteTarget(course); setDialogError(""); }} className="grid size-7 place-items-center rounded-md border border-rose-400/20 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20 disabled:cursor-not-allowed disabled:opacity-35"><Trash2 className="size-3.5" /></button></div></td>
        </tr>) : <tr><td colSpan={9} className="p-8 text-center text-sm text-slate-400">{t(courses.length ? "No courses match these filters." : "No courses available yet.")}</td></tr>}</tbody>
      </table></div>
      <footer className="border-t border-blue-400/10 px-3 py-2 text-[10px] text-slate-400">{t("Showing")} {visible.length ? 1 : 0} {t("to")} {visible.length} {t("of")} {visible.length} {t("courses")}</footer>
    </section>

    {dialogOpen && <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget && !saveMutation.isPending) { setDialogOpen(false); setEditing(null); setForm(emptyForm); } }}><section role="dialog" aria-modal="true" aria-labelledby="course-dialog-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-blue-400/30 bg-[#07152f] p-5 shadow-2xl"><div className="flex items-start justify-between"><div><p className="text-[10px] uppercase tracking-widest text-sky-300">{t("Course Management")}</p><h2 id="course-dialog-title" className="mt-1 text-lg font-bold text-white">{t(viewOnly ? "Course Details" : editing ? "Edit Course" : "Add Course")}</h2></div><button type="button" aria-label={t("Close")} onClick={() => { setDialogOpen(false); setEditing(null); setForm(emptyForm); }} className="grid size-8 place-items-center rounded-lg text-slate-400 hover:bg-white/10"><X className="size-4" /></button></div>
      <form onSubmit={submit} className="mt-4 space-y-3"><label className="block text-xs text-slate-300">{t("Course Title")}<input required maxLength={255} disabled={viewOnly} value={form.title} onChange={(event) => { const title = event.target.value; setForm((current) => ({ ...current, title, slug: editing ? current.slug : toSlug(title) })); }} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white outline-none focus:border-sky-400 disabled:opacity-70" /></label>
        <label className="block text-xs text-slate-300">{t("Slug")}<input required maxLength={255} disabled={viewOnly} value={form.slug} onChange={(event) => setForm((current) => ({ ...current, slug: toSlug(event.target.value) }))} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white outline-none focus:border-sky-400 disabled:opacity-70" /></label>
        <label className="block text-xs text-slate-300">{t("Class")}<select disabled={viewOnly} value={form.classLevel} onChange={(event) => setForm((current) => ({ ...current, classLevel: event.target.value as AdminCourseInput["classLevel"] }))} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white outline-none disabled:opacity-70">{CLASS_LEVELS.map((level) => <option key={level} value={level}>{className(level)}</option>)}</select></label>
        <label className="block text-xs text-slate-300">{t("Thumbnail URL")}<input type="url" disabled={viewOnly} value={form.thumbnailUrl ?? ""} onChange={(event) => setForm((current) => ({ ...current, thumbnailUrl: event.target.value }))} className="mt-1.5 h-10 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 text-sm text-white outline-none focus:border-sky-400 disabled:opacity-70" /></label>
        <label className="block text-xs text-slate-300">{t("Description")}<textarea rows={3} disabled={viewOnly} value={form.description ?? ""} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} className="mt-1.5 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-3 py-2 text-sm text-white outline-none focus:border-sky-400 disabled:opacity-70" /></label>
        <label className="flex items-center gap-2 text-xs text-slate-300"><input type="checkbox" disabled={viewOnly} checked={form.isPublished} onChange={(event) => setForm((current) => ({ ...current, isPublished: event.target.checked }))} className="size-4 accent-blue-500" />{t("Published")}</label>
        {dialogError && <p role="alert" className="text-xs text-rose-300">{dialogError}</p>}{!viewOnly && <button type="submit" disabled={saveMutation.isPending} className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50">{saveMutation.isPending ? t("Saving...") : t(editing ? "Save Changes" : "Create Course")}</button>}
      </form></section></div>}

    {deleteTarget && <div className="fixed inset-0 z-[80] grid place-items-center bg-black/70 p-4"><section role="alertdialog" aria-modal="true" aria-labelledby="delete-course-title" className="w-full max-w-md rounded-2xl border border-rose-400/30 bg-[#07152f] p-5"><h2 id="delete-course-title" className="text-lg font-bold text-white">{t("Delete course?")}</h2><p className="mt-2 text-sm leading-6 text-slate-300">{t("This permanently deletes")} <strong>{deleteTarget.title}</strong>. {t("This course has no batches, so its record can be safely removed.")}</p>{dialogError && <p role="alert" className="mt-3 text-xs text-rose-300">{dialogError}</p>}<div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setDeleteTarget(null)} className="rounded-lg border border-white/10 px-4 py-2 text-xs font-semibold text-slate-300">{t("Cancel")}</button><button type="button" disabled={deleteMutation.isPending} onClick={() => deleteMutation.mutate(deleteTarget.id)} className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50">{deleteMutation.isPending ? t("Deleting...") : t("Delete Course")}</button></div></section></div>}
  </main>;
}
