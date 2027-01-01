import { prisma } from "../../lib/prisma";
import {
  EnrollmentStatus,
  UserRole,
} from "../../../generated/prisma/enums";
import {
  BatchCreateInput,
  BatchUpdateInput,
  CourseClassLevel,
  CourseCreateInput,
  CourseUpdateInput,
} from "./courses.interface";
import { HttpError } from "../../utils/httpError";

export const listCourses = async (
  userRole: UserRole,
  classLevel?: CourseClassLevel,
  includeUnpublished = false,
) => {
  const isAdmin = userRole === UserRole.ADMIN;

  return prisma.course.findMany({
    where: {
      isPublished: isAdmin && includeUnpublished ? undefined : true,
      classLevel,
    },
    include: {
      batches: isAdmin
        ? true
        : {
            where: {
              status: "ACTIVE",
              enrollmentOpen: true,
              OR: [{ endDate: null }, { endDate: { gte: new Date() } }],
            },
          },
    },
  });
};

export const listPublicCourses = (classLevel?: CourseClassLevel) =>
  prisma.course.findMany({
    where: { isPublished: true, classLevel },
    include: {
      batches: {
        where: {
          status: "ACTIVE",
          enrollmentOpen: true,
          OR: [{ endDate: null }, { endDate: { gte: new Date() } }],
        },
      },
    },
  });

export const getPublicCourse = (slug: string) =>
  prisma.course.findFirst({
    where: { slug, isPublished: true },
    include: {
      batches: {
        where: {
          status: "ACTIVE",
          enrollmentOpen: true,
          OR: [{ endDate: null }, { endDate: { gte: new Date() } }],
        },
      },
    },
  });

export const listPublicBatches = (courseId?: string) =>
  prisma.batch.findMany({
    where: {
      courseId,
      status: "ACTIVE",
      enrollmentOpen: true,
      OR: [{ endDate: null }, { endDate: { gte: new Date() } }],
      course: { is: { isPublished: true } },
    },
    include: {
      course: true,
      schedules: { where: { isActive: true } },
      _count: {
        select: {
          enrollments: {
            where: { status: EnrollmentStatus.ACTIVE },
          },
        },
      },
    },
  });

export const getPublicBatch = (id: string) =>
  prisma.batch.findFirst({
    where: {
      id,
      status: "ACTIVE",
      enrollmentOpen: true,
      OR: [{ endDate: null }, { endDate: { gte: new Date() } }],
      course: { is: { isPublished: true } },
    },
    include: {
      course: true,
      schedules: { where: { isActive: true } },
    },
  });

export const createCourse = (data: CourseCreateInput) =>
  prisma.course.create({ data });

export const getCourse = async (
  slug: string,
  userRole: UserRole,
) => {
  const isAdmin = userRole === UserRole.ADMIN;

  return prisma.course.findFirst({
    where: {
      slug,
      isPublished: isAdmin ? undefined : true,
    },
    include: {
      batches: isAdmin
        ? true
        : {
            where: {
              status: "ACTIVE",
              enrollmentOpen: true,
              OR: [{ endDate: null }, { endDate: { gte: new Date() } }],
            },
          },
    },
  });
};

export const updateCourse = (id: string, data: CourseUpdateInput) =>
  prisma.course.update({ where: { id }, data });

export const deleteCourse = async (id: string) => {
  const linkedBatches = await prisma.batch.count({ where: { courseId: id } });
  if (linkedBatches > 0) {
    throw new HttpError(
      409,
      `This course still has ${linkedBatches} linked batch${linkedBatches === 1 ? "" : "es"}. Remove or archive those batches before deleting the course.`,
    );
  }
  return prisma.course.delete({ where: { id } });
};

export const listBatches = async (
  courseId: string | undefined,
  userRole: UserRole,
) => {
  const isAdmin = userRole === UserRole.ADMIN;

  return prisma.batch.findMany({
    where: {
      courseId,
      ...(isAdmin
        ? {}
        : {
            status: "ACTIVE",
            enrollmentOpen: true,
            OR: [{ endDate: null }, { endDate: { gte: new Date() } }],
            course: {
              is: { isPublished: true },
            },
          }),
    },
    include: { course: true },
  });
};

export const createBatch = (data: BatchCreateInput) =>
  prisma.batch.create({ data });

export const getBatch = async (
  id: string,
  userId: string,
  userRole: UserRole,
) => {
  const isAdmin = userRole === UserRole.ADMIN;
  if (isAdmin) {
    return prisma.batch.findUnique({
      where: { id },
      include: { course: true, schedules: true, chapters: true },
    });
  }

  const now = new Date();
  const visibilityConditions = [
    {
      status: "ACTIVE" as const,
      enrollmentOpen: true,
      course: {
        is: { isPublished: true },
      },
    },
    {
      enrollments: {
        some: {
          studentId: userId,
          status: {
            in: [EnrollmentStatus.ACTIVE, EnrollmentStatus.COMPLETED],
          },
          OR: [
            { recordedAccessUntil: null },
            { recordedAccessUntil: { gt: now } },
          ],
        },
      },
    },
  ];

  return prisma.batch.findFirst({
    where: {
      id,
      AND: [
        { OR: [{ endDate: null }, { endDate: { gte: now } }] },
        { OR: visibilityConditions },
      ],
    },
    include: {
      course: true,
      schedules: true,
    },
  });
};

export const updateBatch = (id: string, data: BatchUpdateInput) =>
  prisma.batch.update({ where: { id }, data });

export const deleteBatch = (id: string) =>
  prisma.batch.delete({ where: { id } });
