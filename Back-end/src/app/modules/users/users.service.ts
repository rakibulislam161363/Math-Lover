import type { UploadApiResponse } from "cloudinary";
import { prisma } from "../../lib/prisma";
import { cloudinary } from "../../lib/cloudinary";
import { StudentProfileInput } from "./users.interface";
import { HttpError } from "../../utils/httpError";

export const getStudentProfile = (userId: string) =>
  prisma.studentProfile.findUnique({ where: { userId } });

export const deactivateStudent = async (userId: string) =>
  prisma.$transaction(async (tx) => {
    const student = await tx.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, isActive: true },
    });
    if (!student || student.role !== "STUDENT") {
      throw new HttpError(404, "Student not found.");
    }
    if (!student.isActive) {
      return { id: student.id, isActive: false };
    }
    await tx.refreshSession.deleteMany({ where: { userId } });
    return tx.user.update({
      where: { id: userId },
      data: { isActive: false },
      select: { id: true, isActive: true },
    });
  });

export const upsertStudentProfile = (
  userId: string,
  input: StudentProfileInput,
) =>
  prisma.studentProfile.upsert({
    where: { userId },
    create: {
      userId,
      classLevel: input.classLevel,
      schoolName: input.schoolName,
      guardianName: input.guardianName,
      guardianPhone: input.guardianPhone,
    },
    update: {
      classLevel: input.classLevel,
      schoolName: input.schoolName,
      guardianName: input.guardianName,
      guardianPhone: input.guardianPhone,
    },
  });

export async function updateAvatar(userId: string, file: Express.Multer.File) {
  const uploaded = await new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "math-lover/student-avatars",
        public_id: userId,
        overwrite: true,
        invalidate: true,
        resource_type: "image",
        transformation: [
          { width: 512, height: 512, crop: "fill", gravity: "face" },
          { quality: "auto", fetch_format: "auto" },
        ],
      },
      (error, result) => {
        if (error || !result) {
          reject(error ?? new Error("Cloudinary did not return an uploaded image."));
          return;
        }
        resolve(result);
      },
    );
    stream.end(file.buffer);
  });

  return prisma.user.update({
    where: { id: userId },
    data: { avatarUrl: uploaded.secure_url },
    select: { id: true, fullName: true, email: true, avatarUrl: true },
  });
}
