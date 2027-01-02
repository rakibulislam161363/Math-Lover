import AssignmentManagement from "../../_component/assignments/AssignmentManagement";

// Assignment data loads in the browser behind the admin session check.
export const instant = false;

export default function AdminAssignmentsPage() {
  return <AssignmentManagement />;
}
