import CourseManagement from "../../_component/course/CourseManagement";

// Course management loads protected data and handles mutations in the browser.
export const instant = false;

export default function AdminCoursesPage() {
  return <CourseManagement />;
}
