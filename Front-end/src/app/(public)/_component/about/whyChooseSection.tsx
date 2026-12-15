"use client";

import {
  ChartNoAxesColumnIncreasing,
  ClipboardCheck,
  Play,
  Video,
} from "lucide-react";
import { useLanguage } from "@/providers/language.provider";

const reasons = [
  {
    title: "Live Classes",
    description: "Join scheduled Google Meet classes",
    icon: Play,
    iconSizeClass: "h-3.5 w-3.5",
    iconClass: "translate-x-px fill-white text-white",
    iconContainerClass:
      "rounded-full bg-[#3785f7] shadow-[0_0_8px_rgba(55,133,247,0.5)]",
  },
  {
    title: "Recorded Courses",
    description: "Watch anytime, anywhere",
    icon: Video,
    iconSizeClass: "h-6 w-6",
    iconClass: "",
    iconContainerClass: "",
  },
  {
    title: "Practice Quiz",
    description: "Test your knowledge",
    icon: ClipboardCheck,
    iconSizeClass: "h-6 w-6",
    iconClass:
      "[&>path:last-child]:fill-none [&>path:last-child]:stroke-[#06101f]",
    iconContainerClass: "",
  },
  {
    title: "Track Progress",
    description: "See your learning journey",
    icon: ChartNoAxesColumnIncreasing,
    iconSizeClass: "h-6 w-6",
    iconClass: "",
    iconContainerClass: "",
  },
];

export default function WhyChooseSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="why-choose-title"
      className="mx-auto w-full max-w-[1180px] px-5 pb-10 sm:px-8 lg:px-10"
    >
      <div className="mb-3 flex items-center justify-center gap-4">
        <span
          aria-hidden="true"
          className="h-px w-10 bg-gradient-to-r from-transparent to-[#31517a]"
        />
        <h2
          id="why-choose-title"
          className="text-center text-sm font-bold text-white sm:text-base"
        >
          {t("Why Choose")} <span className="text-[#3785f7]">MathLover?</span>
        </h2>
        <span
          aria-hidden="true"
          className="h-px w-10 bg-gradient-to-l from-transparent to-[#31517a]"
        />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {reasons.map(
          ({
            title,
            description,
            icon: Icon,
            iconSizeClass,
            iconClass,
            iconContainerClass,
          }) => (
          <article
            key={title}
            className="flex min-h-[78px] flex-col items-center justify-center rounded-xl border border-[#173761] bg-[#06101f]/95 px-2 py-2 text-center shadow-[0_8px_24px_rgba(0,0,0,0.28)]"
          >
            <span
              aria-hidden="true"
              className={`mb-1 flex h-6 w-6 shrink-0 items-center justify-center ${iconContainerClass}`}
            >
              <Icon
                className={`${iconSizeClass} shrink-0 fill-[#3785f7] text-[#3785f7] drop-shadow-[0_0_5px_rgba(55,133,247,0.5)] ${iconClass}`}
              />
            </span>
            <h3 className="text-[10px] font-semibold text-slate-100 sm:text-[11px]">
              {t(title)}
            </h3>
            <p className="mt-0.5 text-[8px] leading-[11px] text-slate-300 sm:text-[9px]">
              {t(description)}
            </p>
          </article>
          ),
        )}
      </div>
    </section>
  );
}
