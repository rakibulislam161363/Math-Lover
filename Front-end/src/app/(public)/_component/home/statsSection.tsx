"use client";

import { Heart, Play, Trophy, Users } from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

const stats = [
  {
    value: "10K+",
    label: "Page Students",
    icon: Users,
    color: "#3995ff",
  },
  {
    value: "100+",
    label: "Video Lessons",
    icon: Play,
    color: "#3979ff",
  },
  {
    value: "95%",
    label: "Success Rate",
    icon: Trophy,
    color: "#20bcd8",
  },
  {
    value: "Always With You",
    label: "Our Lifelong Learning",
    icon: Heart,
    color: "#3c8cff",
  },
];

export default function StatsSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-label={t("Learning statistics")}
      className="scroll-reveal mx-auto w-full max-w-[1180px] px-5"
      data-scroll-reveal
    >
      <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-[#16345f] bg-[#071426] sm:grid-cols-4">
        {stats.map(({ value, label, icon: Icon, color }, index) => (
          <div
            key={value}
            className={`feature-card-enter relative flex min-h-[72px] items-center justify-center gap-2 px-2 py-3 sm:min-h-[64px] ${
              index < stats.length - 1
                ? `after:absolute after:right-0 after:top-1/4 after:h-1/2 after:w-px after:bg-[#244266] ${
                    index % 2 === 0
                      ? "after:block"
                      : "after:hidden sm:after:block"
                  }`
                : ""
            }`}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <Icon
              aria-hidden="true"
              className="h-5 w-5 shrink-0 fill-current sm:h-6 sm:w-6"
              style={{ color }}
            />
            <div className="min-w-0">
              <p
                className={`font-extrabold leading-none text-white ${
                  value === "Always With You"
                    ? "text-[8px] sm:text-[10px]"
                    : "text-[11px] sm:text-[13px]"
                }`}
              >
                {t(value)}
              </p>
              <p className="mt-1 truncate text-[7px] leading-none text-slate-400 sm:text-[8px]">
                {t(label)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
