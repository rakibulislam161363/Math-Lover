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
  createdAt: string;
  title: string;
  description: string | null;
  totalMarks: string | number;
  passingMarks: string | number | null;
  durationMinutes: number | null;
  startAt: string | null;
  endAt: string | null;
  isPublished: boolean;
  questions: QuizQuestion[];
  _count?: { attempts: number };
};

export type QuizQuestion = {
  id: string;
  questionText: string;
  questionType: "MCQ" | "TRUE_FALSE";
  marks: string | number;
  sortOrder: number;
  options: { id?: string; optionText: string; isCorrect?: boolean; sortOrder?: number }[];
};

export type QuizInput = {
  title: string;
  description?: string | null;
  totalMarks: number;
  passingMarks: number | null;
  durationMinutes: number | null;
  isPublished: boolean;
  questions: Omit<QuizQuestion, "id">[];
};

export function getBatchQuizzes(batchId: string) {
  return apiClient<ApiResponse<BatchQuiz[]>>(
    `/api/batches/${encodeURIComponent(batchId)}/quizzes`,
  ).then((response) => response.data);
}

export function createBatchQuiz(batchId: string, input: QuizInput) {
  return apiClient<ApiResponse<BatchQuiz>>(`/api/batches/${encodeURIComponent(batchId)}/quizzes`, { method: "POST", body: input }).then((response) => response.data);
}

export function updateQuiz(id: string, input: Partial<QuizInput>) {
  return apiClient<ApiResponse<BatchQuiz>>(`/api/quizzes/${encodeURIComponent(id)}`, { method: "PATCH", body: input }).then((response) => response.data);
}

export function deleteQuiz(id: string) {
  return apiClient<ApiResponse<BatchQuiz>>(`/api/quizzes/${encodeURIComponent(id)}`, { method: "DELETE" }).then((response) => response.data);
}

export function getMyQuizAttempts() {
  return apiClient<ApiResponse<QuizAttempt[]>>("/api/quiz-attempts/me").then(
    (response) => response.data,
  );
}
