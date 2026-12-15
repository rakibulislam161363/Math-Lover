"use client";

import Image from "next/image";
import contactImage from "@/assets/contract/contract-right.png";
import { useLanguage } from "@/providers/language.provider";

export default function ContactHeroSection() {
  const { language, t } = useLanguage();

  return (
    <section
      aria-labelledby="contact-title"
      className="relative isolate overflow-hidden border-b border-white/10 bg-[#040c1b]"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_68%_48%,rgba(0,83,255,0.28),transparent_38%),linear-gradient(90deg,#040c1b_0%,rgba(4,12,27,0.96)_38%,rgba(4,12,27,0.2)_100%)]"
      />
      <div className="relative z-10 mx-auto grid w-full max-w-[1180px] items-center gap-3 px-5 py-7 sm:px-8 sm:py-9 lg:min-h-[250px] lg:grid-cols-[0.9fr_1.1fr] lg:px-10 lg:py-0">
        <div className="relative z-10 max-w-[510px]">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/20 bg-amber-400/15 px-2.5 py-1 text-[10px] font-semibold text-amber-100">
            <span aria-hidden="true">✦</span>
            {t("Get in Touch")}
          </p>
          <h1
            id="contact-title"
            className="mt-2 text-[38px] font-black leading-none tracking-tight text-white sm:text-[48px]"
          >
            {language === "en" ? (
              <>
                Contact <span className="text-[#1769ff]">Us</span>
              </>
            ) : (
              t("Contact Us")
            )}
          </h1>
          <h2 className="mt-3 text-xs font-bold text-slate-100 sm:text-sm">
            {t("Have any questions? We're here to help you!")}
          </h2>
          <p className="mt-1.5 max-w-[440px] text-[10px] leading-4 text-slate-300 sm:text-xs">
            {t(
              "Feel free to reach out to us. We'll get back to you as soon as possible.",
            )}
          </p>
        </div>

        <div className="relative mx-auto flex h-[170px] w-full max-w-[520px] items-end justify-center sm:h-[210px] lg:h-[250px]">
          <Image
            src={contactImage}
            alt={t("A student ready to help with your questions")}
            priority
            sizes="(max-width: 1024px) 100vw, 560px"
            className="h-full w-full object-contain object-bottom"
          />
        </div>
      </div>
    </section>
  );
}
