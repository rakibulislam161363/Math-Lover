import RecordedClassesManagement from "../../_component/recorded-classes/RecordedClassesManagement";

// Recorded class data loads in the browser behind the admin session check.
export const instant = false;

export default function AdminRecordedClassesPage() {
  return <RecordedClassesManagement />;
}
