"use client";

import { BarChart3, BookOpen, CalendarDays, ClipboardCheck } from "lucide-react";

type DashboardStatsProps = {
  activeCourses: number;
  upcomingClasses: number;
  pendingTasks: number;
  learningProgress: number | null;
  coursesPending: boolean;
  sessionsPending: boolean;
  tasksPending: boolean;
  progressPending: boolean;
};

function StatItem({
  icon: Icon,
  value,
  label,
  accent,
  isPending,
}: {
  icon: typeof BookOpen;
  value: string | number;
  label: string;
  accent: string;
  isPending: boolean;
}) {
  return (
    <article className="flex min-h-[72px] items-center gap-3 rounded-2xl border border-[#1E3A8A]/55 bg-[#0B1730] px-4 py-3 shadow-[0_14px_40px_rgba(2,8,23,0.16)] sm:min-h-[82px] sm:gap-4 sm:px-5">
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${isPending ? "animate-pulse bg-white/[0.07]" : `bg-blue-500/10 ${accent}`}`}>
        {!isPending && <Icon aria-hidden="true" className="size-5" />}
      </span>
      <div className="min-w-0">
        {isPending ? (
          <>
            <span className="block h-6 w-12 animate-pulse rounded-md bg-white/[0.08]" />
            <span className="mt-2 block h-3 w-24 max-w-full animate-pulse rounded-md bg-slate-300/10" />
          </>
        ) : (
          <>
            <p className="text-xl font-bold leading-none text-white sm:text-2xl">{value}</p>
            <p className="mt-1.5 truncate text-[11px] font-medium text-slate-400 sm:text-xs">{label}</p>
          </>
        )}
      </div>
    </article>
  );
}

export default function DashboardStats({
  activeCourses,
  upcomingClasses,
  pendingTasks,
  learningProgress,
  coursesPending,
  sessionsPending,
  tasksPending,
  progressPending,
}: DashboardStatsProps) {
  return (
    <section aria-label="Learning overview" className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <StatItem
        icon={BookOpen}
        value={activeCourses}
        label="Active Courses"
        accent="text-blue-300"
        isPending={coursesPending}
      />
      <StatItem
        icon={CalendarDays}
        value={upcomingClasses}
        label="Upcoming Classes"
        accent="text-violet-300"
        isPending={sessionsPending}
      />
      <StatItem
        icon={ClipboardCheck}
        value={pendingTasks}
        label="Pending Tasks"
        accent="text-sky-300"
        isPending={tasksPending}
      />
      <StatItem
        icon={BarChart3}
        value={learningProgress === null ? "—" : `${learningProgress}%`}
        label="Learning Progress"
        accent="text-emerald-300"
        isPending={progressPending}
      />
    </section>
  );
}
