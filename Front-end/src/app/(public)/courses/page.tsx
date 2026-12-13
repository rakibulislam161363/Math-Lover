import { Suspense } from "react";
import { CoursesCatalog } from "@/components/public/catalog-pages";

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
        <main className="mx-auto min-h-screen max-w-6xl px-6 py-14 sm:px-10">
          <p className="text-sm text-slate-400">Loading courses...</p>
        </main>
      }
    >
      <FilteredCoursesPage searchParams={searchParams} />
    </Suspense>
  );
}
