"use client";

import Link from "next/link";
import { useQueries, useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  CircleHelp,
  CreditCard,
  GraduationCap,
  PlayCircle,
  Trophy,
  Video,
} from "lucide-react";
import DashboardHero from "@/app/(student)/_component/dashboard/dashboardHero";
import { getMyEnrollments } from "@/api/enrollment.api";
import { getInvoices, getMyPayments, type Invoice, type StudentPayment } from "@/api/payments.api";
import { getBatchSessions, getSessionJoinLink, type LiveSession } from "@/api/live-classes.api";
import { getMyQuizAttempts } from "@/api/quizzes.api";
import { getMyNotifications } from "@/api/notifications.api";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";
import DashboardStats from "@/app/(student)/_component/dashboard/dashboardStats";
import DashboardContinueLearning from "@/app/(student)/_component/dashboard/dashboardContinueLearning";
import DashboardSummaryCards from "@/app/(student)/_component/dashboard/dashboardSummaryCards";

export default function StudentDashboardPage() {
  const { t } = useLanguage();
  const { data: userData, isPending: isUserPending } = useGetMe();
  const user = userData?.data.user;
  const name = user?.fullName.trim().split(/\s+/)[0] || t("Student");

  const enrollmentsQuery = useQuery({
    queryKey: ["my-enrollments"],
    queryFn: getMyEnrollments,
    retry: false,
  });
  const quizQuery = useQuery({
    queryKey: ["my-quiz-attempts"],
    queryFn: getMyQuizAttempts,
    retry: false,
  });
  const paymentsQuery = useQuery({
    queryKey: ["my-payments"],
    queryFn: getMyPayments,
    retry: false,
  });
  const notificationsQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: getMyNotifications,
    retry: false,
  });

  const enrollments = enrollmentsQuery.data ?? [];
  const activeEnrollments = enrollments.filter((item) => item.status === "ACTIVE");
  const sessionQueries = useQueries({
    queries: activeEnrollments
      .filter((item) => item.liveAccessEnabled)
      .map((item) => ({
        queryKey: ["batch-sessions", item.batchId],
        queryFn: () => getBatchSessions(item.batchId),
        retry: false,
      })),
  });
  const invoiceQueries = useQueries({
    queries: enrollments.map((item) => ({
      queryKey: ["invoices", item.id],
      queryFn: () => getInvoices(item.id),
      retry: false,
    })),
  });

  const upcomingSession = sessionQueries
    .flatMap((query) => query.data ?? [])
    .filter((session) => session.status !== "CANCELLED" && session.status !== "COMPLETED")
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())[0];
  const sessionEnrollment = upcomingSession
    ? activeEnrollments.find((item) => item.batchId === upcomingSession.batchId)
    : undefined;

  const submittedQuizzes =
    quizQuery.data?.filter((attempt) => attempt.status === "SUBMITTED" && attempt.submittedAt) ?? [];
  const pendingQuizAttempts =
    quizQuery.data?.filter((attempt) => attempt.status !== "SUBMITTED") ?? [];
  const allNotifications = notificationsQuery.data ?? [];
  const allInvoices = invoiceQueries.flatMap((query) => query.data ?? []) as Invoice[];
  const pendingInvoices = allInvoices
    .filter((invoice) => ["PENDING", "PARTIALLY_PAID", "OVERDUE"].includes(invoice.status))
    .sort((a, b) =>
      new Date(a.dueDate ?? a.billingMonth).getTime() -
      new Date(b.dueDate ?? b.billingMonth).getTime(),
    );
  const payments = paymentsQuery.data ?? [] as StudentPayment[];
  const upcomingSessions = sessionQueries
    .flatMap((query) => query.data ?? [])
    .filter((session) =>
      session.status !== "CANCELLED" &&
      session.status !== "COMPLETED"
    );
  const scoredQuizzes = submittedQuizzes.filter(
    (attempt) => Number(attempt.quiz.totalMarks) > 0 && attempt.score !== null,
  );
  const learningProgress = scoredQuizzes.length
    ? Math.round(
        scoredQuizzes.reduce((total, attempt) => {
          const score = Number(attempt.score ?? 0);
          const totalMarks = Number(attempt.quiz.totalMarks);
          return total + (totalMarks > 0 ? (score / totalMarks) * 100 : 0);
        }, 0) / scoredQuizzes.length,
      )
    : null;
  const pendingTasks = pendingQuizAttempts.length + pendingInvoices.length;

  async function joinClass(session: LiveSession) {
    if (!session.joinAvailable) return;
    const result = await getSessionJoinLink(session.id);
    if (result.meetUrl) window.open(result.meetUrl, "_blank", "noopener,noreferrer");
  }

  const quickLinks = [
    { href: "/batches", label: "Browse Courses", icon: GraduationCap },
    { href: "/dashboard#live-class", label: "Live Classes", icon: Video },
    { href: "/dashboard#learning-progress", label: "Recorded Classes", icon: PlayCircle },
    { href: "/dashboard#learning-progress", label: "Quizzes", icon: Trophy },
    { href: "/dashboard#payment-summary", label: "Payments", icon: CreditCard },
    { href: "/contact", label: "FAQ", icon: CircleHelp },
  ];

  return (
    <div className="mx-auto w-full max-w-[1440px] px-3 py-4 sm:px-6 sm:py-6">
      <DashboardHero
        name={name}
        isPending={isUserPending}
        classLevel={activeEnrollments[0]?.batch.course.classLevel}
        batchTitle={activeEnrollments[0]?.batch.title}
      />

      <DashboardStats
        activeCourses={activeEnrollments.length}
        upcomingClasses={upcomingSessions.length}
        pendingTasks={pendingTasks}
        learningProgress={learningProgress}
        coursesPending={enrollmentsQuery.isPending}
        sessionsPending={enrollmentsQuery.isPending || sessionQueries.some((query) => query.isPending)}
        tasksPending={quizQuery.isPending || invoiceQueries.some((query) => query.isPending)}
        progressPending={quizQuery.isPending}
      />

      <DashboardContinueLearning
        enrollments={enrollments}
        activeEnrollment={activeEnrollments[0]}
        upcomingSession={upcomingSession}
        sessionEnrollment={sessionEnrollment}
        learningProgress={learningProgress}
        enrollmentPending={enrollmentsQuery.isPending}
        sessionPending={sessionQueries.some((query) => query.isPending)}
        onJoin={(session) => void joinClass(session)}
      />

      <DashboardSummaryCards
        pendingAssignments={pendingQuizAttempts.length}
        availableQuizzes={quizQuery.data?.length ?? 0}
        activeEnrollmentTitle={activeEnrollments[0]?.batch.title}
        monthlyFee={activeEnrollments[0]?.batch.monthlyFee}
        payments={payments}
        notifications={allNotifications}
        assignmentsPending={quizQuery.isPending}
        paymentPending={paymentsQuery.isPending || invoiceQueries.some((query) => query.isPending)}
        noticesPending={notificationsQuery.isPending}
      />

      <section className="mt-5 rounded-2xl border border-[#1E3A8A]/60 bg-[#0B1730] p-5">
        <h2 className="font-semibold">Quick Links</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {quickLinks.map(({ href, label, icon: Icon }) => (
            <Link key={label} href={href} className="group flex min-h-24 flex-col items-center justify-center rounded-xl border border-white/[0.08] bg-[#111C33] p-3 text-center transition hover:-translate-y-0.5 hover:border-blue-400/40 hover:bg-blue-500/[0.08]">
              <span className="flex size-9 items-center justify-center rounded-xl bg-blue-500/10 text-cyan-300"><Icon className="size-4" /></span>
              <span className="mt-2 text-xs font-medium text-slate-200">{label}</span>
            </Link>
          ))}
        </div>
      </section>

      {enrollmentsQuery.isError && (
        <div className="mt-5 flex items-center gap-2 text-xs text-rose-300"><CheckCircle2 className="size-4" /> Some dashboard sections may be unavailable.</div>
      )}
    </div>
  );
}
