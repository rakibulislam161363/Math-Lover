import StudentManagementClient from "../../_component/student/StudentManagementClient";

// Student management loads its protected data in the browser.
export const instant = false;

export default function AdminStudentsPage() {
  return <StudentManagementClient />;
}
