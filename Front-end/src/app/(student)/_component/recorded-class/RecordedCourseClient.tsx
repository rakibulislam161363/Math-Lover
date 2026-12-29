"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Menu,
  Play,
  X,
} from "lucide-react";
import {
  getRecordedChapters,
  type RecordedLesson,
} from "@/api/recorded-courses.api";
import { useLanguage } from "@/providers/language.provider";

function formatDuration(seconds: number | null, t: (text: string) => string) {
  if (!seconds) return t("Duration unavailable");
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours) return `${hours} ${t("Hours")} ${minutes} ${t("Minutes")}`;
  return `${minutes} ${t("Minutes")}`;
}

function getYouTubeId(lesson: RecordedLesson) {
  if (lesson.videoId) return lesson.videoId;
  if (!lesson.videoUrl) return null;
  try {
    const url = new URL(lesson.videoUrl);
    if (url.hostname.includes("youtu.be")) return url.pathname.slice(1);
    return url.searchParams.get("v");
  } catch {
    return null;
  }
}

export default function RecordedCourseClient({ batchId }: { batchId: string }) {
  const { t } = useLanguage();
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [openChapters, setOpenChapters] = useState<string[]>([]);
  const [curriculumOpen, setCurriculumOpen] = useState(false);

  const chaptersQuery = useQuery({
    queryKey: ["recorded-chapters", batchId],
    queryFn: () => getRecordedChapters(batchId),
  });

  const chapters = useMemo(() => chaptersQuery.data ?? [], [chaptersQuery.data]);
  const effectiveOpenChapters =
    openChapters.length > 0
      ? openChapters
      : chapters.length > 0
        ? [chapters[0].id]
        : [];
  const lessons = useMemo(
    () => chapters.flatMap((chapter) => chapter.lessons),
    [chapters],
  );
  const selectedLesson =
    lessons.find((lesson) => lesson.id === selectedLessonId) ?? lessons[0];
  const selectedLessonIndex = selectedLesson
    ? lessons.findIndex((lesson) => lesson.id === selectedLesson.id)
    : -1;

  const youtubeId = selectedLesson ? getYouTubeId(selectedLesson) : null;

  function selectLesson(lesson: RecordedLesson, chapterId: string) {
    setSelectedLessonId(lesson.id);
    setOpenChapters((current) =>
      current.includes(chapterId) ? current : [...current, chapterId],
    );
    setCurriculumOpen(false);
  }

  return (
    <main className="min-h-[calc(100vh-64px)] bg-[#050D20]">
      <div className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#07101f]/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1600px] items-center justify-between px-3 sm:px-5">
          <Link
            href="/dashboard/recorded"
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-300 hover:text-cyan-200"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            <span className="hidden sm:inline">{t("Back to Recorded Classes")}</span>
          </Link>
          <button
            type="button"
            onClick={() => setCurriculumOpen(true)}
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-cyan-400/20 bg-cyan-400/[0.08] px-3 text-xs font-bold text-cyan-100 lg:hidden"
          >
            <Menu aria-hidden="true" className="size-4" />
            {t("Lessons")}
          </button>
        </div>
      </div>

      <div className="mx-auto grid max-w-[1600px] lg:h-[calc(100vh-120px)] lg:grid-cols-[360px_minmax(0,1fr)] xl:grid-cols-[400px_minmax(0,1fr)]">
        <aside
          className={`fixed inset-y-0 left-0 z-50 w-[min(88vw,360px)] border-r border-white/[0.08] bg-[#07101f] transition-transform lg:static lg:z-auto lg:block lg:w-auto lg:translate-x-0 ${
            curriculumOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-14 items-center justify-between border-b border-white/[0.08] px-4 lg:hidden">
            <span className="text-sm font-bold text-white">{t("Course Curriculum")}</span>
            <button type="button" onClick={() => setCurriculumOpen(false)} className="rounded-lg p-2 text-slate-400">
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          <div className="h-[calc(100%-56px)] overflow-y-auto pb-8 lg:h-full">
            {chaptersQuery.isPending ? (
              <div className="space-y-3 p-4">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="h-20 animate-pulse rounded-xl bg-white/[0.05]" />
                ))}
              </div>
            ) : chapters.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-slate-400">
                {t("No recorded lessons available.")}
              </div>
            ) : (
              chapters.map((chapter, chapterIndex) => {
                const isOpen = effectiveOpenChapters.includes(chapter.id);
                return (
                  <section key={chapter.id} className="border-b border-white/[0.07]">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenChapters((current) =>
                          current.includes(chapter.id)
                            ? current.filter((id) => id !== chapter.id)
                            : [...current, chapter.id],
                        )
                      }
                      className="flex w-full items-center gap-3 px-4 py-4 text-left"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-xs font-bold text-blue-300">
                        {chapterIndex + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-bold text-slate-100">{chapter.title}</span>
                        <span className="mt-1 block text-[11px] text-slate-500">
                          {chapter.lessons.length} {t("lessons")}
                        </span>
                      </span>
                      <ChevronDown
                        aria-hidden="true"
                        className={`size-4 text-slate-500 transition ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {isOpen && (
                      <div className="pb-2">
                        {chapter.lessons.map((lesson, lessonIndex) => {
                          const isSelected = selectedLesson?.id === lesson.id;
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => selectLesson(lesson, chapter.id)}
                              className={`mx-2 flex w-[calc(100%-16px)] items-start gap-3 rounded-lg px-3 py-3 text-left transition ${
                                isSelected
                                  ? "bg-cyan-400/[0.10] text-cyan-100"
                                  : "text-slate-300 hover:bg-white/[0.04]"
                              }`}
                            >
                              <span className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border ${
                                isSelected ? "border-cyan-300 bg-cyan-400/15" : "border-slate-600"
                              }`}>
                                {isSelected ? (
                                  <Play aria-hidden="true" className="size-3 fill-current" />
                                ) : (
                                  <span className="text-[9px]">{lessonIndex + 1}</span>
                                )}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-xs font-semibold leading-5">{lesson.title}</span>
                                <span className="mt-1 flex items-center gap-1 text-[10px] text-slate-500">
                                  <Clock3 aria-hidden="true" className="size-3" />
                                  {formatDuration(lesson.durationSeconds, t)}
                                </span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })
            )}
          </div>
        </aside>

        {curriculumOpen && (
          <button
            type="button"
            aria-label={t("Close lessons")}
            onClick={() => setCurriculumOpen(false)}
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          />
        )}

        <section className="min-w-0 overflow-y-auto">
          {chaptersQuery.isError ? (
            <div className="m-4 rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] px-5 py-10 text-center text-sm text-rose-300">
              {t("Could not load recorded lessons.")}
            </div>
          ) : selectedLesson ? (
            <>
              <div className="border-b border-white/[0.07] px-3 py-4 sm:px-6 lg:px-8 lg:py-6">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-cyan-400">
                  {t("Recorded Class")} {selectedLessonIndex >= 0 ? `· ${selectedLessonIndex + 1}/${lessons.length}` : ""}
                </p>
                <h1 className="mt-2 text-xl font-bold leading-tight text-white sm:text-2xl lg:text-3xl">
                  {selectedLesson.title}
                </h1>
              </div>

              <div className="bg-black px-0 sm:px-4 sm:pt-4 lg:px-8 lg:pt-6">
                <div className="relative mx-auto aspect-video w-full max-w-[1200px] overflow-hidden bg-black sm:rounded-xl">
                  {youtubeId ? (
                    <iframe
                      key={youtubeId}
                      className="absolute inset-0 h-full w-full"
                      src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`}
                      title={selectedLesson.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                      <Play aria-hidden="true" className="size-12 text-slate-600" />
                      <p className="mt-3 text-sm text-slate-400">{t("Video is unavailable.")}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="px-4 py-5 sm:px-6 lg:px-8">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
                  <h2 className="text-sm font-bold text-white">{t("Overview")}</h2>
                  {selectedLesson.durationSeconds && (
                    <span className="flex items-center gap-1.5 text-xs text-slate-400">
                      <Clock3 aria-hidden="true" className="size-3.5" />
                      {formatDuration(selectedLesson.durationSeconds, t)}
                    </span>
                  )}
                </div>
                <p className="mt-4 max-w-4xl text-sm leading-7 text-slate-300">
                  {selectedLesson.description || t("Watch this lesson and complete the practice to continue your course progress.")}
                </p>
              </div>
            </>
          ) : chaptersQuery.isPending ? null : (
            <div className="flex min-h-[300px] items-center justify-center px-5 text-center">
              <div>
                <CheckCircle2 aria-hidden="true" className="mx-auto size-10 text-slate-600" />
                <p className="mt-3 text-sm text-slate-400">{t("No recorded lessons available.")}</p>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
