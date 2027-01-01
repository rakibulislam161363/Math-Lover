import BatchesManagement from "../../_component/BatchesManagement";

// Batch data loads in the browser behind the client-side admin session check.
export const instant = false;

export default function AdminBatchesPage() {
  return <BatchesManagement />;
}
