"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueries, useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  Award,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Check,
  CircleCheck,
  Clock3,
  ClipboardCheck,
  Star,
  Trophy,
  X,
} from "lucide-react";
import {
  getBatchQuizzes,
  getMyQuizAttempts,
  type BatchQuiz,
  type QuizAttempt,
} from "@/api/quizzes.api";
import { getMyEnrollments, type Enrollment } from "@/api/enrollment.api";
import { useLanguage } from "@/providers/language.provider";

type DisplayQuiz = BatchQuiz & { batch: Enrollment["batch"] };
type QuizTab = "upcoming" | "results";
const EMPTY_ATTEMPTS: QuizAttempt[] = [];

function formatDate(value: string | null, language: "bn" | "en") {
  if (!value) return "Date not set";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Date not set";
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatTime(value: string | null, language: "bn" | "en") {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(language === "bn" ? "bn-BD" : "en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function getScorePercentage(attempt: QuizAttempt) {
  const total = Number(attempt.quiz.totalMarks);
  if (attempt.score === null || total <= 0) return null;
  return Math.round((Number(attempt.score) / total) * 100);
}

function daysUntil(value: string | null, now: number) {
  if (!value || now <= 0) return null;
  const difference = new Date(value).getTime() - now;
  if (!Number.isFinite(difference)) return null;
  if (difference <= 0) return 0;
  return Math.ceil(difference / (1000 * 60 * 60 * 24));
}

function QuizArtwork({ classLevel }: { classLevel: string }) {
  return (
    <div className="relative flex min-h-[104px] items-center justify-center overflow-hidden rounded-xl border border-blue-300/15 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.28),transparent_35%),linear-gradient(135deg,#172554,#1d4ed8_58%,#0e7490)] sm:min-h-[96px]">
      <span className="absolute -right-5 -top-9 size-24 rounded-full border border-cyan-100/20" />
      <span className="absolute -bottom-10 -left-6 size-24 rotate-45 border border-blue-100/20" />
      <span className="absolute left-2 top-2 rounded-md border border-white/15 bg-[#07101f]/70 px-2 py-1 text-[9px] font-bold text-white">
        {classLevel.replaceAll("_", " ")}
      </span>
      <div className="relative flex size-14 items-center justify-center rounded-2xl border border-cyan-100/25 bg-[#07101f]/35 text-cyan-100 shadow-lg backdrop-blur-sm">
        <span className="absolute -left-5 top-0 text-xs font-semibold text-blue-100/75">x²</span>
        <span className="absolute -right-5 bottom-0 text-xs font-semibold text-cyan-100/75">π</span>
        <ClipboardCheck aria-hidden="true" className="size-8" />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: typeof Trophy;
  color: "blue" | "green" | "amber" | "purple";
}) {
  const colors = {
    blue: "bg-blue-500/15 text-blue-300",
    green: "bg-emerald-500/15 text-emerald-300",
    amber: "bg-amber-500/15 text-amber-300",
    purple: "bg-violet-500/15 text-violet-300",
  };

  return (
    <article className="flex min-w-0 items-center gap-3 rounded-xl border border-[#1E3A8A]/55 bg-[#08162d] px-3 py-3 shadow-[0_10px_28px_rgba(2,8,23,0.2)] sm:px-4">
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${colors[color]}`}>
        <Icon aria-hidden="true" className="size-[18px]" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xl font-bold leading-none text-white">{value}</p>
        <p className="mt-1 truncate text-[10px] font-medium text-slate-400">{label}</p>
      </div>
    </article>
  );
}

function QuizCard({
  quiz,
  attempt,
  now,
  onDetails,
}: {
  quiz: DisplayQuiz;
  attempt?: QuizAttempt;
  now: number;
  onDetails: (quiz: DisplayQuiz) => void;
}) {
  const { t, language } = useLanguage();
  const startIn = daysUntil(quiz.startAt, now);
  const availableNow = startIn === 0 && (!quiz.endAt || new Date(quiz.endAt).getTime() > now);

  return (
    <article className="grid gap-3 rounded-2xl border border-blue-500/55 bg-[#08162d] p-2 shadow-[0_12px_32px_rgba(2,8,23,0.22)] transition hover:border-cyan-400/45 sm:grid-cols-[102px_minmax(0,1fr)_minmax(148px,180px)] sm:items-center sm:gap-3 sm:p-2.5">
      <QuizArtwork classLevel={quiz.batch.course.classLevel} />

      <div className="min-w-0 px-1 sm:px-0">
        <p className="truncate text-[10px] font-semibold text-cyan-300">
          {t(quiz.batch.course.classLevel)} {t("Mathematics")} · {quiz.batch.title}
        </p>
        <h2 className="mt-1 line-clamp-2 text-sm font-bold leading-5 text-white sm:text-[15px]">
          {quiz.title}
        </h2>
        {quiz.description && (
          <p className="mt-1 line-clamp-1 text-[11px] text-slate-400">{quiz.description}</p>
        )}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-300">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays aria-hidden="true" className="size-3 text-blue-300" />
            {formatDate(quiz.startAt, language)}
          </span>
          {formatTime(quiz.startAt, language) && (
            <span className="inline-flex items-center gap-1.5">
              <Clock3 aria-hidden="true" className="size-3 text-blue-300" />
            {formatTime(quiz.startAt, language)}
            </span>
          )}
          <span className="rounded-full border border-blue-300/15 bg-blue-400/[0.07] px-2 py-0.5 text-[9px] text-slate-300">
            {quiz.questions.length} {t("Questions")}
          </span>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] px-1 pt-3 sm:h-full sm:justify-center sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
        <div className="flex min-w-[72px] items-center gap-2 text-amber-300">
          {attempt && ["SUBMITTED", "GRADED"].includes(attempt.status) ? (
            <CircleCheck aria-hidden="true" className="size-5 text-emerald-300" />
          ) : (
            <Clock3 aria-hidden="true" className="size-5" />
          )}
          <div>
            <p className="text-[10px] font-medium text-slate-300">
              {attempt && ["SUBMITTED", "GRADED"].includes(attempt.status)
                ? t("Completed")
                : availableNow
                  ? t("Available now")
                  : t("Starts in")}
            </p>
            <p className="text-xs font-bold">
              {attempt && ["SUBMITTED", "GRADED"].includes(attempt.status)
                ? `${getScorePercentage(attempt) ?? 0}% ${t("Score")}`
                : availableNow
                  ? t("Start anytime")
                  : startIn === null
                    ? t("Schedule pending")
                    : `${startIn} ${startIn === 1 ? t("Day") : t("Days")}`}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDetails(quiz)}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 px-3 text-[10px] font-bold text-white shadow-[0_6px_18px_rgba(37,99,235,0.25)] transition hover:from-blue-500 hover:to-cyan-400 sm:px-4 sm:text-xs"
        >
          {t("View Details")}
          <ArrowRight aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </article>
  );
}

export default function QuizzesClient() {
  const { t, language } = useLanguage();
  const [tab, setTab] = useState<QuizTab>("upcoming");
  const [selectedQuiz, setSelectedQuiz] = useState<DisplayQuiz | null>(null);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setCurrentTime(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const enrollmentsQuery = useQuery({
    queryKey: ["my-enrollments"],
    queryFn: getMyEnrollments,
    retry: false,
  });
  const activeEnrollments = (enrollmentsQuery.data ?? []).filter(
    (enrollment) => enrollment.status === "ACTIVE" && enrollment.batch.status === "ACTIVE",
  );
  const quizQueries = useQueries({
    queries: activeEnrollments.map((enrollment) => ({
      queryKey: ["batch-quizzes", enrollment.batchId],
      queryFn: () => getBatchQuizzes(enrollment.batchId),
      retry: false,
    })),
  });
  const attemptsQuery = useQuery({
    queryKey: ["my-quiz-attempts"],
    queryFn: getMyQuizAttempts,
    retry: false,
  });

  const quizzes = useMemo<DisplayQuiz[]>(
    () =>
      quizQueries.flatMap((query, index) =>
        (query.data ?? []).map((quiz) => ({
          ...quiz,
          batch: activeEnrollments[index].batch,
        })),
      ),
    [activeEnrollments, quizQueries],
  );
  const attempts = attemptsQuery.data ?? EMPTY_ATTEMPTS;
  const latestAttemptByQuiz = useMemo(() => {
    const latest = new Map<string, QuizAttempt>();
    [...attempts]
      .sort((a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime())
      .forEach((attempt) => {
        if (!latest.has(attempt.quizId)) latest.set(attempt.quizId, attempt);
      });
    return latest;
  }, [attempts]);

  const now = currentTime;
  const upcomingQuizzes = [...quizzes]
    .filter((quiz) => !quiz.endAt || new Date(quiz.endAt).getTime() > now)
    .sort((a, b) => {
      const aStart = a.startAt ? new Date(a.startAt).getTime() : Number.MAX_SAFE_INTEGER;
      const bStart = b.startAt ? new Date(b.startAt).getTime() : Number.MAX_SAFE_INTEGER;
      return aStart - bStart;
    });
  const completedAttempts = attempts.filter((attempt) =>
    ["SUBMITTED", "GRADED"].includes(attempt.status),
  );
  const completedQuizCount = new Set(completedAttempts.map((attempt) => attempt.quizId)).size;
  const scoredAttempts = completedAttempts
    .map(getScorePercentage)
    .filter((score): score is number => score !== null);
  const averageScore = scoredAttempts.length
    ? `${Math.round(scoredAttempts.reduce((sum, score) => sum + score, 0) / scoredAttempts.length)}%`
    : "—";
  const isLoading =
    enrollmentsQuery.isPending ||
    attemptsQuery.isPending ||
    quizQueries.some((query) => query.isPending);
  const isError =
    enrollmentsQuery.isError ||
    attemptsQuery.isError ||
    quizQueries.some((query) => query.isError);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 sm:py-7">
      <section className="relative isolate overflow-hidden rounded-2xl border border-blue-400/25 bg-[#071735] px-4 py-4 shadow-[0_16px_48px_rgba(37,99,235,0.18)] sm:px-6 sm:py-5">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_20%,rgba(34,211,238,0.20),transparent_23%),linear-gradient(105deg,#071735_0%,#0b1740_55%,#153b9e_100%)]" />
        <div className="flex items-center gap-3 sm:gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-blue-300/20 bg-blue-500/20 text-cyan-200 shadow-lg sm:size-14">
            <ClipboardCheck aria-hidden="true" className="size-7 sm:size-8" />
          </span>
          <div className="min-w-0 flex-1">
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {t("Quizzes")}
            </h1>
            <p className="mt-0.5 text-[11px] text-blue-100/80 sm:text-xs">
              {t("Test your knowledge and track your performance")}
            </p>
          </div>
          <div className="hidden items-center gap-3 pr-1 sm:flex">
            <p className="max-w-40 text-right text-sm font-semibold italic leading-5 text-blue-100/90">
              “Be Better<br />{t("in Mathematics!")}”
            </p>
            <span className="relative flex size-14 items-center justify-center rounded-xl border border-white/15 bg-white/[0.08] text-blue-100">
              <ClipboardCheck aria-hidden="true" className="size-8" />
              <Clock3 aria-hidden="true" className="absolute -bottom-2 -right-2 size-6 rounded-full bg-[#071735] p-0.5 text-cyan-200" />
            </span>
          </div>
        </div>
      </section>

      {isLoading ? <QuizSummarySkeleton /> : <section aria-label={t("Quiz summary")} className="mt-3 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <StatCard label={t("Total Quizzes")} value={quizzes.length} icon={Trophy} color="blue" />
        <StatCard label={t("Completed")} value={completedQuizCount} icon={Check} color="green" />
        <StatCard label={t("Pending")} value={Math.max(0, quizzes.length - completedQuizCount)} icon={Clock3} color="amber" />
        <StatCard label={t("Average Score")} value={averageScore} icon={Star} color="purple" />
      </section>}

      {isLoading ? <QuizTabsSkeleton /> : <div className="mt-3 flex gap-2" role="tablist" aria-label={t("Quiz views")}>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "upcoming"}
          onClick={() => setTab("upcoming")}
          className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-[11px] font-bold transition ${
            tab === "upcoming"
              ? "border-blue-400/40 bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-[0_6px_16px_rgba(37,99,235,0.25)]"
              : "border-[#1E3A8A]/65 bg-[#07162e] text-slate-300 hover:text-white"
          }`}
        >
          <CalendarDays aria-hidden="true" className="size-3.5" />
          {t("Upcoming Quizzes")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "results"}
          onClick={() => setTab("results")}
          className={`inline-flex h-9 items-center gap-2 rounded-full border px-4 text-[11px] font-bold transition ${
            tab === "results"
              ? "border-blue-400/40 bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-[0_6px_16px_rgba(37,99,235,0.25)]"
              : "border-[#1E3A8A]/65 bg-[#07162e] text-slate-300 hover:text-white"
          }`}
        >
          <ChartNoAxesColumnIncreasing aria-hidden="true" className="size-3.5" />
          {t("My Results")}
        </button>
      </div>}

      {isLoading ? (
        <QuizListSkeleton />
      ) : isError ? (
        <section className="mt-3 rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] px-5 py-10 text-center">
          <p className="text-sm text-rose-300">{t("Could not load quizzes.")}</p>
        </section>
      ) : tab === "upcoming" ? (
        upcomingQuizzes.length ? (
          <section className="mt-3 grid gap-2.5" aria-label={t("Upcoming Quizzes")}>
            {upcomingQuizzes.map((quiz) => (
              <QuizCard
                key={quiz.id}
                quiz={quiz}
                attempt={latestAttemptByQuiz.get(quiz.id)}
                now={now}
                onDetails={setSelectedQuiz}
              />
            ))}
          </section>
        ) : (
          <section className="mt-3 rounded-2xl border border-dashed border-blue-400/20 bg-[#0B1730] px-5 py-12 text-center">
            <Award aria-hidden="true" className="mx-auto size-9 text-blue-300" />
            <p className="mt-3 font-semibold text-slate-200">{t("No upcoming quizzes")}</p>
            <p className="mt-1 text-xs text-slate-400">{t("Your published quizzes will appear here.")}</p>
          </section>
        )
      ) : completedAttempts.length ? (
        <section className="mt-3 grid gap-2.5" aria-label={t("My Results")}>
          {[...completedAttempts]
            .sort((a, b) => new Date(b.submittedAt ?? b.startedAt).getTime() - new Date(a.submittedAt ?? a.startedAt).getTime())
            .map((attempt) => {
              const quiz = quizzes.find((item) => item.id === attempt.quizId);
              const percentage = getScorePercentage(attempt);
              return (
                <article key={attempt.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-500/40 bg-[#08162d] p-3 sm:px-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
                      <CircleCheck aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate text-sm font-bold text-white">{attempt.quiz.title}</h2>
                      <p className="mt-1 text-[10px] text-slate-400">
                        {quiz ? `${t(quiz.batch.course.classLevel)} · ${quiz.batch.title} · ` : ""}
                        {formatDate(attempt.submittedAt ?? attempt.startedAt, language)}
                      </p>
                    </div>
                  </div>
                  <div className="ml-auto flex items-center gap-3 sm:gap-6">
                    <div className="text-right">
                      <p className="text-base font-extrabold text-cyan-200">
                        {attempt.score ?? "—"} / {attempt.quiz.totalMarks}
                      </p>
                      <p className="text-[10px] text-slate-400">{percentage === null ? t("Score pending") : `${percentage}% ${t("Score")}`}</p>
                    </div>
                    <span className="rounded-full border border-emerald-300/15 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold text-emerald-300">
                      {t(attempt.status === "GRADED" ? "Graded" : "Completed")}
                    </span>
                  </div>
                </article>
              );
            })}
        </section>
      ) : (
        <section className="mt-3 rounded-2xl border border-dashed border-blue-400/20 bg-[#0B1730] px-5 py-12 text-center">
          <ChartNoAxesColumnIncreasing aria-hidden="true" className="mx-auto size-9 text-blue-300" />
          <p className="mt-3 font-semibold text-slate-200">{t("No quiz results yet")}</p>
          <p className="mt-1 text-xs text-slate-400">{t("Completed quiz results will appear here.")}</p>
        </section>
      )}

      {selectedQuiz && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedQuiz(null);
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="quiz-details-title" className="w-full max-w-lg rounded-2xl border border-blue-300/20 bg-[#0B1730] p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-cyan-300">
                  {t(selectedQuiz.batch.course.classLevel)} · {selectedQuiz.batch.title}
                </p>
                <h2 id="quiz-details-title" className="mt-1 text-xl font-bold text-white">{selectedQuiz.title}</h2>
              </div>
              <button type="button" aria-label={t("Close")} onClick={() => setSelectedQuiz(null)} className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.07] hover:text-white">
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>
            {selectedQuiz.description && <p className="mt-4 text-sm leading-6 text-slate-300">{selectedQuiz.description}</p>}
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-3">
                <p className="text-[10px] text-slate-400">{t("Questions")}</p>
                <p className="mt-1 text-sm font-bold text-white">{selectedQuiz.questions.length}</p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-3">
                <p className="text-[10px] text-slate-400">{t("Total Marks")}</p>
                <p className="mt-1 text-sm font-bold text-white">{selectedQuiz.totalMarks}</p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-3">
                <p className="text-[10px] text-slate-400">{t("Duration")}</p>
                <p className="mt-1 text-sm font-bold text-white">{selectedQuiz.durationMinutes ? `${selectedQuiz.durationMinutes} ${t("Minutes")}` : t("No time limit")}</p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-3">
                <p className="text-[10px] text-slate-400">{t("Starts")}</p>
                <p className="mt-1 text-sm font-bold text-white">{formatDate(selectedQuiz.startAt, language)}</p>
              </div>
            </div>
            <button type="button" onClick={() => setSelectedQuiz(null)} className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-blue-300/15 bg-blue-500/10 text-sm font-semibold text-blue-100 transition hover:bg-blue-500/20">
              {t("Close")}
            </button>
          </section>
        </div>
      )}
    </main>
  );
}

function QuizSummarySkeleton() {
  return <section aria-busy="true" aria-label="Loading quiz summary" className="mt-3 grid grid-cols-2 gap-2.5 xl:grid-cols-4">{[0, 1, 2, 3].map((item) => <article key={item} className="flex min-w-0 items-center gap-3 rounded-xl border border-[#1E3A8A]/55 bg-[#08162d] px-3 py-3 sm:px-4"><span className="size-9 shrink-0 animate-pulse rounded-xl bg-blue-400/10" /><span className="flex-1"><span className="block h-5 w-9 animate-pulse rounded bg-white/10" /><span className="mt-2 block h-2.5 w-20 animate-pulse rounded bg-slate-400/15" /></span></article>)}</section>;
}

function QuizTabsSkeleton() {
  return <div aria-hidden="true" className="mt-3 flex gap-2"><span className="h-9 w-36 animate-pulse rounded-full bg-blue-500/20" /><span className="h-9 w-28 animate-pulse rounded-full border border-blue-400/15 bg-[#07162e]" /></div>;
}

function QuizListSkeleton() {
  return <div aria-busy="true" aria-label="Loading quizzes" className="mt-3 grid gap-2.5">{[0, 1, 2].map((item) => <article key={item} className="grid gap-3 rounded-2xl border border-blue-500/40 bg-[#08162d] p-2 sm:grid-cols-[102px_minmax(0,1fr)_minmax(148px,180px)] sm:items-center sm:p-2.5"><div className="min-h-[104px] animate-pulse rounded-xl border border-blue-300/15 bg-[linear-gradient(135deg,rgba(23,37,84,.7),rgba(29,78,216,.25),rgba(14,116,144,.2))] sm:min-h-[96px]" /><div className="space-y-2 px-1"><span className="block h-2.5 w-40 max-w-full animate-pulse rounded bg-cyan-300/10" /><span className="block h-4 w-3/4 animate-pulse rounded bg-white/10" /><span className="block h-3 w-1/2 animate-pulse rounded bg-slate-300/10" /><span className="mt-2 block h-3 w-32 animate-pulse rounded bg-blue-300/10" /></div><div className="flex items-center justify-between gap-3 border-t border-white/[.07] px-1 pt-3 sm:h-full sm:justify-center sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0"><span className="h-8 w-24 animate-pulse rounded bg-amber-400/10" /><span className="h-9 w-24 animate-pulse rounded-full bg-blue-500/20" /></div></article>)}</div>;
}
