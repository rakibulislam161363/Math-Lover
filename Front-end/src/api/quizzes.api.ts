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

export type BatchQuiz = {
  id: string;
  batchId: string;
  title: string;
  description: string | null;
  totalMarks: string | number;
  durationMinutes: number | null;
  startAt: string | null;
  endAt: string | null;
  isPublished: boolean;
  questions: { id: string }[];
};

export function getBatchQuizzes(batchId: string) {
  return apiClient<ApiResponse<BatchQuiz[]>>(
    `/api/batches/${encodeURIComponent(batchId)}/quizzes`,
  ).then((response) => response.data);
}

export function getMyQuizAttempts() {
  return apiClient<ApiResponse<QuizAttempt[]>>("/api/quiz-attempts/me").then(
    (response) => response.data,
  );
}
