import QuizManagement from "../../_component/quizzes/QuizManagement";

// Quiz data loads in the browser behind the admin session check.
export const instant = false;

export default function AdminQuizzesPage() {
  return <QuizManagement />;
}
