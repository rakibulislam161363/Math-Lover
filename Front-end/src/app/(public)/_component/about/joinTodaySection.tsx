"use client";

import Image from "next/image";
import cupImage from "@/assets/about/cup.png";
import { useLanguage } from "@/providers/language.provider";

export default function JoinTodaySection() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="join-today-title"
      className="mx-auto w-full max-w-[1180px] px-5 sm:px-8 lg:px-10"
    >
      <div className="relative flex min-h-[76px] items-center gap-3 overflow-hidden rounded-xl border border-[#2362ce] bg-gradient-to-r from-[#0645b5] via-[#08275f] to-[#06142f] px-3 py-2 shadow-[inset_0_0_24px_rgba(32,105,255,0.2)] sm:gap-5 sm:px-6">
        <Image
          src={cupImage}
          alt=""
          aria-hidden="true"
          width={72}
          height={72}
          className="relative z-10 h-12 w-12 shrink-0 object-contain sm:h-16 sm:w-16"
        />

        <div className="relative z-10 min-w-0 flex-1 text-center sm:pr-16">
          <h2
            id="join-today-title"
            className="text-xs font-extrabold leading-tight text-white sm:text-sm"
          >
            {t("Join MathLover Today!")}
          </h2>
          <p className="mt-1 text-[9px] leading-tight text-slate-200 sm:text-[10px]">
            {t("Take the first step towards a better mathematics journey.")}
          </p>
        </div>

        <span
          aria-hidden="true"
          className="absolute right-5 top-0 h-4 w-px rotate-45 bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
        />
        <span
          aria-hidden="true"
          className="absolute right-3 top-2 h-3 w-px rotate-[65deg] bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"
        />
      </div>
    </section>
  );
}
