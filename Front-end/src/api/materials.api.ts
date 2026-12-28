import apiClient from "@/lib/apiClient";

type ApiResponse<T> = {
  data: T;
};

export type MaterialFileType = "PDF" | "IMAGE" | "LINK" | "OTHER";

export type StudyMaterial = {
  id: string;
  batchId: string;
  chapterId: string | null;
  title: string;
  description: string | null;
  fileUrl: string;
  fileType: MaterialFileType;
  isPublished: boolean;
  createdAt: string;
  chapter: { id: string; title: string } | null;
};

export type MaterialDetails = StudyMaterial & {
  chapter: { id: string; title: string; isPublished: boolean } | null;
  batch: {
    id: string;
    title: string;
    endDate: string | null;
    course: { title: string; classLevel: string };
  };
};

export function getBatchMaterials(batchId: string) {
  return apiClient<ApiResponse<StudyMaterial[]>>(
    `/api/batches/${encodeURIComponent(batchId)}/materials`,
  ).then((response) => response.data);
}

export function getMaterial(materialId: string) {
  return apiClient<ApiResponse<MaterialDetails>>(
    `/api/materials/${encodeURIComponent(materialId)}`,
  ).then((response) => response.data);
}
