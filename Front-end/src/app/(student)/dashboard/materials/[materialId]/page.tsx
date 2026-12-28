import MaterialDetailsClient from "../../../_component/materials/MaterialDetailsClient";

export default async function MaterialDetailsPage({
  params,
}: {
  params: Promise<{ materialId: string }>;
}) {
  const { materialId } = await params;
  return <MaterialDetailsClient materialId={materialId} />;
}
