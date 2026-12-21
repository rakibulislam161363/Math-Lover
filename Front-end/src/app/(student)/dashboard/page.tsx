"use client";

import Image from "next/image";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  CircleHelp,
  Compass,
  RefreshCw,
  Sparkles,
  UserRound,
} from "lucide-react";
import studentIllustration from "@/assets/stydent-dashboard/right-side-image.png";
import { getMyEnrollments } from "@/api/enrollment.api";
import { useGetMe } from "@/hooks/auth.hook";
import { useLanguage } from "@/providers/language.provider";

export default function StudentDashboardPage() {
  const { t } = useLanguage();
  const { data: userData } = useGetMe();
  const {
    data: enrollments,
    isPending,
    isError,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["my-enrollments"],
    queryFn: getMyEnrollments,
    retry: false,
  });
  const activeEnrollments =
    enrollments?.filter((enrollment) => enrollment.status === "ACTIVE").length ?? 0;
  const name = userData?.data.user.fullName.trim().split(/\s+/)[0] || t("learner");

  const quickLinks = [
    {
      href: "/dashboard/courses",
      label: "My courses",
      detail: "Review your enrolled learning",
      icon: BookOpen,
      color: "text-blue-300",
      background: "bg-blue-400/10",
    },
    {
      href: "/batches",
      label: "Explore batches",
      detail: "Find a class that fits you",
      icon: Compass,
      color: "text-violet-300",
      background: "bg-violet-400/10",
    },
    {
      href: "/profile",
      label: "My Profile",
      detail: "Keep your details up to date",
      icon: UserRound,
      color: "text-cyan-300",
      background: "bg-cyan-400/10",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-7 sm:py-8">
      <section className="relative isolate min-h-[260px] overflow-hidden rounded-[28px] border border-blue-400/20 bg-[#081b3c] shadow-[0_20px_70px_rgba(0,40,130,0.2)] sm:min-h-[290px]">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_78%_48%,rgba(0,108,255,0.35),transparent_42%),linear-gradient(112deg,#0b1c3b_0%,#07152d_55%,#062777_100%)]" />
        <div className="absolute -right-20 -top-32 -z-10 size-80 rounded-full border border-blue-300/10" />
        <div className="absolute right-8 top-8 -z-10 size-52 rounded-full border border-blue-300/10" />
        <div className="relative z-10 flex min-h-[260px] items-center sm:min-h-[290px]">
          <div className="max-w-xl px-6 py-8 sm:px-9 sm:py-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-blue-200/20 bg-blue-200/[0.08] px-3 py-1.5 text-xs font-medium text-blue-100">
              <Sparkles aria-hidden="true" className="size-3.5 text-cyan-300" />
              {t("Your learning space")}
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t("Welcome back")}, {name}
              <span className="text-blue-300">!</span>
            </h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-blue-100/75 sm:text-base">
              {t("A fresh day is a great time to learn something new.")}
            </p>
            <Link
              href="/batches"
              className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-blue-500 px-4 text-sm font-semibold text-white shadow-lg shadow-blue-950/30 transition hover:bg-blue-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-200"
            >
              {t("Explore batches")}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[55%] sm:block">
            <Image
              src={studentIllustration}
              alt={t("A student studying mathematics")}
              fill
              priority
              sizes="(max-width: 1024px) 50vw, 680px"
              className="object-cover object-[center_38%] opacity-90 [mask-image:linear-gradient(to_right,transparent_0%,black_22%)]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#081b3c] via-transparent to-blue-900/10" />
          </div>
        </div>
      </section>

      <section aria-label={t("Learning overview")} className="mt-5 grid gap-4 sm:grid-cols-3">
        <article className="rounded-2xl border border-white/10 bg-[#0a1427] p-5 shadow-lg shadow-black/10">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-400">{t("Enrolled batches")}</p>
              <p className="mt-3 text-3xl font-bold tracking-tight text-white">
                {isPending ? (
                  <span className="inline-block h-9 w-10 animate-pulse rounded-lg bg-white/10" />
                ) : isError ? (
                  "—"
                ) : (
                  enrollments?.length ?? 0
                )}
              </p>
            </div>
            <span className="flex size-11 items-center justify-center rounded-xl bg-blue-400/10 text-blue-300">
              <BookOpen aria-hidden="true" className="size-5" />
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500">{t("Your current learning enrollments")}</p>
        </article>

        <article className="rounded-2xl border border-white/10 bg-[#0a1427] p-5 shadow-lg shadow-black/10">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-400">{t("Active batches")}</p>
              <p className="mt-3 text-3xl font-bold tracking-tight text-white">
                {isPending ? (
                  <span className="inline-block h-9 w-10 animate-pulse rounded-lg bg-white/10" />
                ) : isError ? (
                  "—"
                ) : (
                  activeEnrollments
                )}
              </p>
            </div>
            <span className="flex size-11 items-center justify-center rounded-xl bg-emerald-400/10 text-emerald-300">
              <CheckCircle2 aria-hidden="true" className="size-5" />
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-500">{t("Ready for your next lesson")}</p>
        </article>

        <Link
          href="/batches"
          className="group rounded-2xl border border-blue-300/15 bg-gradient-to-br from-blue-500/10 to-[#0a1427] p-5 transition hover:border-blue-300/35"
        >
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-400">{t("Keep growing")}</p>
              <p className="mt-3 text-lg font-semibold text-white">{t("Find your next class")}</p>
            </div>
            <span className="flex size-11 items-center justify-center rounded-xl bg-blue-400/10 text-blue-300">
              <ArrowUpRight aria-hidden="true" className="size-5 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
          <p className="mt-3 text-xs text-slate-400">{t("Explore available batches and schedules")}</p>
        </Link>
      </section>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)]">
        <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#0a1427]">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4 sm:px-6">
            <div>
              <h2 className="font-semibold text-white">{t("Your learning")}</h2>
              <p className="mt-1 text-xs text-slate-500">{t("A quick look at your enrollment")}</p>
            </div>
            <span className="flex size-9 items-center justify-center rounded-xl bg-blue-400/10 text-blue-300">
              <BookOpen aria-hidden="true" className="size-[18px]" />
            </span>
          </div>

          <div className="p-5 sm:p-6">
            {isPending ? (
              <div role="status" aria-label={t("Loading your enrollments")} className="space-y-3">
                <span className="block h-4 w-2/5 animate-pulse rounded bg-white/10" />
                <span className="block h-3 w-3/5 animate-pulse rounded bg-white/[0.06]" />
                <span className="block h-10 w-36 animate-pulse rounded-xl bg-white/[0.06]" />
              </div>
            ) : isError ? (
              <div className="rounded-xl border border-rose-300/15 bg-rose-300/[0.05] p-4">
                <p role="alert" className="text-sm font-medium text-rose-200">
                  {t("Could not load your enrollments.")}
                </p>
                <button
                  type="button"
                  onClick={() => void refetch()}
                  disabled={isFetching}
                  className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg border border-rose-200/20 px-3 text-xs font-semibold text-rose-100 transition hover:bg-rose-200/10 disabled:opacity-60"
                >
                  <RefreshCw aria-hidden="true" className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
                  {t("Try again")}
                </button>
              </div>
            ) : enrollments?.length ? (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-lg font-semibold text-white">
                    {t("You’re enrolled in {{count}} batch(es).").replace(
                      "{{count}}",
                      String(enrollments.length),
                    )}
                  </p>
                  <p className="mt-1 max-w-lg text-sm leading-6 text-slate-400">
                    {t("Open your courses to review your learning access and class details.")}
                  </p>
                </div>
                <Link
                  href="/dashboard/courses"
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm font-semibold text-slate-100 transition hover:bg-white/[0.08]"
                >
                  {t("View courses")}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            ) : (
              <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-blue-400/10 text-blue-300">
                  <Sparkles aria-hidden="true" className="size-6" />
                </span>
                <div className="flex-1">
                  <p className="font-semibold text-white">{t("Your next chapter starts here")}</p>
                  <p className="mt-1 max-w-lg text-sm leading-6 text-slate-400">
                    {t("You haven’t joined a batch yet. Explore the available classes to get started.")}
                  </p>
                </div>
                <Link
                  href="/batches"
                  className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-500 px-4 text-sm font-semibold text-white transition hover:bg-blue-400"
                >
                  {t("Browse batches")}
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#0a1427] p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-violet-400/10 text-violet-300">
              <Sparkles aria-hidden="true" className="size-5" />
            </span>
            <div>
              <h2 className="font-semibold text-white">{t("Quick links")}</h2>
              <p className="mt-1 text-xs text-slate-500">{t("Jump back into your learning space")}</p>
            </div>
          </div>
          <div className="mt-4 space-y-2">
            {quickLinks.map(({ href, label, detail, icon: Icon, color, background }) => (
              <Link
                key={href}
                href={href}
                className="group flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 transition hover:border-white/15 hover:bg-white/[0.05]"
              >
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${background} ${color}`}>
                  <Icon aria-hidden="true" className="size-[18px]" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium text-slate-100">{t(label)}</span>
                  <span className="mt-0.5 block truncate text-xs text-slate-500">{t(detail)}</span>
                </span>
                <ArrowUpRight aria-hidden="true" className="size-4 text-slate-500 transition group-hover:text-white" />
              </Link>
            ))}
          </div>
          <Link
            href="/contact"
            className="mt-3 inline-flex items-center gap-2 px-1 text-xs font-medium text-slate-400 transition hover:text-blue-200"
          >
            <CircleHelp aria-hidden="true" className="size-4" />
            {t("Need help? Contact us")}
          </Link>
        </section>
      </div>
    </div>
  );
}
