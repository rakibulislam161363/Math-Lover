"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import targetImage from "@/assets/image_d8121764.png";
import { useLanguage } from "@/providers/language.provider";

export default function PromoSection() {
  const { t } = useLanguage();

  return (
    <section
      aria-labelledby="promo-title"
      className="scroll-reveal mx-auto mt-6 w-full max-w-[1180px] px-5"
      data-scroll-reveal
    >
      <div className="promo-banner relative flex min-h-[78px] items-center gap-3 overflow-hidden rounded-xl border border-[#2a5ca0] bg-[#071426]/45 px-4 py-3 backdrop-blur-sm sm:gap-5 sm:px-6">
        <Image
          src={targetImage}
          alt=""
          aria-hidden="true"
          width={72}
          height={72}
          className="promo-target-float relative z-10 h-12 w-12 shrink-0 object-contain sm:h-16 sm:w-16"
        />

        <div className="relative z-10 min-w-0 flex-1">
          <h2
            id="promo-title"
            className="text-xs font-extrabold leading-tight text-white sm:text-sm"
          >
            {t("Dream Big, Score High!")}
          </h2>
          <p className="mt-1 text-[9px] leading-tight text-slate-300 sm:text-[10px]">
            {t("With MathLover, Mathematics becomes easier and more fun.")}
          </p>
        </div>

        <Link
          href="/courses"
          className="promo-join-button relative z-10 inline-flex h-8 shrink-0 items-center gap-1 rounded-full bg-blue-600 px-3 text-[9px] font-bold text-white shadow-[0_0_16px_rgba(37,99,235,0.45)] transition hover:bg-blue-500 sm:px-4 sm:text-[10px]"
        >
          {t("Join Now")}
          <ArrowRight aria-hidden="true" className="h-3 w-3" />
        </Link>
      </div>
    </section>
  );
}
