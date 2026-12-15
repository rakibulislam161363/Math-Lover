"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
} from "lucide-react";
import class6Image from "@/assets/course/class6.png";
import class7Image from "@/assets/course/class7.png";
import class8Image from "@/assets/course/class8.png";
import class9Image from "@/assets/course/class9.png";
import class10Image from "@/assets/course/class10.png";
import { formatClassLevel } from "@/lib/i18n";
import { useLanguage } from "@/providers/language.provider";

const classCourses = [
  {
    classLevel: "CLASS_6",
    image: class6Image,
    background: "#0d1d45",
    border: "#294b98",
    action: "#102858",
  },
  {
    classLevel: "CLASS_7",
    image: class7Image,
    background: "#1e1d13",
    border: "#564a1a",
    action: "#302b13",
  },
  {
    classLevel: "CLASS_8",
    image: class8Image,
    background: "#1c152d",
    border: "#523960",
    action: "#2b2041",
  },
  {
    classLevel: "CLASS_9",
    image: class9Image,
    background: "#041f2b",
    border: "#18515f",
    action: "#0b3440",
  },
  {
    classLevel: "CLASS_10",
    image: class10Image,
    background: "#1e1813",
    border: "#563f27",
    action: "#30251a",
  },
];

export default function CoursesSection() {
  const { language, t } = useLanguage();

  return (
    <section
      aria-labelledby="class-courses-title"
      className="scroll-reveal border-y border-white/10 bg-[#040c18]/70"
      data-scroll-reveal
    >
      <div className="course-section-layout mx-auto max-w-[1180px] px-5 py-5 sm:px-8 lg:px-10">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-300">
            {t("Our Courses")}
          </p>
          <h2
            id="class-courses-title"
            className="mt-1 text-lg font-bold leading-tight text-white sm:text-xl"
          >
            {t("Math Classes for Grades 6–10")}
          </h2>
          <p className="mt-2 text-xs leading-5 text-slate-400">
            {t("Choose your class and start learning with expert guidance.")}
          </p>
          <Link
            href="/courses"
            className="mt-3 inline-flex items-center gap-1 rounded-full bg-[#3785f7] px-3 py-1.5 text-[10px] font-semibold text-white transition-colors hover:bg-[#5d9afa]"
          >
            {t("View All Courses")}
            <ArrowRight aria-hidden="true" className="h-3 w-3" />
          </Link>
        </div>

        <div className="course-grade-grid">
          {classCourses.map(({ classLevel, image, background, border, action }, index) => (
            <Link
              key={classLevel}
              href={`/courses?classLevel=${classLevel}`}
              className="feature-card-enter group flex min-h-[150px] flex-col items-center justify-between gap-1 rounded-xl border px-2 py-4 text-center shadow-[0_8px_24px_rgba(0,0,0,0.2)] transition-colors"
              style={{
                animationDelay: `${index * 100}ms`,
                backgroundColor: background,
                borderColor: border,
                backgroundImage: "linear-gradient(145deg, rgba(255,255,255,0.035), rgba(0,0,0,0.08))",
              }}
            >
              <span className="text-[12px] font-bold leading-tight text-white sm:text-[13px]">
                {formatClassLevel(classLevel, language)}
              </span>
              <span className="relative h-12 w-12 overflow-hidden">
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="48px"
                  unoptimized
                  className="object-contain"
                />
              </span>
              <span
                className="inline-flex min-w-[100px] max-w-full shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border px-2 py-1.5 text-[10px] font-bold text-slate-100 transition-all group-hover:text-white sm:text-[11px]"
                style={{
                  backgroundColor: action,
                  borderColor: border,
                }}
              >
                {t("Explore Now")}
                <ArrowRight aria-hidden="true" className="h-3 w-3 shrink-0" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
