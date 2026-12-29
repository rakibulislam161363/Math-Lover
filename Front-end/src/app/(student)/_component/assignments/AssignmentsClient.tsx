"use client";

import { FormEvent, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarDays,
  Check,
  CircleCheck,
  ClipboardCheck,
  Clock3,
  ExternalLink,
  FileText,
  Grid2X2,
  Star,
  Trophy,
  X,
} from "lucide-react";
import {
  getAssignments,
  getMyAssignmentSubmissions,
  submitAssignment,
  type Assignment,
  type AssignmentSubmission,
} from "@/api/assignments.api";
import { useLanguage } from "@/providers/language.provider";

type AssignmentTab = "pending" | "submitted" | "all";
type ActiveDialog = { assignment: Assignment; mode: "submit" | "details" | "result" };
const EMPTY_SUBMISSIONS: AssignmentSubmission[] = [];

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

function dueInDays(value: string | null, now: number) {
  if (!value || now <= 0) return null;
  const due = new Date(value).getTime();
  if (!Number.isFinite(due)) return null;
  const remaining = due - now;
  if (remaining < 0) return -1;
  return Math.ceil(remaining / (1000 * 60 * 60 * 24));
}

function AssignmentArtwork({ classLevel }: { classLevel: string }) {
  return (
    <div className="relative flex min-h-[94px] items-center justify-center overflow-hidden rounded-xl border border-blue-300/15 bg-[radial-gradient(circle_at_20%_20%,rgba(34,211,238,0.26),transparent_35%),linear-gradient(135deg,#172554,#1d4ed8_58%,#0e7490)] sm:min-h-[76px]">
      <span className="absolute -right-4 -top-8 size-20 rounded-full border border-cyan-100/20" />
      <span className="absolute -bottom-9 -left-5 size-20 rotate-45 border border-blue-100/20" />
      <span className="absolute left-2 top-2 rounded-md border border-white/15 bg-[#07101f]/70 px-2 py-1 text-[9px] font-bold text-white">
        {classLevel.replaceAll("_", " ")}
      </span>
      <span className="relative flex size-12 items-center justify-center rounded-xl border border-cyan-100/25 bg-[#07101f]/35 text-cyan-100 shadow-lg backdrop-blur-sm">
        <span className="absolute -left-3 top-0 text-[10px] font-semibold text-blue-100/75">x²</span>
        <span className="absolute -right-3 bottom-0 text-[10px] font-semibold text-cyan-100/75">△</span>
        <FileText aria-hidden="true" className="size-6" />
      </span>
    </div>
  );
}

function AssignmentStat({
  value,
  label,
  icon: Icon,
  color,
}: {
  value: string | number;
  label: string;
  icon: typeof Trophy;
  color: "blue" | "amber" | "green" | "purple";
}) {
  const colorClass = {
    blue: "bg-blue-500/15 text-blue-300",
    amber: "bg-amber-500/15 text-amber-300",
    green: "bg-emerald-500/15 text-emerald-300",
    purple: "bg-violet-500/15 text-violet-300",
  }[color];

  return (
    <article className="flex min-w-0 items-center gap-3 rounded-xl border border-[#1E3A8A]/55 bg-[#08162d] px-3 py-3 shadow-[0_10px_28px_rgba(2,8,23,0.2)] sm:px-4">
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${colorClass}`}>
        <Icon aria-hidden="true" className="size-[18px]" />
      </span>
      <div className="min-w-0">
        <p className="truncate text-xl font-bold leading-none text-white">{value}</p>
        <p className="mt-1 truncate text-[10px] font-medium text-slate-400">{label}</p>
      </div>
    </article>
  );
}

export default function AssignmentsClient() {
  const { t, language } = useLanguage();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<AssignmentTab>("pending");
  const [activeDialog, setActiveDialog] = useState<ActiveDialog | null>(null);
  const [answerText, setAnswerText] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setCurrentTime(Date.now()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const assignmentsQuery = useQuery({
    queryKey: ["assignments"],
    queryFn: getAssignments,
    retry: false,
  });
  const submissionsQuery = useQuery({
    queryKey: ["my-assignment-submissions"],
    queryFn: getMyAssignmentSubmissions,
    retry: false,
  });
  const assignments = assignmentsQuery.data ?? [];
  const submissions = submissionsQuery.data ?? EMPTY_SUBMISSIONS;
  const relevantSubmissions = submissions.filter((submission) =>
    assignments.some((assignment) => assignment.id === submission.assignmentId),
  );
  const submissionByAssignmentId = new Map(
    relevantSubmissions.map((submission) => [submission.assignmentId, submission]),
  );
  const now = currentTime;

  const pendingAssignments = assignments.filter((assignment) => {
    if (submissionByAssignmentId.has(assignment.id)) return false;
    const due = dueInDays(assignment.dueAt, now);
    return due !== -1;
  });
  const submittedAssignments = assignments.filter((assignment) =>
    submissionByAssignmentId.has(assignment.id),
  );
  const visibleAssignments =
    tab === "pending"
      ? pendingAssignments
      : tab === "submitted"
        ? submittedAssignments
        : assignments;
  const completedSubmissions = relevantSubmissions.filter((submission) =>
    ["SUBMITTED", "REVIEWED", "LATE"].includes(submission.status),
  );
  const gradedSubmissions = completedSubmissions.filter(
    (submission) => submission.marks !== null,
  );
  const averageScore = gradedSubmissions.length
    ? `${Math.round(
        gradedSubmissions.reduce((sum, submission) => {
          const total = Number(submission.assignment.totalMarks);
          return sum + (total > 0 ? (Number(submission.marks) / total) * 100 : 0);
        }, 0) / gradedSubmissions.length,
      )}%`
    : "—";
  const isLoading = assignmentsQuery.isPending || submissionsQuery.isPending;
  const isError = assignmentsQuery.isError || submissionsQuery.isError;

  const submitMutation = useMutation({
    mutationFn: (assignment: Assignment) =>
      submitAssignment(assignment.id, {
        answerText: answerText.trim() || null,
        fileUrl: fileUrl.trim() || null,
      }),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["my-assignment-submissions"] }),
        queryClient.invalidateQueries({ queryKey: ["assignments"] }),
      ]);
      setActiveDialog(null);
      setAnswerText("");
      setFileUrl("");
    },
  });

  function openSubmit(assignment: Assignment) {
    setAnswerText("");
    setFileUrl("");
    submitMutation.reset();
    setActiveDialog({ assignment, mode: "submit" });
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!activeDialog || activeDialog.mode !== "submit") return;
    if (!answerText.trim() && !fileUrl.trim()) return;
    submitMutation.mutate(activeDialog.assignment);
  }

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
              {t("Assignments")}
            </h1>
            <p className="mt-0.5 text-[11px] text-blue-100/80 sm:text-xs">
              {t("Complete your assignments and stay on track")}
            </p>
          </div>
          <div className="hidden items-center gap-3 pr-1 sm:flex">
            <p className="max-w-40 text-right text-sm font-semibold italic leading-5 text-blue-100/90">
              “{t("Do Your Best!")}”
            </p>
            <span className="relative flex size-14 items-center justify-center rounded-xl border border-white/15 bg-white/[0.08] text-blue-100">
              <ClipboardCheck aria-hidden="true" className="size-8" />
              <Check aria-hidden="true" className="absolute -bottom-2 -right-2 size-6 rounded-full bg-[#071735] p-1 text-emerald-300" />
            </span>
          </div>
        </div>
      </section>

      {isLoading ? <AssignmentSummarySkeleton /> : <section aria-label={t("Assignment summary")} className="mt-3 grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        <AssignmentStat value={assignments.length} label={t("Total Assignments")} icon={FileText} color="blue" />
        <AssignmentStat value={pendingAssignments.length} label={t("Pending")} icon={Clock3} color="amber" />
        <AssignmentStat value={completedSubmissions.length} label={t("Submitted")} icon={Check} color="green" />
        <AssignmentStat value={averageScore} label={t("Average Score")} icon={Star} color="purple" />
      </section>}

      {isLoading ? <AssignmentTabsSkeleton /> : <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label={t("Assignment views")}>
        {([
          ["pending", "Pending Assignments", Clock3],
          ["submitted", "Submitted Assignments", CircleCheck],
          ["all", "All Assignments", Grid2X2],
        ] as const).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[10px] font-bold transition sm:px-4 sm:text-[11px] ${
              tab === key
                ? "border-blue-400/40 bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-[0_6px_16px_rgba(37,99,235,0.25)]"
                : "border-[#1E3A8A]/65 bg-[#07162e] text-slate-300 hover:text-white"
            }`}
          >
            <Icon aria-hidden="true" className="size-3.5" />
            {t(label)}
          </button>
        ))}
      </div>}

      {isLoading ? (
        <AssignmentListSkeleton />
      ) : isError ? (
        <section className="mt-3 rounded-2xl border border-rose-400/20 bg-rose-500/[0.06] px-5 py-10 text-center">
          <p className="text-sm text-rose-300">{t("Could not load assignments.")}</p>
        </section>
      ) : visibleAssignments.length ? (
        <section className="mt-3 grid gap-2.5" aria-label={t("Assignments")}>
          {visibleAssignments.map((assignment) => {
            const submission = submissionByAssignmentId.get(assignment.id);
            const due = dueInDays(assignment.dueAt, now);
            const isExpired = !submission && due === -1;
            const isReviewed = submission?.marks !== null && submission?.marks !== undefined;
            const statusLabel = submission
              ? t("Submitted")
              : isExpired
                ? t("Expired")
                : t("Due in");
            const statusDetail = submission
              ? isReviewed
                ? `${submission.marks}/${assignment.totalMarks} (${Math.round((Number(submission.marks) / Number(assignment.totalMarks || 1)) * 100)}%)`
                : t("Waiting for review")
              : isExpired
                ? t("Access ended")
                : due === null
                  ? t("Date not set")
                  : due === 0
                    ? t("Today")
                    : `${due} ${due === 1 ? t("Day") : t("Days")}`;
            const actionLabel = submission
              ? t("View Result")
              : isExpired
                ? t("View Details")
                : t("Start Assignment");

            return (
              <article key={assignment.id} className="grid gap-3 rounded-2xl border border-blue-500/55 bg-[#08162d] p-2 shadow-[0_12px_32px_rgba(2,8,23,0.22)] transition hover:border-cyan-400/45 sm:grid-cols-[80px_minmax(0,1fr)_minmax(150px,185px)] sm:items-center sm:gap-3 sm:p-2.5">
                <AssignmentArtwork classLevel={assignment.batch.course.classLevel} />

                <div className="min-w-0 px-1 sm:px-0">
                  <p className="truncate text-[10px] font-semibold text-cyan-300">
                    {t(assignment.batch.course.classLevel)} {t("Mathematics")} · {assignment.batch.title}
                  </p>
                  <h2 className="mt-1 line-clamp-2 text-sm font-bold leading-5 text-white sm:text-[14px]">
                    {assignment.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-slate-300">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays aria-hidden="true" className="size-3 text-blue-300" />
                      {formatDate(assignment.dueAt, language)}
                    </span>
                    {formatTime(assignment.dueAt, language) && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock3 aria-hidden="true" className="size-3 text-blue-300" />
                      {formatTime(assignment.dueAt, language)}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 border-l border-white/15 pl-2.5">
                      <Star aria-hidden="true" className="size-3 text-amber-300" />
                      {assignment.totalMarks} {t("Marks")}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-white/[0.07] px-1 pt-3 sm:h-full sm:justify-center sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
                  <div className={`flex min-w-[72px] items-center gap-2 ${submission ? "text-emerald-300" : isExpired ? "text-slate-400" : "text-amber-300"}`}>
                    {submission ? (
                      <CircleCheck aria-hidden="true" className="size-5" />
                    ) : (
                      <Clock3 aria-hidden="true" className="size-5" />
                    )}
                    <div>
                      <p className="text-[10px] font-medium text-slate-300">{statusLabel}</p>
                      <p className="text-xs font-bold">{statusDetail}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!submission && !isExpired) openSubmit(assignment);
                      else setActiveDialog({ assignment, mode: submission ? "result" : "details" });
                    }}
                    className={`inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-[10px] font-bold transition sm:px-3.5 sm:text-[11px] ${
                      isExpired
                        ? "border border-slate-500/40 bg-slate-500/10 text-slate-300 hover:bg-slate-500/20"
                        : "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-[0_6px_18px_rgba(37,99,235,0.25)] hover:from-blue-500 hover:to-cyan-400"
                    }`}
                  >
                    {actionLabel}
                    <ArrowRight aria-hidden="true" className="size-3" />
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <section className="mt-3 rounded-2xl border border-dashed border-blue-400/20 bg-[#0B1730] px-5 py-12 text-center">
          <ClipboardCheck aria-hidden="true" className="mx-auto size-9 text-blue-300" />
          <p className="mt-3 font-semibold text-slate-200">
            {tab === "pending"
              ? t("No pending assignments")
              : tab === "submitted"
                ? t("No submitted assignments yet")
                : t("No assignments available")}
          </p>
          <p className="mt-1 text-xs text-slate-400">{t("Your assignments will appear here once published.")}</p>
        </section>
      )}

      {activeDialog && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActiveDialog(null);
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="assignment-dialog-title" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-blue-300/20 bg-[#0B1730] p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-cyan-300">
                  {t(activeDialog.assignment.batch.course.classLevel)} · {activeDialog.assignment.batch.title}
                </p>
                <h2 id="assignment-dialog-title" className="mt-1 text-xl font-bold text-white">
                  {activeDialog.assignment.title}
                </h2>
              </div>
              <button type="button" aria-label={t("Close")} onClick={() => setActiveDialog(null)} className="rounded-lg p-2 text-slate-400 transition hover:bg-white/[0.07] hover:text-white">
                <X aria-hidden="true" className="size-5" />
              </button>
            </div>

            <div className="mt-4 rounded-xl border border-white/[0.07] bg-white/[0.035] p-4">
              <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{t("Instructions")}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-200">
                {activeDialog.assignment.instructions}
              </p>
              {activeDialog.assignment.attachmentUrl && (
                <a href={activeDialog.assignment.attachmentUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200">
                  {t("Open assignment attachment")} <ExternalLink aria-hidden="true" className="size-3" />
                </a>
              )}
            </div>

            {activeDialog.mode === "submit" ? (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <label className="block">
                  <span className="text-xs font-semibold text-slate-200">{t("Your answer")}</span>
                  <textarea
                    value={answerText}
                    onChange={(event) => setAnswerText(event.target.value)}
                    rows={5}
                    className="mt-1.5 w-full resize-y rounded-xl border border-white/10 bg-[#07101f] px-3 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/40"
                    placeholder={t("Write your answer here...")}
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-slate-200">{t("Answer file link (optional)")}</span>
                  <input
                    type="url"
                    value={fileUrl}
                    onChange={(event) => setFileUrl(event.target.value)}
                    className="mt-1.5 h-10 w-full rounded-xl border border-white/10 bg-[#07101f] px-3 text-sm text-white outline-none placeholder:text-slate-500 focus:border-cyan-400/40"
                    placeholder="https://..."
                  />
                </label>
                {submitMutation.isError && (
                  <p role="alert" className="text-xs text-rose-300">{t("Could not submit assignment. Please try again.")}</p>
                )}
                <button
                  type="submit"
                  disabled={submitMutation.isPending || (!answerText.trim() && !fileUrl.trim())}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-500 text-sm font-bold text-white transition hover:from-blue-500 hover:to-cyan-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submitMutation.isPending ? t("Submitting...") : t("Submit Assignment")}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </button>
              </form>
            ) : activeDialog.mode === "result" ? (
              <div className="mt-4 space-y-3">
                {(() => {
                  const submission = submissionByAssignmentId.get(activeDialog.assignment.id);
                  if (!submission) return null;
                  return (
                    <>
                      <div className="flex items-center justify-between rounded-xl border border-emerald-300/15 bg-emerald-500/[0.07] p-3">
                        <span className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                          <CircleCheck aria-hidden="true" className="size-4" /> {t("Submitted")}
                        </span>
                        <span className="text-xs text-slate-300">{formatDate(submission.submittedAt, language)}</span>
                      </div>
                      <div className="rounded-xl border border-white/[0.07] bg-white/[0.035] p-4">
                        <p className="text-[10px] font-bold uppercase tracking-wide text-slate-400">{t("Your answer")}</p>
                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-200">{submission.answerText || t("No written answer attached.")}</p>
                        {submission.fileUrl && <a href={submission.fileUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300">{t("Open submitted file")} <ExternalLink aria-hidden="true" className="size-3" /></a>}
                      </div>
                      {submission.marks !== null && (
                        <div className="rounded-xl border border-blue-300/15 bg-blue-500/[0.07] p-4">
                          <p className="text-xs font-bold text-cyan-200">{t("Score")}: {submission.marks} / {activeDialog.assignment.totalMarks}</p>
                          {submission.feedback && <p className="mt-2 text-sm leading-6 text-slate-300">{submission.feedback}</p>}
                        </div>
                      )}
                    </>
                  );
                })()}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-amber-300/15 bg-amber-500/[0.06] p-3 text-sm text-amber-100">
                {t("This assignment is past its due date and is no longer accepting submissions.")}
              </p>
            )}
          </section>
        </div>
      )}
    </main>
  );
}

function AssignmentSummarySkeleton() {
  return <section aria-busy="true" aria-label="Loading assignment summary" className="mt-3 grid grid-cols-2 gap-2.5 xl:grid-cols-4">{[0, 1, 2, 3].map((item) => <article key={item} className="flex min-w-0 items-center gap-3 rounded-xl border border-[#1E3A8A]/55 bg-[#08162d] px-3 py-3 sm:px-4"><span className="size-9 shrink-0 animate-pulse rounded-xl bg-blue-400/10" /><span className="flex-1"><span className="block h-5 w-9 animate-pulse rounded bg-white/10" /><span className="mt-2 block h-2.5 w-20 animate-pulse rounded bg-slate-400/15" /></span></article>)}</section>;
}

function AssignmentTabsSkeleton() {
  return <div aria-hidden="true" className="mt-3 flex flex-wrap gap-2"><span className="h-9 w-36 animate-pulse rounded-full bg-blue-500/20" /><span className="h-9 w-40 animate-pulse rounded-full border border-blue-400/15 bg-[#07162e]" /><span className="h-9 w-32 animate-pulse rounded-full border border-blue-400/15 bg-[#07162e]" /></div>;
}

function AssignmentListSkeleton() {
  return <div aria-busy="true" aria-label="Loading assignments" className="mt-3 grid gap-2.5">{[0, 1, 2].map((item) => <article key={item} className="grid gap-3 rounded-2xl border border-blue-500/40 bg-[#08162d] p-2 sm:grid-cols-[80px_minmax(0,1fr)_minmax(150px,185px)] sm:items-center sm:p-2.5"><div className="min-h-[94px] animate-pulse rounded-xl border border-blue-300/15 bg-[linear-gradient(135deg,rgba(23,37,84,.7),rgba(29,78,216,.25),rgba(14,116,144,.2))] sm:min-h-[76px]" /><div className="space-y-2 px-1"><span className="block h-2.5 w-40 max-w-full animate-pulse rounded bg-cyan-300/10" /><span className="block h-4 w-3/4 animate-pulse rounded bg-white/10" /><span className="mt-2 block h-3 w-32 animate-pulse rounded bg-blue-300/10" /></div><div className="flex items-center justify-between gap-3 border-t border-white/[.07] px-1 pt-3 sm:h-full sm:justify-center sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0"><span className="h-8 w-24 animate-pulse rounded bg-amber-400/10" /><span className="h-9 w-28 animate-pulse rounded-full bg-blue-500/20" /></div></article>)}</div>;
}
