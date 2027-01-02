"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Clock3, Code2, Eye, Film, ListVideo, Pencil, Play, Plus, Search, Trash2 } from "lucide-react";
import { getAdminBatches, getAdminCourses, type AdminBatch, type AdminCourse } from "@/api/admin.api";
import { createRecordedChapter, createRecordedLesson, deleteRecordedLesson, getRecordedChapters, updateRecordedLesson, type RecordedChapter, type RecordedLesson } from "@/api/recorded-courses.api";
import { useLanguage } from "@/providers/language.provider";

type VideoRow = { lesson: RecordedLesson; chapter: RecordedChapter; batch: AdminBatch };
const blankForm = { courseId: "", batchId: "", title: "", chapterTitle: "", embedCode: "", durationMinutes: "", isPublished: true };

function youtubeId(value: string) {
  const text = value.trim();
  const rawId = /^[\w-]{11}$/.test(text) ? text : null;
  const src = text.match(/<iframe\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/i)?.[1];
  const candidate = src ?? text;
  let id = rawId;
  if (!id) {
    try {
      const url = new URL(candidate);
      if (!["youtube.com", "www.youtube.com", "m.youtube.com", "youtube-nocookie.com", "www.youtube-nocookie.com", "youtu.be", "www.youtu.be"].includes(url.hostname.toLowerCase())) return null;
      id = url.hostname.toLowerCase().includes("youtu.be") ? url.pathname.split("/").filter(Boolean)[0] ?? null
        : url.pathname === "/watch" ? url.searchParams.get("v")
          : url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)/)?.[1] ?? null;
    } catch { return null; }
  }
  return id && /^[\w-]{11}$/.test(id) ? id : null;
}

async function loadRecordedClasses() {
  const [courses, batches] = await Promise.all([getAdminCourses(), getAdminBatches()]);
  const chapterGroups = await Promise.all(batches.map(async (batch) => ({ batch, chapters: await getRecordedChapters(batch.id) })));
  return { courses, batches, chapterGroups };
}

function StatCard({ label, value, icon: Icon, tone }: { label: string; value: string | number; icon: typeof Film; tone: string }) {
  return <div className="flex min-h-[76px] items-center gap-3 rounded-xl border border-blue-400/20 bg-[#061229] px-3 py-3 sm:px-4"><span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}><Icon className="size-5" /></span><div><p className="text-xl font-extrabold leading-none text-white">{value}</p><p className="mt-1 text-[10px] text-slate-400">{label}</p></div></div>;
}

export default function RecordedClassesManagement() {
  const { t } = useLanguage();
  const client = useQueryClient();
  const query = useQuery({ queryKey: ["admin", "recorded-classes"], queryFn: loadRecordedClasses });
  const [form, setForm] = useState(blankForm);
  const [editing, setEditing] = useState<VideoRow | null>(null);
  const [preview, setPreview] = useState<VideoRow | null>(null);
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState("ALL");
  const [batchFilter, setBatchFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [error, setError] = useState("");
  const data = query.data;
  const courses = data?.courses ?? [];
  const batches = data?.batches ?? [];
  const batchOptions = batches.filter((batch) => !form.courseId || batch.course.id === form.courseId);
  const rows = useMemo<VideoRow[]>(() => (data?.chapterGroups ?? []).flatMap(({ batch, chapters }) => chapters.flatMap((chapter) => chapter.lessons.map((lesson) => ({ lesson, chapter, batch })))), [data]);
  const filtered = useMemo(() => rows.filter(({ lesson, batch }) => {
    const term = search.trim().toLowerCase();
    return (!term || `${lesson.title} ${lesson.description ?? ""} ${batch.title} ${batch.course.title}`.toLowerCase().includes(term))
      && (courseFilter === "ALL" || batch.course.id === courseFilter)
      && (batchFilter === "ALL" || batch.id === batchFilter)
      && (statusFilter === "ALL" || (statusFilter === "PUBLISHED" ? lesson.isPublished : !lesson.isPublished));
  }), [batchFilter, courseFilter, rows, search, statusFilter]);
  const publishedCount = rows.filter(({ lesson }) => lesson.isPublished).length;
  const saveMutation = useMutation({
    mutationFn: async () => {
      const id = youtubeId(form.embedCode);
      if (!id) throw new Error(t("Enter a valid YouTube embed code or video URL."));
      const durationSeconds = form.durationMinutes ? Number(form.durationMinutes) * 60 : null;
      if (editing) return updateRecordedLesson(editing.lesson.id, { title: form.title.trim(), videoId: id, durationSeconds, isPublished: form.isPublished });
      let chapter = (data?.chapterGroups ?? []).flatMap((group) => group.chapters).find((item) => item.batchId === form.batchId && item.title.toLowerCase() === form.chapterTitle.trim().toLowerCase());
      if (!chapter) chapter = await createRecordedChapter(form.batchId, { title: form.chapterTitle.trim(), isPublished: true });
      return createRecordedLesson(chapter.id, { title: form.title.trim(), videoId: id, durationSeconds, isPublished: form.isPublished });
    },
    onSuccess: async () => { setError(""); setEditing(null); setForm(blankForm); await client.invalidateQueries({ queryKey: ["admin", "recorded-classes"] }); },
    onError: (cause) => setError(cause instanceof Error ? cause.message : t("Could not save recorded class.")),
  });
  const deleteMutation = useMutation({
    mutationFn: deleteRecordedLesson,
    onSuccess: () => client.invalidateQueries({ queryKey: ["admin", "recorded-classes"] }),
    onError: (cause) => setError(cause instanceof Error ? cause.message : t("Could not delete recorded class.")),
  });
  const previewId = youtubeId(form.embedCode);

  function startEdit(row: VideoRow) {
    setEditing(row);
    setForm({ courseId: row.batch.course.id, batchId: row.batch.id, title: row.lesson.title, chapterTitle: row.chapter.title, embedCode: row.lesson.videoId ?? "", durationMinutes: row.lesson.durationSeconds ? String(Math.ceil(row.lesson.durationSeconds / 60)) : "", isPublished: row.lesson.isPublished });
    setError("");
  }
  function submit(event: FormEvent<HTMLFormElement>) { event.preventDefault(); setError(""); saveMutation.mutate(); }
  function resetForm() { setEditing(null); setForm(blankForm); setError(""); }

  return <main className="mx-auto w-full max-w-[1440px] space-y-3 px-3 py-3 sm:space-y-4 sm:px-5 sm:py-5 xl:px-7">
    <header className="relative overflow-hidden rounded-2xl border border-blue-500/35 bg-[radial-gradient(ellipse_at_top_right,rgba(29,78,216,.38),transparent_55%),linear-gradient(120deg,#07152f,#020817)] px-4 py-4 sm:px-6 sm:py-5">
      <div className="relative flex items-center gap-3"><span className="grid size-12 shrink-0 place-items-center rounded-xl border border-blue-300/20 bg-blue-500/15 text-sky-300"><Play className="size-6 fill-current" /></span><div className="min-w-0"><p className="text-[9px] font-bold uppercase tracking-[.2em] text-sky-300">{t("Admin workspace")}</p><h1 className="text-xl font-extrabold text-white sm:text-2xl">{t("Recorded")} <span className="text-sky-400">{t("Classes")}</span></h1><p className="mt-0.5 text-[10px] text-slate-300 sm:text-xs">{t("Add, manage and organize YouTube class recordings by course and batch.")}</p></div><Film className="ml-auto hidden size-10 text-blue-300 sm:block" /></div>
    </header>

    {query.isError ? <p role="alert" className="rounded-xl border border-rose-400/25 bg-rose-500/10 p-4 text-sm text-rose-200">{t("Could not load recorded classes. Please refresh and try again.")}</p> : <>
      <section className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatCard label={t("Total Videos")} value={query.isPending ? "—" : rows.length} icon={Film} tone="bg-blue-500/15 text-blue-300" />
        <StatCard label={t("Published Videos")} value={query.isPending ? "—" : publishedCount} icon={Check} tone="bg-emerald-500/15 text-emerald-300" />
        <StatCard label={t("Draft Videos")} value={query.isPending ? "—" : rows.length - publishedCount} icon={Clock3} tone="bg-amber-500/15 text-amber-300" />
        <StatCard label={t("YouTube Embed Supported")} value="YouTube" icon={Play} tone="bg-rose-500/15 text-rose-300" />
      </section>

      <section className="rounded-xl border border-blue-500/30 bg-[#061229] p-3 sm:p-4">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-white"><Plus className="size-4 text-sky-300" />{editing ? t("Edit Recorded Class") : t("Add Recorded Class")}</h2>
        <form onSubmit={submit} className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
          <label className="text-[10px] font-semibold text-slate-300">{t("Course")} *<select required value={form.courseId} disabled={!!editing || query.isPending} onChange={(event) => setForm({ ...form, courseId: event.target.value, batchId: "" })} className="mt-1 block h-9 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-2 text-xs text-white"><option value="">{t("Select course")}</option>{courses.map((course: AdminCourse) => <option key={course.id} value={course.id}>{course.title} · {course.classLevel}</option>)}</select></label>
          <label className="text-[10px] font-semibold text-slate-300">{t("Batch")} *<select required value={form.batchId} disabled={!!editing || query.isPending || !form.courseId} onChange={(event) => setForm({ ...form, batchId: event.target.value })} className="mt-1 block h-9 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-2 text-xs text-white"><option value="">{t("Select batch")}</option>{batchOptions.map((batch: AdminBatch) => <option key={batch.id} value={batch.id}>{batch.title}</option>)}</select></label>
          <label className="text-[10px] font-semibold text-slate-300">{t("Video Title")} *<input required maxLength={255} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder={t("Enter video title")} className="mt-1 block h-9 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-2.5 text-xs text-white placeholder:text-slate-500" /></label>
          <label className="text-[10px] font-semibold text-slate-300">{t("Chapter / Topic")} *<input required maxLength={255} value={form.chapterTitle} onChange={(event) => setForm({ ...form, chapterTitle: event.target.value })} placeholder={t("Enter chapter or topic")} className="mt-1 block h-9 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-2.5 text-xs text-white placeholder:text-slate-500" /></label>
          <label className="text-[10px] font-semibold text-slate-300">{t("Duration (minutes)")}<input type="number" min="1" step="1" value={form.durationMinutes} onChange={(event) => setForm({ ...form, durationMinutes: event.target.value })} placeholder={t("Optional")} className="mt-1 block h-9 w-full rounded-lg border border-blue-400/25 bg-[#030d20] px-2.5 text-xs text-white placeholder:text-slate-500" /></label>
          <label className="text-[10px] font-semibold text-slate-300 sm:col-span-2 xl:col-span-3">{t("YouTube Embed Code / URL")} *<textarea required rows={2} value={form.embedCode} onChange={(event) => setForm({ ...form, embedCode: event.target.value })} placeholder='<iframe src="https://www.youtube.com/embed/VIDEO_ID" ...></iframe>' className="mt-1 block w-full resize-y rounded-lg border border-blue-400/25 bg-[#030d20] px-2.5 py-2 font-mono text-[10px] text-white placeholder:text-slate-500" /></label>
          <label className="flex items-center gap-2 self-end rounded-lg border border-blue-400/15 bg-blue-500/[.04] px-3 py-2 text-xs text-slate-200"><input type="checkbox" checked={form.isPublished} onChange={(event) => setForm({ ...form, isPublished: event.target.checked })} className="accent-sky-500" />{form.isPublished ? t("Publish now") : t("Save as draft")}</label>
          {previewId && <div className="overflow-hidden rounded-lg border border-blue-400/20 bg-black sm:col-span-2 xl:col-span-4"><div className="border-b border-white/10 px-3 py-1.5 text-[10px] font-semibold text-sky-200">{t("Video Preview")}</div><div className="mx-auto aspect-video max-h-[320px] max-w-xl"><iframe title={t("YouTube video preview")} src={`https://www.youtube-nocookie.com/embed/${previewId}`} className="size-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div></div>}
          {error && <p role="alert" className="text-xs text-rose-300 sm:col-span-2 xl:col-span-4">{error}</p>}
          <div className="flex justify-end gap-2 sm:col-span-2 xl:col-span-4"><button type="button" onClick={resetForm} className="h-9 rounded-lg border border-blue-400/25 px-3 text-xs font-semibold text-slate-300 hover:bg-white/5">{t("Clear")}</button><button type="submit" disabled={saveMutation.isPending || query.isPending} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-50"><Plus className="size-3.5" />{saveMutation.isPending ? t("Saving...") : editing ? t("Save Changes") : t("Add Class")}</button></div>
        </form>
      </section>

      <section className="space-y-2">
        <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-[minmax(220px,1fr)_repeat(3,minmax(130px,180px))]"><label className="flex h-9 items-center gap-2 rounded-lg border border-blue-400/25 bg-[#061229] px-3 text-slate-400"><Search className="size-3.5 shrink-0" /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t("Search by title...")} className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-500" /></label><select value={courseFilter} onChange={(event) => { setCourseFilter(event.target.value); setBatchFilter("ALL"); }} className="h-9 rounded-lg border border-blue-400/25 bg-[#061229] px-2 text-xs text-white"><option value="ALL">{t("All Courses")}</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select><select value={batchFilter} onChange={(event) => setBatchFilter(event.target.value)} className="h-9 rounded-lg border border-blue-400/25 bg-[#061229] px-2 text-xs text-white"><option value="ALL">{t("All Batches")}</option>{batches.filter((batch) => courseFilter === "ALL" || batch.course.id === courseFilter).map((batch) => <option key={batch.id} value={batch.id}>{batch.title}</option>)}</select><select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-9 rounded-lg border border-blue-400/25 bg-[#061229] px-2 text-xs text-white"><option value="ALL">{t("All Status")}</option><option value="PUBLISHED">{t("Published")}</option><option value="DRAFT">{t("Draft")}</option></select></div>
        <div className="overflow-hidden rounded-xl border border-blue-500/30 bg-[#061229]"><div className="overflow-x-auto"><table className="w-full min-w-[850px] border-collapse text-left"><thead className="bg-blue-500/[.08] text-[9px] font-semibold text-slate-400"><tr>{["#", "Thumbnail", "Title", "Course", "Batch", "Duration", "Status", "Uploaded On", "Actions"].map((label) => <th key={label} className="px-3 py-2.5">{t(label)}</th>)}</tr></thead><tbody className="divide-y divide-blue-400/10">{query.isPending ? Array.from({ length: 5 }, (_, index) => <tr key={index} className="animate-pulse">{Array.from({ length: 9 }, (_, cell) => <td key={cell} className="px-3 py-3"><div className="h-4 w-16 rounded bg-blue-200/10" /></td>)}</tr>) : filtered.map((row, index) => <tr key={row.lesson.id} className="text-[10px] text-slate-200 hover:bg-blue-500/[.035]"><td className="px-3 py-2.5 text-slate-500">{index + 1}</td><td className="px-3 py-2.5"><div className="relative h-9 w-16 overflow-hidden rounded-md border border-blue-300/20 bg-blue-950"><img src={row.lesson.videoId ? `https://i.ytimg.com/vi/${encodeURIComponent(row.lesson.videoId)}/mqdefault.jpg` : ""} alt="" className="size-full object-cover" /><Play className="absolute left-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 fill-white text-white drop-shadow" /></div></td><td className="max-w-48 truncate px-3 py-2.5 font-semibold text-white">{row.lesson.title}<p className="mt-0.5 truncate text-[9px] font-normal text-slate-500">{row.chapter.title}</p></td><td className="px-3 py-2.5">{row.batch.course.title}</td><td className="px-3 py-2.5">{row.batch.title}</td><td className="whitespace-nowrap px-3 py-2.5"><span className="inline-flex items-center gap-1 text-slate-400"><Clock3 className="size-3" />{row.lesson.durationSeconds ? `${Math.floor(row.lesson.durationSeconds / 60)}:${String(row.lesson.durationSeconds % 60).padStart(2, "0")}` : "—"}</span></td><td className="px-3 py-2.5"><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${row.lesson.isPublished ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`}>{row.lesson.isPublished ? t("Published") : t("Draft")}</span></td><td className="whitespace-nowrap px-3 py-2.5 text-slate-400">{row.lesson.createdAt ? new Intl.DateTimeFormat("en-BD", { month: "short", day: "numeric", year: "numeric" }).format(new Date(row.lesson.createdAt)) : "—"}</td><td className="px-3 py-2.5"><div className="flex gap-1"><button type="button" title={t("View video")} onClick={() => setPreview(row)} className="grid size-7 place-items-center rounded-md bg-blue-600/25 text-sky-300 hover:bg-blue-600/40"><Eye className="size-3.5" /></button><button type="button" title={t("Edit video")} onClick={() => startEdit(row)} className="grid size-7 place-items-center rounded-md bg-blue-600/25 text-blue-200 hover:bg-blue-600/40"><Pencil className="size-3.5" /></button><button type="button" title={t("Delete video")} disabled={deleteMutation.isPending} onClick={() => { if (window.confirm(t("Delete this recorded class?"))) deleteMutation.mutate(row.lesson.id); }} className="grid size-7 place-items-center rounded-md bg-rose-500/15 text-rose-300 hover:bg-rose-500/25"><Trash2 className="size-3.5" /></button><span title="YouTube embed" className="grid size-7 place-items-center rounded-md bg-violet-500/15 text-violet-300"><Code2 className="size-3.5" /></span></div></td></tr>)}{!query.isPending && filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-10 text-center text-xs text-slate-400"><ListVideo className="mx-auto mb-2 size-6 text-slate-500" />{t("No recorded classes found.")}</td></tr>}</tbody></table></div><footer className="border-t border-blue-400/10 px-3 py-2 text-[9px] text-slate-400">{t("Showing")} {filtered.length.toLocaleString("en-BD")} {t("of")} {rows.length.toLocaleString("en-BD")} {t("recorded classes")}</footer></div>
      </section>
    </>}
    {preview && <div className="fixed inset-0 z-[80] grid place-items-center bg-black/75 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setPreview(null); }}><section role="dialog" aria-modal="true" className="w-full max-w-3xl overflow-hidden rounded-2xl border border-blue-400/30 bg-[#07152f] shadow-2xl"><div className="flex items-center justify-between px-4 py-3"><div><p className="text-[9px] uppercase tracking-widest text-sky-300">{preview.batch.title} · {preview.chapter.title}</p><h2 className="mt-1 text-sm font-bold text-white">{preview.lesson.title}</h2></div><button onClick={() => setPreview(null)} className="rounded-lg px-3 py-1.5 text-xs text-slate-300 hover:bg-white/10">{t("Close")}</button></div><div className="aspect-video bg-black"><iframe title={preview.lesson.title} src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(preview.lesson.videoId ?? "")}`} className="size-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen /></div></section></div>}
  </main>;
}
