import { Suspense } from "react";
import {
  CourseDetails,
  CourseDetailsLoading,
} from "@/components/public/catalog-pages";

export default function CourseDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<CourseDetailsLoading />}>
      <ResolvedCourseDetails params={params} />
    </Suspense>
  );
}

async function ResolvedCourseDetails({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <CourseDetails key={slug} slug={slug} />;
}
