"use client";

import Image from "next/image";
import studentIllustration from "@/assets/stydent-dashboard/right-side-image.png";
import { useLanguage } from "@/providers/language.provider";

type DashboardHeroProps = {
  name: string;
  isPending: boolean;
  classLevel?: string;
  batchTitle?: string;
};

export default function DashboardHero({
  name,
  isPending,
  classLevel,
  batchTitle,
}: DashboardHeroProps) {
  const { t } = useLanguage();

  return (
    <section className="relative isolate min-h-[220px] overflow-hidden rounded-3xl border border-blue-400/20 bg-[#0B1730] shadow-[0_18px_60px_rgba(37,99,235,0.12)]">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_82%_55%,rgba(56,189,248,0.28),transparent_27%),linear-gradient(112deg,#0B1730_0%,#111C33_58%,#2563EB_150%)]" />
      <div className="relative z-10 flex min-h-[220px] items-center px-5 py-7 sm:px-8 lg:px-10">
        <div className="w-full max-w-[58%] md:max-w-[54%] lg:max-w-xl">
          {isPending ? (
            <span className="block h-5 w-32 animate-pulse rounded-md bg-white/10" />
          ) : (
            <p className="text-[13px] font-semibold text-slate-200 sm:text-sm">
              {t("Welcome back")},
            </p>
          )}
          {isPending ? (
            <span className="mt-2 block h-11 w-64 max-w-full animate-pulse rounded-lg bg-blue-400/10" />
          ) : (
            <h1 className="mt-1 text-[30px] leading-tight font-bold tracking-tight text-[#5B9DFF] sm:text-[38px] lg:text-[42px]">
              {name}
            </h1>
          )}
          <p className="mt-2 text-xs font-medium leading-5 text-slate-300 sm:text-sm">
            {isPending ? (
              <span className="block h-4 w-72 max-w-full animate-pulse rounded-md bg-slate-300/10" />
            ) : (
              t("Ready to learn and achieve your goals with MathLover")
            )}
          </p>

          {isPending ? (
            <div className="mt-5 flex gap-2">
              <span className="h-7 w-16 animate-pulse rounded-md bg-blue-300/10" />
              <span className="h-7 w-28 animate-pulse rounded-md bg-blue-300/10" />
            </div>
          ) : (classLevel || batchTitle) && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              {classLevel && (
                <span className="inline-flex h-7 items-center rounded-md border border-blue-300/10 bg-[#132A55] px-3 text-[11px] font-semibold text-slate-100 sm:text-xs">
                  {t(classLevel)}
                </span>
              )}
              {batchTitle && (
                <span className="inline-flex h-7 items-center rounded-md border border-blue-300/10 bg-[#132A55] px-3 text-[11px] font-semibold text-slate-100 sm:text-xs">
                  {t("Active Batch")}: {batchTitle}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] md:block">
          <Image
            src={studentIllustration}
            alt=""
            fill
            priority
            sizes="700px"
            className="object-contain object-right-bottom"
          />
        </div>
      </div>
    </section>
  );
}