import { Suspense } from "react";
import { BatchDetails } from "@/components/public/catalog-pages";
import LocalizedLoading from "@/components/ui/localized-loading";

export default function BatchDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<LocalizedLoading message="Loading batch details..." />}>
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
