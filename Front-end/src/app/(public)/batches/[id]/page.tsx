import { Suspense } from "react";
import {
  BatchDetails,
  BatchDetailsLoading,
} from "@/components/public/catalog-pages";

export default function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<BatchDetailsLoading />}>
      <ResolvedBatchDetails params={params} />
    </Suspense>
  );
}

async function ResolvedBatchDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <BatchDetails key={id} id={id} />;
}
