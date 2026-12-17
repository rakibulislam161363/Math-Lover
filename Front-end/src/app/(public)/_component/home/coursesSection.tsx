"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import class6Image from "@/assets/course/New folder/class-6.png";
import class7Image from "@/assets/course/New folder/class-7.png";
import class8Image from "@/assets/course/New folder/class-8.png";
import class9Image from "@/assets/course/New folder/class-9.png";
import class10Image from "@/assets/course/New folder/class-10.png";
import { formatClassLevel } from "@/lib/i18n";
import { useLanguage } from "@/providers/language.provider";

const classCourses = [
  {
    classLevel: "CLASS_6",
    title: "Class 6 Mathematics",
    description: "Build a strong foundation in Mathematics.",
    image: class6Image,
    badge: "bg-blue-600",
  },
  {
    classLevel: "CLASS_7",
    title: "Class 7 Mathematics",
    description: "Explore new concepts with easy methods.",
    image: class7Image,
    badge: "bg-emerald-500",
  },
  {
    classLevel: "CLASS_8",
    title: "Class 8 Mathematics",
    description: "Learn with practice and confidence.",
    image: class8Image,
    badge: "bg-violet-600",
  },
  {
    classLevel: "CLASS_9",
    title: "Class 9 Mathematics",
    description: "Go deeper into advanced topics.",
    image: class9Image,
    badge: "bg-amber-500",
  },
  {
    classLevel: "CLASS_10",
    title: "Class 10 Mathematics",
    description: "Prepare for your final exams.",
    image: class10Image,
    badge: "bg-teal-400",
  },
];

export default function CoursesSection() {
  const { language, t } = useLanguage();

  return (
    <section
      aria-labelledby="class-courses-title"
      className="scroll-reveal relative isolate overflow-hidden border-y border-[#16396d] bg-[#030b1b]"
      data-scroll-reveal
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(16,87,190,0.2),transparent_58%),radial-gradient(circle_at_0%_100%,rgba(20,83,187,0.22),transparent_16%),radial-gradient(circle_at_100%_100%,rgba(20,83,187,0.2),transparent_16%)]"
      />
      <div className="mx-auto max-w-[1180px] px-5 py-5 sm:px-8 sm:py-6 lg:px-10">
        <header className="mb-4 text-center sm:mb-5">
          <div className="mx-auto flex max-w-[440px] items-center justify-center gap-3">
            <span aria-hidden="true" className="hidden h-px flex-1 bg-gradient-to-r from-transparent to-[#24549a] sm:block" />
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#1c579b] bg-[#0b2244] px-2.5 py-1 text-[9px] font-semibold text-sky-300">
              <BookOpen aria-hidden="true" className="h-3 w-3" />
              {t("Our Courses")}
            </span>
            <span aria-hidden="true" className="hidden h-px flex-1 bg-gradient-to-l from-transparent to-[#24549a] sm:block" />
          </div>
          <h2
            id="class-courses-title"
            className="mt-1 text-lg font-bold leading-tight text-white sm:text-xl"
          >
            {t("Explore Our Mathematics")}{" "}
            <span className="text-[#1682ff]">{t("Courses")}</span>
          </h2>
          <p className="mt-0.5 text-[10px] leading-4 text-slate-300 sm:text-xs">
            {t("Choose your class and start learning with MathLover.")}
          </p>
        </header>

        <div className="course-grade-grid">
          {classCourses.map(({ classLevel, title, description, image, badge }, index) => (
            <Link
              key={classLevel}
              href={`/courses?classLevel=${classLevel}`}
              className="feature-card-enter group flex min-h-[138px] flex-col items-center rounded-xl border border-[#183c72] bg-gradient-to-b from-[#0a1934]/95 to-[#061126]/95 px-1.5 py-1.5 text-center shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-colors hover:border-[#347de3] sm:min-h-[145px] sm:px-2"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold leading-3 text-white ${badge}`}>
                {formatClassLevel(classLevel, language)}
              </span>
              <span className="relative my-0.5 h-12 w-12 overflow-hidden sm:h-14 sm:w-14">
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="56px"
                  className="object-contain"
                />
              </span>
              <span className="text-[9px] font-bold leading-tight text-white sm:text-[10px]">
                {t(title)}
              </span>
              <span className="mt-0.5 max-w-[150px] text-[8px] leading-[11px] text-slate-300 sm:text-[9px]">
                {t(description)}
              </span>
              <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-[#2768bb] bg-[#071b39] px-2 py-0.5 text-[8px] font-semibold text-slate-100 transition-colors group-hover:bg-[#0c2b56]">
                {t("View Details")}
                <ArrowRight aria-hidden="true" className="h-3 w-3" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
