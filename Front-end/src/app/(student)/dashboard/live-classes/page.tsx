"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  Clock3,
  Laptop2,
  Play,
  Video,
} from "lucide-react";
import {
  getSessionJoinLink,
  getStudentLiveClasses,
  type LiveSession,
  type StudentLiveSession,
} from "@/api/live-classes.api";
import { useLanguage } from "@/providers/language.provider";

function formatDate(value: string, language: "bn" | "en") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date unavailable";
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatTime(value: string, language: "bn" | "en") {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Time unavailable";
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function relativeStart(value: string, currentTime: number, t: (text: string) => string) {
  const minutes = Math.ceil(
    (new Date(value).getTime() - currentTime) / (1000 * 60),
  );
  if (minutes <= 0) return t("Started");
  if (minutes < 60) return `${t("Starts in")} ${minutes} ${t("Minutes")}`;
  const hours = Math.ceil(minutes / 60);
  if (hours < 24) return `${t("Starts in")} ${hours} ${t("Hours")}`;
  const days = Math.ceil(hours / 24);
  return `${t("Starts in")} ${days} ${t(days > 1 ? "Days" : "Day")}`;
}

export default function LiveClassesPage() {
  const { t, language } = useLanguage();
  const [tab, setTab] = useState<"upcoming" | "previous">("upcoming");
  const [sessions, setSessions] = useState<StudentLiveSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [batchFilter, setBatchFilter] = useState("all");
  const [reloadKey, setReloadKey] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    let cancelled = false;
    getStudentLiveClasses()
      .then((data) => {
        if (!cancelled) {
          setSessions(data);
          setCurrentTime(Date.now());
        }
      })
      .catch(() => {
        if (!cancelled) setIsError(true);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const eligibleBatches = useMemo(() => {
    const batches = new Map<
      string,
      { id: string; title: string; classLevel: string }
    >();
    sessions.forEach((session) => {
      if (!batches.has(session.batchId)) {
        batches.set(session.batchId, {
          id: session.batchId,
          title: session.batch.title,
          classLevel: session.batch.course.classLevel,
        });
      }
    });
    return Array.from(batches.values());
  }, [sessions]);

  const filteredSessions = useMemo(
    () =>
      batchFilter === "all"
        ? sessions
        : sessions.filter((session) => session.batchId === batchFilter),
    [batchFilter, sessions],
  );

  const now = currentTime || 0;
  const upcoming = filteredSessions.filter(
    (session) =>
      session.status !== "CANCELLED" &&
      session.status !== "COMPLETED" &&
      new Date(session.endsAt).getTime() >= now,
  );
  const previous = filteredSessions.filter(
    (session) =>
      session.status === "CANCELLED" ||
      session.status === "COMPLETED" ||
      (now > 0 && new Date(session.endsAt).getTime() < now),
  );
  const visibleSessions = tab === "upcoming" ? upcoming : previous;
  const primaryBatch = eligibleBatches[0];

  async function joinClass(session: LiveSession) {
    if (!session.joinAvailable) return;
    const result = await getSessionJoinLink(session.id);
    if (result.meetUrl) {
      window.open(result.meetUrl, "_blank", "noopener,noreferrer");
    }
  }

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8">
      <section className="relative isolate overflow-hidden rounded-3xl border border-blue-400/15 bg-[#0B1730] shadow-[0_18px_60px_rgba(37,99,235,0.12)]">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_20%,rgba(34,211,238,0.20),transparent_28%),linear-gradient(112deg,#0B1730_0%,#101F43_58%,#1D4ED8_150%)]" />
        <div className="flex min-h-32 items-center justify-between px-5 py-6 sm:px-8">
          <div className="flex items-center gap-3">
            <span className="flex size-14 items-center justify-center rounded-xl bg-blue-500/20 text-cyan-300">
              <Video aria-hidden="true" className="size-8 fill-current" />
            </span>
            <div>
              <h1 className="text-2xl font-bold text-white sm:text-3xl">
                {t("Live Classes")}
              </h1>
              <p className="mt-1 text-xs text-slate-300 sm:text-sm">
                {t("Join your scheduled live mathematics classes")}
              </p>
            </div>
          </div>
          <div className="hidden min-w-52 rounded-xl border border-white/[0.08] bg-[#07101f]/45 px-5 py-4 sm:block">
            {primaryBatch ? (
              <>
                <p className="text-[11px] text-slate-300">{t("My Batch")}</p>
                <p className="mt-1 text-xs font-semibold text-white">
                  {t(primaryBatch.classLevel)} - {primaryBatch.title}
                </p>
              </>
            ) : (
              <p className="text-xs text-slate-300">{t("No active batch")}</p>
            )}
          </div>
          <p className="hidden text-right text-lg font-medium italic text-blue-100/90 lg:block">
            {t("Learn Live.")}<br />{t("Score High!")}
          </p>
        </div>
      </section>

      {!isLoading && !isError && eligibleBatches.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setBatchFilter("all")}
            className={`h-9 rounded-lg border px-3 text-xs font-semibold transition ${
              batchFilter === "all"
                ? "border-cyan-400/40 bg-cyan-400/15 text-cyan-100"
                : "border-[#1E3A8A]/60 bg-[#0B1730] text-slate-300 hover:border-cyan-400/25 hover:text-cyan-100"
            }`}
          >
            {t("All My Batches")}
          </button>
          {eligibleBatches.map((batch) => (
            <button
              key={batch.id}
              type="button"
              onClick={() => setBatchFilter(batch.id)}
              className={`h-9 rounded-lg border px-3 text-xs font-semibold transition ${
                batchFilter === batch.id
                  ? "border-cyan-400/40 bg-cyan-400/15 text-cyan-100"
                  : "border-[#1E3A8A]/60 bg-[#0B1730] text-slate-300 hover:border-cyan-400/25 hover:text-cyan-100"
              }`}
            >
              {t(batch.classLevel)} - {batch.title}
            </button>
          ))}
        </div>
      )}

      <div className="mt-5 flex gap-2 border-b border-white/[0.08]">
        <button
          type="button"
          onClick={() => setTab("upcoming")}
          className={`inline-flex h-11 items-center gap-2 border-b-2 px-4 text-sm font-semibold transition ${
            tab === "upcoming"
              ? "border-cyan-300 bg-cyan-400/[0.08] text-cyan-100"
              : "border-transparent text-slate-400 hover:text-cyan-200"
          }`}
        >
          <CalendarDays aria-hidden="true" className="size-4" />
          {t("Upcoming Classes")} ({upcoming.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("previous")}
          className={`inline-flex h-11 items-center gap-2 border-b-2 px-4 text-sm font-semibold transition ${
            tab === "previous"
              ? "border-cyan-300 bg-cyan-400/[0.08] text-cyan-100"
              : "border-transparent text-slate-400 hover:text-cyan-200"
          }`}
        >
          <Clock3 aria-hidden="true" className="size-4" />
          {t("Previous Classes")}
        </button>
      </div>

      {isLoading ? (
        <LiveClassesSkeleton />
      ) : isError ? (
        <section className="mt-5 rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] px-5 py-10 text-center">
          <p className="text-sm text-rose-300">{t("Could not load live classes.")}</p>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              setIsError(false);
              setReloadKey((key) => key + 1);
            }}
            className="mt-4 h-9 rounded-lg bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-500"
          >
            {t("Retry")}
          </button>
        </section>
      ) : eligibleBatches.length === 0 ? (
        <section className="mt-5 rounded-2xl border border-dashed border-blue-400/20 bg-[#0B1730] px-5 py-14 text-center">
          <Video aria-hidden="true" className="mx-auto size-9 text-blue-300" />
          <p className="mt-3 font-semibold text-slate-200">{t("No enrolled batches yet.")}</p>
          <p className="mt-1 text-xs text-slate-400">{t("Enroll in a course to access live classes.")}</p>
          <Link href="/batches" className="mt-4 inline-flex h-10 items-center rounded-lg bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-500">
            {t("Browse Courses")}
          </Link>
        </section>
      ) : visibleSessions.length === 0 ? (
        <section className="mt-5 rounded-2xl border border-dashed border-blue-400/20 bg-[#0B1730] px-5 py-14 text-center">
          <Video aria-hidden="true" className="mx-auto size-9 text-blue-300" />
          <p className="mt-3 font-semibold text-slate-200">
            {tab === "upcoming"
              ? t("No upcoming live classes scheduled.")
              : t("No previous live classes")}
          </p>
          {tab === "upcoming" && (
            <p className="mt-1 text-xs text-slate-400">
              {t("Your upcoming classes will appear here once scheduled.")}
            </p>
          )}
        </section>
      ) : tab === "upcoming" ? (
        <section className="mt-5 rounded-2xl border border-[#1E3A8A]/55 bg-[#0B1730] px-4 py-4 sm:px-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-bold text-white">
              <CalendarDays aria-hidden="true" className="size-4 text-sky-300" />
              {t("Upcoming Live Classes")}
            </h2>
          </div>
          <div className="mt-4 grid gap-4">
            {visibleSessions.map((session) => (
              <article
                key={session.id}
                className="grid overflow-hidden rounded-2xl border border-white/[0.08] bg-[#111C33] sm:grid-cols-[150px_minmax(0,1fr)_220px]"
              >
                <div className="relative min-h-32 border-b border-white/[0.06] bg-[radial-gradient(circle_at_70%_25%,rgba(34,211,238,0.20),transparent_30%),linear-gradient(135deg,#172554,#0e7490)] sm:border-b-0 sm:border-r">
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Laptop2 aria-hidden="true" className="size-14 text-cyan-200/90" />
                  </div>
                  <span className="absolute bottom-3 left-3 rounded-md border border-white/10 bg-[#07101f]/80 px-2 py-1 text-[10px] font-bold text-slate-200">
                    {t(session.batch.course.classLevel)}
                  </span>
                </div>
                <div className="px-4 py-4 sm:px-5">
                  <span className="inline-flex rounded-md bg-blue-500/15 px-2 py-1 text-[10px] font-bold text-sky-300">
                    {t(session.batch.course.classLevel)}
                  </span>
                  <h3 className="mt-2 text-base font-bold text-white">
                    {session.topic || session.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {session.batch.course.title} · {session.batch.title}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays aria-hidden="true" className="size-3.5 text-blue-300" />
                      {formatDate(session.startsAt, language)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock3 aria-hidden="true" className="size-3.5 text-blue-300" />
                      {formatTime(session.startsAt, language)} - {formatTime(session.endsAt, language)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col justify-between border-t border-white/[0.06] px-4 py-4 sm:border-l sm:border-t-0">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-md bg-emerald-500/15 px-2 py-1 text-[10px] font-bold text-emerald-300">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    {relativeStart(session.startsAt, currentTime, t)}
                  </span>
                  {session.joinAvailable ? (
                    <button
                      type="button"
                      onClick={() => void joinClass(session)}
                      className="mt-4 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 text-xs font-bold text-white hover:from-blue-500 hover:to-cyan-400"
                    >
                      <Play aria-hidden="true" className="size-3.5 fill-current" />
                      {t("Join Class")}
                    </button>
                  ) : (
                    <p className="mt-4 text-center text-[10px] text-slate-500">
                      {t("Join opens 10 minutes before class")}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <section className="mt-5 rounded-2xl border border-[#1E3A8A]/55 bg-[#0B1730] px-4 py-4 sm:px-5">
          <h2 className="text-sm font-bold text-white">{t("Previous Live Classes")}</h2>
          <div className="mt-4 grid gap-3">
            {visibleSessions.map((session) => (
              <article key={session.id} className="rounded-xl border border-white/[0.08] bg-[#111C33] px-4 py-3">
                <h3 className="text-sm font-semibold text-slate-100">{session.topic || session.title}</h3>
                <p className="mt-1 text-xs text-slate-400">
                  {session.batch.course.title} · {formatDate(session.startsAt, language)}
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

    </main>
  );
}

function LiveClassesSkeleton() {
  return <section aria-busy="true" aria-label="Loading live classes" className="mt-5 rounded-2xl border border-[#1E3A8A]/55 bg-[#0B1730] px-4 py-4 sm:px-5"><div className="flex items-center justify-between"><span className="h-4 w-36 animate-pulse rounded bg-white/10" /><span className="h-4 w-12 animate-pulse rounded bg-blue-400/10" /></div><div className="mt-4 grid gap-4">{[0, 1].map((item) => <article key={item} className="grid overflow-hidden rounded-2xl border border-white/[.08] bg-[#111C33] sm:grid-cols-[150px_minmax(0,1fr)_220px]"><div className="min-h-28 animate-pulse bg-gradient-to-br from-blue-500/20 to-cyan-500/10 sm:min-h-36" /><div className="space-y-3 p-4 sm:p-5"><span className="block h-5 w-16 animate-pulse rounded bg-blue-400/10" /><span className="block h-4 w-3/4 animate-pulse rounded bg-white/10" /><span className="block h-3 w-1/2 animate-pulse rounded bg-slate-300/10" /><div className="flex gap-4 pt-1"><span className="h-3 w-24 animate-pulse rounded bg-slate-300/10" /><span className="h-3 w-28 animate-pulse rounded bg-slate-300/10" /></div></div><div className="flex flex-col justify-between border-t border-white/[.06] p-4 sm:border-l sm:border-t-0"><span className="h-6 w-24 animate-pulse rounded-md bg-emerald-400/10" /><span className="mt-5 h-10 animate-pulse rounded-lg bg-blue-400/15" /></div></article>)}</div></section>;
}
