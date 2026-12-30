import type { UploadApiResponse } from "cloudinary";
import { prisma } from "../../lib/prisma";
import { cloudinary } from "../../lib/cloudinary";
import { StudentProfileInput } from "./users.interface";

export const getStudentProfile = (userId: string) =>
  prisma.studentProfile.findUnique({ where: { userId } });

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
