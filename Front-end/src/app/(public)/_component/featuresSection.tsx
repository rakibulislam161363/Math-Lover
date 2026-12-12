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
      className="relative z-20 mx-auto mt-0 w-full max-w-[1180px] px-5 pb-12 sm:px-8 lg:px-10"
    >
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {features.map(({ title, description, icon: Icon }) => (
          <div
            key={title}
            className="flex min-h-[76px] flex-col items-center justify-center rounded-xl border border-[#173761] bg-[#06101f]/95 px-2 py-2 text-center shadow-[0_8px_24px_rgba(0,0,0,0.28)] backdrop-blur lg:min-h-[60px] lg:px-3"
          >
            <Icon
              aria-hidden="true"
              className="mb-1 h-4 w-4 shrink-0 lg:h-[18px] lg:w-[18px]"
              style={{ color: "#3785f7" }}
            />
            <h2 className="text-[9px] font-semibold text-slate-100 lg:text-[10px]">
              {t(title)}
            </h2>
            <p className="mt-0.5 max-w-[190px] text-[7px] leading-[9px] text-slate-300 lg:text-[8px]">
              {t(description)}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
