import { Suspense } from "react";
import { CoursesCatalog } from "@/components/public/catalog-pages";
import CourseClassesSection from "../_component/courses/courseClassesSection";

const validClassLevels = new Set([
  "CLASS_6",
  "CLASS_7",
  "CLASS_8",
  "CLASS_9",
  "CLASS_10",
]);

async function FilteredCoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ classLevel?: string | string[] }>;
}) {
  const { classLevel } = await searchParams;
  const initialClassLevel =
    typeof classLevel === "string" && validClassLevels.has(classLevel)
      ? classLevel
      : "";

  return (
    <CoursesCatalog
      key={initialClassLevel}
      initialClassLevel={initialClassLevel}
    />
  );
}

export default function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ classLevel?: string | string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl px-6 pt-10 pb-4 sm:px-10 sm:pt-12 sm:pb-6">
          <CourseClassesSection courses={[]} isLoading />
        </main>
      }
    >
      <FilteredCoursesPage searchParams={searchParams} />
    </Suspense>
  );
}
