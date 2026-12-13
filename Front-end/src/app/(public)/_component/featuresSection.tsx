"use client";

import {
  ChartNoAxesColumnIncreasing,
  ClipboardCheck,
  MonitorPlay,
  Video,
} from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

const features = [
  {
    title: "Live Classes",
    description: "Join scheduled Google Meet classes",
    icon: Video,
  },
  {
    title: "Recorded Courses",
    description: "Watch anytime, anywhere",
    icon: MonitorPlay,
  },
  {
    title: "Practice Quiz",
    description: "Test your knowledge",
    icon: ClipboardCheck,
  },
  {
    title: "Track Progress",
    description: "See your learning journey",
    icon: ChartNoAxesColumnIncreasing,
  },
];

export default function FeaturesSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-label={t("Learning features")}
      className="relative z-20 mx-auto mt-[20px] w-full max-w-[1180px] px-5 pb-12 sm:px-8 lg:px-10"
    >
      <div className="features-grid">
        {features.map(({ title, description, icon: Icon }, index) => (
          <div
            key={title}
            className="feature-card-enter flex min-h-[86px] flex-col items-center justify-center rounded-xl border border-[#173761] bg-[#06101f]/95 px-3 py-3 text-center shadow-[0_8px_24px_rgba(0,0,0,0.28)] backdrop-blur md:min-h-[80px]"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <Icon
              aria-hidden="true"
              className="mb-2 h-6 w-6 shrink-0 md:h-7 md:w-7"
              style={{ color: "#3785f7" }}
            />
            <h2 className="text-[11px] font-semibold text-slate-100 md:text-[12px]">
              {t(title)}
            </h2>
            <p className="mt-1 max-w-[190px] text-[9px] leading-[12px] text-slate-300 md:text-[10px]">
              {t(description)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
