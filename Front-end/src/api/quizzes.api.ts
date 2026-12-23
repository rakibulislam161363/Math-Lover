import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  data: T;
};

export type QuizAttempt = {
  id: string;
  quizId: string;
  score: string | number | null;
  startedAt: string;
  submittedAt: string | null;
  status: string;
  quiz: {
    id: string;
    title: string;
    totalMarks: string | number;
  };
};

export function getMyQuizAttempts() {
  return apiClient<ApiResponse<QuizAttempt[]>>("/api/quiz-attempts/me").then(
    (response) => response.data,
  );
}
