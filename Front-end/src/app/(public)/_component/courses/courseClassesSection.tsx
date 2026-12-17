"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import type { StaticImageData } from "next/image";
import class6Image from "@/assets/course/New folder/class-6.png";
import class7Image from "@/assets/course/New folder/class-7.png";
import class8Image from "@/assets/course/New folder/class-8.png";
import class9Image from "@/assets/course/New folder/class-9.png";
import class10Image from "@/assets/course/New folder/class-10.png";
import { formatClassLevel } from "@/lib/i18n";
import type { PublicCourse } from "@/lib/public-catalog";
import { useLanguage } from "@/providers/language.provider";

const classImages: Record<string, StaticImageData> = {
  CLASS_6: class6Image,
  CLASS_7: class7Image,
  CLASS_8: class8Image,
  CLASS_9: class9Image,
  CLASS_10: class10Image,
};

const classBadges: Record<string, string> = {
  CLASS_6: "bg-blue-600",
  CLASS_7: "bg-emerald-500",
  CLASS_8: "bg-violet-600",
  CLASS_9: "bg-amber-500",
  CLASS_10: "bg-teal-400",
};

function getClassNumber(classLevel: string) {
  const number = Number(classLevel.match(/\d+/)?.[0]);
  return Number.isFinite(number) ? number : Number.MAX_SAFE_INTEGER;
}

export default function CourseClassesSection({
  courses,
  isLoading = false,
}: {
  courses: PublicCourse[];
  isLoading?: boolean;
}) {
  const { language, t } = useLanguage();
  const orderedCourses = [...courses].sort(
    (first, second) =>
      getClassNumber(first.classLevel) - getClassNumber(second.classLevel),
  );

  return (
    <section
      aria-labelledby="course-classes-title"
      className="relative isolate mb-4 overflow-hidden rounded-2xl border border-[#16396d] bg-[#030b1b] px-4 py-8 sm:px-8 sm:py-10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_0%,rgba(16,87,190,0.2),transparent_58%),radial-gradient(circle_at_0%_100%,rgba(20,83,187,0.22),transparent_16%),radial-gradient(circle_at_100%_100%,rgba(20,83,187,0.2),transparent_16%)]"
      />
      <header className="mb-7 text-center sm:mb-8">
        <div className="mx-auto flex max-w-[520px] items-center justify-center gap-4">
          <span aria-hidden="true" className="hidden h-px flex-1 bg-gradient-to-r from-transparent to-[#24549a] sm:block" />
          <span className="inline-flex items-center gap-2 rounded-full border border-[#1c579b] bg-[#0b2244] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-sky-300">
            <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
            {t("Our Courses")}
          </span>
          <span aria-hidden="true" className="hidden h-px flex-1 bg-gradient-to-l from-transparent to-[#24549a] sm:block" />
        </div>
        <h1
          id="course-classes-title"
          className="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl"
        >
          {t("Explore Our Mathematics")}{" "}
          <span className="bg-gradient-to-r from-[#49a4ff] to-[#1682ff] bg-clip-text text-transparent">
            {t("Courses")}
          </span>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-xs leading-5 text-slate-300 sm:text-sm sm:leading-6">
          {t("Choose your class and start learning with MathLover.")}
        </p>
      </header>

      <div
        className="course-landing-grid"
        aria-busy={isLoading}
        aria-live="polite"
      >
        {isLoading ? (
          <>
            <span className="sr-only" role="status">{t("Loading courses...")}</span>
            {Array.from({ length: 5 }, (_, index) => (
              <article
                key={index}
                aria-hidden="true"
                className="flex min-h-[210px] animate-pulse flex-col items-center rounded-xl border border-[#183c72]/70 bg-[#08152b]/80 px-2 py-2 sm:min-h-[220px] sm:px-3 sm:py-3 md:min-h-[240px] lg:min-h-[260px] lg:px-4"
              >
                <span className="h-5 w-14 rounded-full bg-slate-700/70" />
                <span className="my-2 h-20 w-20 rounded-xl bg-slate-700/50 md:h-24 md:w-24 lg:h-28 lg:w-28" />
                <span className="mt-1 h-3 w-3/4 rounded bg-slate-700/70" />
                <span className="mt-2 h-2.5 w-full max-w-[150px] rounded bg-slate-800" />
                <span className="mt-1 h-2.5 w-2/3 max-w-[110px] rounded bg-slate-800" />
                <span className="mt-auto h-7 w-24 rounded-full bg-slate-700/70" />
              </article>
            ))}
          </>
        ) : (
          orderedCourses.map((course, index) => (
            <Link
              key={course.id}
              href={`/courses/${encodeURIComponent(course.slug)}`}
              className="feature-card-enter group flex min-h-[210px] flex-col items-center rounded-xl border border-[#183c72] bg-gradient-to-b from-[#0a1934]/95 to-[#061126]/95 px-2 py-2 text-center shadow-[0_8px_24px_rgba(0,0,0,0.28)] transition-colors hover:border-[#347de3] sm:min-h-[220px] sm:px-3 sm:py-3 md:min-h-[240px] lg:min-h-[260px] lg:px-4"
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <span className={`rounded-full px-2.5 py-0.5 text-[9px] font-bold leading-3 text-white sm:text-[10px] ${classBadges[course.classLevel] ?? "bg-sky-600"}`}>
                {formatClassLevel(course.classLevel, language)}
              </span>
              <span className="relative my-1 h-20 w-20 overflow-hidden md:h-24 md:w-24 lg:h-28 lg:w-28">
                {classImages[course.classLevel] ? (
                  <Image
                    src={classImages[course.classLevel]}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 112px, (min-width: 768px) 96px, 80px"
                    className="object-contain"
                  />
                ) : (
                  <BookOpen aria-hidden="true" className="h-full w-full text-sky-300" />
                )}
              </span>
              <span className="text-[10px] font-bold leading-tight text-white sm:text-[11px] lg:text-[13px]">
                {course.title}
              </span>
              <span className="mt-1 max-w-[180px] text-[9px] leading-[13px] text-slate-300 sm:text-[10px] lg:text-[11px]">
                {course.description || t("Explore lessons and available batches for this course.")}
              </span>
              <span className="mt-auto inline-flex items-center gap-1 rounded-full border border-[#2768bb] bg-[#071b39] px-2.5 py-1 text-[9px] font-semibold text-slate-100 transition-colors group-hover:bg-[#0c2b56] sm:text-[10px]">
                {t("View Details")}
                <ArrowRight aria-hidden="true" className="h-3 w-3" />
              </span>
            </Link>
          ))
        )}
      </div>
    </section>
  );
}
