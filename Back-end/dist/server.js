var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/app.ts
import express from "express";
import cors from "cors";

// src/app/config/index.ts
import dotenv from "dotenv";
import path from "path";
dotenv.config({ path: path.join(process.cwd(), ".env") });
var config = {
  port: Number(process.env.PORT ?? 5e3),
  appUrl: process.env.APP_URL ?? process.env.FRONTEND_URL,
  jwtSecret: process.env.JWT_SECRET,
  google_client_id: process.env.GOOGLE_CLIENT_ID,
  redis_user: process.env.REDIS_USER,
  redis_password: process.env.REDIS_PASSWORD,
  redis_host: process.env.REDIS_HOST,
  redis_port: process.env.REDIS_PORT,
  smtp_user: process.env.SMTP_USER,
  smtp_password: process.env.SMTP_PASSWORD,
  email_sender: process.env.EMAIL_SENDER,
  bkashPraNumber: process.env.BKASH_PRA_NUMBER?.trim(),
  bkashQrCodeUrl: process.env.BKASH_QR_CODE_URL?.trim()
};
var config_default = config;

// src/app.ts
import cookieParser from "cookie-parser";

// src/app/middleware/globalErrorHandler.ts
import httpStatus from "http-status";

// src/generated/prisma/client.ts
import * as path2 from "path";
import { fileURLToPath } from "url";

// src/generated/prisma/internal/class.ts
import * as runtime from "@prisma/client/runtime/client";
var config2 = {
  "previewFeatures": [],
  "clientVersion": "7.10.1",
  "engineVersion": "d1b3f377ca835d73fd50954a5e22128b9ebdd6b8",
  "activeProvider": "postgresql",
  "inlineSchema": 'model AccessAuditLog {\n  id           String       @id @default(uuid()) @db.Uuid\n  enrollmentId String       @db.Uuid\n  adminId      String       @db.Uuid\n  accessType   AccessType\n  action       AccessAction\n  reason       String?\n  createdAt    DateTime     @default(now())\n\n  enrollment Enrollment @relation(fields: [enrollmentId], references: [id], onDelete: Restrict)\n  admin      User       @relation("AccessLogAdmin", fields: [adminId], references: [id], onDelete: Restrict)\n\n  @@index([enrollmentId, createdAt])\n  @@index([adminId, createdAt])\n}\n\nmodel Assignment {\n  id            String    @id @default(uuid()) @db.Uuid\n  batchId       String    @db.Uuid\n  title         String\n  instructions  String\n  totalMarks    Decimal   @db.Decimal(8, 2)\n  dueAt         DateTime?\n  attachmentUrl String?\n  isPublished   Boolean   @default(false)\n  createdAt     DateTime  @default(now())\n  updatedAt     DateTime  @updatedAt\n\n  batch       Batch                  @relation(fields: [batchId], references: [id], onDelete: Cascade)\n  submissions AssignmentSubmission[]\n\n  @@index([batchId, isPublished, dueAt])\n}\n\nmodel AssignmentSubmission {\n  id           String           @id @default(uuid()) @db.Uuid\n  assignmentId String           @db.Uuid\n  studentId    String           @db.Uuid\n  answerText   String?\n  fileUrl      String?\n  marks        Decimal?         @db.Decimal(8, 2)\n  feedback     String?\n  status       SubmissionStatus @default(SUBMITTED)\n  submittedAt  DateTime         @default(now())\n  reviewedAt   DateTime?\n  reviewedBy   String?          @db.Uuid\n  createdAt    DateTime         @default(now())\n  updatedAt    DateTime         @updatedAt\n\n  assignment Assignment @relation(fields: [assignmentId], references: [id], onDelete: Cascade)\n  student    User       @relation(fields: [studentId], references: [id], onDelete: Restrict)\n  reviewer   User?      @relation("SubmissionReviewer", fields: [reviewedBy], references: [id], onDelete: SetNull)\n\n  @@unique([assignmentId, studentId])\n  @@index([studentId, status])\n}\n\nmodel Course {\n  id           String     @id @default(uuid()) @db.Uuid\n  title        String\n  slug         String     @unique\n  classLevel   ClassLevel\n  description  String?\n  thumbnailUrl String?\n  isPublished  Boolean    @default(false)\n  createdAt    DateTime   @default(now())\n  updatedAt    DateTime   @updatedAt\n\n  batches Batch[]\n\n  @@index([classLevel, isPublished])\n}\n\nmodel Batch {\n  id             String      @id @default(uuid()) @db.Uuid\n  courseId       String      @db.Uuid\n  title          String\n  monthlyFee     Decimal     @db.Decimal(10, 2)\n  capacity       Int?\n  startDate      DateTime?\n  endDate        DateTime?\n  enrollmentOpen Boolean     @default(false)\n  status         BatchStatus @default(DRAFT)\n  createdAt      DateTime    @default(now())\n  updatedAt      DateTime    @updatedAt\n\n  course      Course          @relation(fields: [courseId], references: [id], onDelete: Restrict)\n  enrollments Enrollment[]\n  schedules   BatchSchedule[]\n  sessions    ClassSession[]\n  chapters    Chapter[]\n  materials   Material[]\n  assignments Assignment[]\n  quizzes     Quiz[]\n  notices     Notice[]\n\n  @@index([courseId, status, enrollmentOpen])\n  @@index([startDate, endDate])\n}\n\nmodel Enrollment {\n  id                      String           @id @default(uuid()) @db.Uuid\n  studentId               String           @db.Uuid\n  batchId                 String           @db.Uuid\n  status                  EnrollmentStatus @default(PENDING)\n  enrolledAt              DateTime         @default(now())\n  startedAt               DateTime?\n  endedAt                 DateTime?\n  recordedAccessUntil     DateTime?\n  liveAccessEnabled       Boolean          @default(true)\n  materialAccessEnabled   Boolean          @default(true)\n  assignmentAccessEnabled Boolean          @default(true)\n  createdAt               DateTime         @default(now())\n  updatedAt               DateTime         @updatedAt\n\n  student    User             @relation("StudentEnrollments", fields: [studentId], references: [id], onDelete: Restrict)\n  batch      Batch            @relation(fields: [batchId], references: [id], onDelete: Restrict)\n  invoices   MonthlyInvoice[]\n  payments   Payment[]\n  accessLogs AccessAuditLog[]\n\n  @@unique([studentId, batchId])\n  @@index([studentId, status])\n  @@index([batchId, status])\n  @@index([recordedAccessUntil])\n}\n\nenum UserRole {\n  ADMIN\n  STUDENT\n}\n\nenum AuthProvider {\n  CREDENTIAL\n  GOOGLE\n}\n\nenum ClassLevel {\n  CLASS_6\n  CLASS_7\n  CLASS_8\n  CLASS_9\n  CLASS_10\n}\n\nenum BatchStatus {\n  DRAFT\n  ACTIVE\n  INACTIVE\n  COMPLETED\n}\n\nenum EnrollmentStatus {\n  PENDING\n  ACTIVE\n  COMPLETED\n  CANCELLED\n  SUSPENDED\n}\n\nenum InvoiceStatus {\n  PENDING\n  PARTIALLY_PAID\n  PAID\n  OVERDUE\n  CANCELLED\n  REFUNDED\n}\n\nenum PaymentStatus {\n  INITIATED\n  PENDING\n  SUCCESS\n  FAILED\n  CANCELLED\n  REFUNDED\n}\n\nenum PaymentProvider {\n  SSLCOMMERZ\n  BKASH\n  NAGAD\n  BANK\n  MANUAL\n  OTHER\n}\n\nenum PaymentMethod {\n  CARD\n  MOBILE_BANKING\n  BANK_TRANSFER\n  CASH\n  OTHER\n}\n\nenum PaymentVerificationDecision {\n  APPROVED\n  REJECTED\n}\n\nenum DayOfWeek {\n  MONDAY\n  TUESDAY\n  WEDNESDAY\n  THURSDAY\n  FRIDAY\n  SATURDAY\n  SUNDAY\n}\n\nenum SessionStatus {\n  SCHEDULED\n  LIVE\n  COMPLETED\n  CANCELLED\n}\n\nenum AttendanceStatus {\n  PRESENT\n  ABSENT\n  LATE\n  EXCUSED\n}\n\nenum VideoProvider {\n  YOUTUBE\n}\n\nenum MaterialFileType {\n  PDF\n  IMAGE\n  LINK\n  OTHER\n}\n\nenum SubmissionStatus {\n  SUBMITTED\n  REVIEWED\n  LATE\n}\n\nenum QuestionType {\n  MCQ\n  TRUE_FALSE\n}\n\nenum QuizAttemptStatus {\n  IN_PROGRESS\n  SUBMITTED\n  GRADED\n}\n\nenum NotificationType {\n  PAYMENT_REMINDER\n  SCHEDULE_UPDATE\n  NEW_LESSON\n  ANNOUNCEMENT\n  ASSIGNMENT\n  QUIZ\n  GENERAL\n}\n\nenum ReminderChannel {\n  IN_APP\n  EMAIL\n}\n\nenum ReminderStatus {\n  PENDING\n  SENT\n  FAILED\n  CANCELLED\n}\n\nenum AccessType {\n  RECORDED\n  LIVE\n  MATERIAL\n  ASSIGNMENT\n}\n\nenum AccessAction {\n  SUSPENDED\n  RESTORED\n  GRANTED\n  REVOKED\n}\n\nmodel MonthlyInvoice {\n  id           String        @id @default(uuid()) @db.Uuid\n  enrollmentId String        @db.Uuid\n  billingMonth DateTime      @db.Date\n  periodStart  DateTime      @db.Date\n  periodEnd    DateTime      @db.Date\n  amount       Decimal       @db.Decimal(10, 2)\n  currency     String        @default("BDT") @db.VarChar(3)\n  dueDate      DateTime\n  status       InvoiceStatus @default(PENDING)\n  paidAt       DateTime?\n  createdAt    DateTime      @default(now())\n  updatedAt    DateTime      @updatedAt\n\n  enrollment  Enrollment          @relation(fields: [enrollmentId], references: [id], onDelete: Restrict)\n  allocations PaymentAllocation[]\n  reminders   PaymentReminder[]\n\n  @@unique([enrollmentId, billingMonth])\n  @@index([status, dueDate])\n  @@index([periodStart, periodEnd])\n}\n\nmodel BatchSchedule {\n  id             String    @id @default(uuid()) @db.Uuid\n  batchId        String    @db.Uuid\n  dayOfWeek      DayOfWeek\n  startTime      String    @db.VarChar(5)\n  endTime        String    @db.VarChar(5)\n  timezone       String    @default("Asia/Dhaka")\n  effectiveFrom  DateTime?\n  effectiveUntil DateTime?\n  isActive       Boolean   @default(true)\n  createdAt      DateTime  @default(now())\n  updatedAt      DateTime  @updatedAt\n\n  batch    Batch          @relation(fields: [batchId], references: [id], onDelete: Cascade)\n  sessions ClassSession[]\n\n  @@index([batchId, dayOfWeek, isActive])\n}\n\nmodel ClassSession {\n  id         String        @id @default(uuid()) @db.Uuid\n  batchId    String        @db.Uuid\n  scheduleId String?       @db.Uuid\n  title      String\n  topic      String?\n  startsAt   DateTime\n  endsAt     DateTime\n  meetUrl    String?\n  status     SessionStatus @default(SCHEDULED)\n  createdAt  DateTime      @default(now())\n  updatedAt  DateTime      @updatedAt\n\n  batch      Batch          @relation(fields: [batchId], references: [id], onDelete: Cascade)\n  schedule   BatchSchedule? @relation(fields: [scheduleId], references: [id], onDelete: SetNull)\n  attendance Attendance[]\n\n  @@index([batchId, startsAt])\n  @@index([status, startsAt])\n}\n\nmodel Attendance {\n  id        String           @id @default(uuid()) @db.Uuid\n  sessionId String           @db.Uuid\n  studentId String           @db.Uuid\n  status    AttendanceStatus @default(ABSENT)\n  markedAt  DateTime         @default(now())\n  markedBy  String?          @db.Uuid\n\n  session ClassSession @relation(fields: [sessionId], references: [id], onDelete: Cascade)\n  student User         @relation(fields: [studentId], references: [id], onDelete: Restrict)\n\n  @@unique([sessionId, studentId])\n  @@index([studentId, status])\n}\n\nmodel Material {\n  id          String           @id @default(uuid()) @db.Uuid\n  batchId     String           @db.Uuid\n  chapterId   String?          @db.Uuid\n  title       String\n  description String?\n  fileUrl     String\n  fileType    MaterialFileType @default(OTHER)\n  isPublished Boolean          @default(false)\n  createdAt   DateTime         @default(now())\n  updatedAt   DateTime         @updatedAt\n\n  batch   Batch    @relation(fields: [batchId], references: [id], onDelete: Cascade)\n  chapter Chapter? @relation(fields: [chapterId], references: [id], onDelete: SetNull)\n\n  @@index([batchId, isPublished])\n  @@index([chapterId])\n}\n\nmodel Notice {\n  id          String    @id @default(uuid()) @db.Uuid\n  batchId     String?   @db.Uuid\n  title       String\n  content     String\n  publishedAt DateTime?\n  isPublished Boolean   @default(false)\n  createdAt   DateTime  @default(now())\n  updatedAt   DateTime  @updatedAt\n\n  batch Batch? @relation(fields: [batchId], references: [id], onDelete: Cascade)\n\n  @@index([isPublished, publishedAt])\n  @@index([batchId, isPublished])\n}\n\nmodel Notification {\n  id              String           @id @default(uuid()) @db.Uuid\n  userId          String           @db.Uuid\n  title           String\n  message         String\n  type            NotificationType @default(GENERAL)\n  relatedEntityId String?          @db.Uuid\n  readAt          DateTime?\n  createdAt       DateTime         @default(now())\n\n  user User @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@index([userId, readAt, createdAt])\n}\n\nmodel PaymentReminder {\n  id          String          @id @default(uuid()) @db.Uuid\n  invoiceId   String          @db.Uuid\n  userId      String          @db.Uuid\n  scheduledAt DateTime\n  sentAt      DateTime?\n  channel     ReminderChannel @default(IN_APP)\n  status      ReminderStatus  @default(PENDING)\n  createdAt   DateTime        @default(now())\n\n  invoice MonthlyInvoice @relation(fields: [invoiceId], references: [id], onDelete: Cascade)\n  user    User           @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@index([status, scheduledAt])\n  @@index([userId, createdAt])\n}\n\nmodel Payment {\n  id                   String          @id @default(uuid()) @db.Uuid\n  studentId            String          @db.Uuid\n  enrollmentId         String          @db.Uuid\n  amount               Decimal         @db.Decimal(10, 2)\n  currency             String          @default("BDT") @db.VarChar(3)\n  provider             PaymentProvider\n  transactionId        String?         @unique\n  senderNumber         String?         @db.VarChar(20)\n  gatewayTransactionId String?         @unique\n  idempotencyKey       String?         @unique\n  status               PaymentStatus   @default(INITIATED)\n  paymentMethod        PaymentMethod?\n  paidAt               DateTime?\n  validatedAt          DateTime?\n  createdAt            DateTime        @default(now())\n  updatedAt            DateTime        @updatedAt\n\n  student       User                  @relation("StudentPayments", fields: [studentId], references: [id], onDelete: Restrict)\n  enrollment    Enrollment            @relation(fields: [enrollmentId], references: [id], onDelete: Restrict)\n  allocations   PaymentAllocation[]\n  verifications PaymentVerification[]\n\n  @@index([studentId, status])\n  @@index([enrollmentId, createdAt])\n}\n\nmodel PaymentVerification {\n  id        String                      @id @default(uuid()) @db.Uuid\n  paymentId String                      @db.Uuid\n  adminId   String                      @db.Uuid\n  decision  PaymentVerificationDecision\n  reason    String?\n  createdAt DateTime                    @default(now())\n\n  payment Payment @relation(fields: [paymentId], references: [id], onDelete: Restrict)\n  admin   User    @relation("PaymentVerifier", fields: [adminId], references: [id], onDelete: Restrict)\n\n  @@index([paymentId, createdAt])\n  @@index([adminId, createdAt])\n}\n\nmodel PaymentAllocation {\n  id              String   @id @default(uuid()) @db.Uuid\n  paymentId       String   @db.Uuid\n  invoiceId       String   @db.Uuid\n  allocatedAmount Decimal  @db.Decimal(10, 2)\n  createdAt       DateTime @default(now())\n\n  payment Payment        @relation(fields: [paymentId], references: [id], onDelete: Restrict)\n  invoice MonthlyInvoice @relation(fields: [invoiceId], references: [id], onDelete: Restrict)\n\n  @@unique([paymentId, invoiceId])\n  @@index([invoiceId])\n}\n\nmodel Quiz {\n  id              String    @id @default(uuid()) @db.Uuid\n  batchId         String    @db.Uuid\n  title           String\n  description     String?\n  totalMarks      Decimal   @db.Decimal(8, 2)\n  durationMinutes Int?\n  startAt         DateTime?\n  endAt           DateTime?\n  isPublished     Boolean   @default(false)\n  createdAt       DateTime  @default(now())\n  updatedAt       DateTime  @updatedAt\n\n  batch     Batch          @relation(fields: [batchId], references: [id], onDelete: Cascade)\n  questions QuizQuestion[]\n  attempts  QuizAttempt[]\n\n  @@index([batchId, isPublished, startAt])\n}\n\nmodel QuizQuestion {\n  id           String       @id @default(uuid()) @db.Uuid\n  quizId       String       @db.Uuid\n  questionText String\n  questionType QuestionType @default(MCQ)\n  marks        Decimal      @db.Decimal(8, 2)\n  sortOrder    Int          @default(0)\n  createdAt    DateTime     @default(now())\n  updatedAt    DateTime     @updatedAt\n\n  quiz    Quiz         @relation(fields: [quizId], references: [id], onDelete: Cascade)\n  options QuizOption[]\n  answers QuizAnswer[]\n\n  @@index([quizId, sortOrder])\n}\n\nmodel QuizOption {\n  id         String  @id @default(uuid()) @db.Uuid\n  questionId String  @db.Uuid\n  optionText String\n  isCorrect  Boolean @default(false)\n  sortOrder  Int     @default(0)\n\n  question QuizQuestion @relation(fields: [questionId], references: [id], onDelete: Cascade)\n  answers  QuizAnswer[]\n\n  @@index([questionId, sortOrder])\n}\n\nmodel QuizAttempt {\n  id          String            @id @default(uuid()) @db.Uuid\n  quizId      String            @db.Uuid\n  studentId   String            @db.Uuid\n  score       Decimal?          @db.Decimal(8, 2)\n  startedAt   DateTime          @default(now())\n  submittedAt DateTime?\n  status      QuizAttemptStatus @default(IN_PROGRESS)\n  createdAt   DateTime          @default(now())\n  updatedAt   DateTime          @updatedAt\n\n  quiz    Quiz         @relation(fields: [quizId], references: [id], onDelete: Cascade)\n  student User         @relation(fields: [studentId], references: [id], onDelete: Restrict)\n  answers QuizAnswer[]\n\n  @@index([quizId, studentId])\n  @@index([studentId, status])\n}\n\nmodel QuizAnswer {\n  id               String   @id @default(uuid()) @db.Uuid\n  attemptId        String   @db.Uuid\n  questionId       String   @db.Uuid\n  selectedOptionId String?  @db.Uuid\n  answerText       String?\n  awardedMarks     Decimal? @db.Decimal(8, 2)\n  createdAt        DateTime @default(now())\n  updatedAt        DateTime @updatedAt\n\n  attempt        QuizAttempt  @relation(fields: [attemptId], references: [id], onDelete: Cascade)\n  question       QuizQuestion @relation(fields: [questionId], references: [id], onDelete: Restrict)\n  selectedOption QuizOption?  @relation(fields: [selectedOptionId], references: [id], onDelete: SetNull)\n\n  @@unique([attemptId, questionId])\n  @@index([questionId])\n}\n\nmodel Chapter {\n  id          String   @id @default(uuid()) @db.Uuid\n  batchId     String   @db.Uuid\n  title       String\n  description String?\n  sortOrder   Int      @default(0)\n  isPublished Boolean  @default(false)\n  createdAt   DateTime @default(now())\n  updatedAt   DateTime @updatedAt\n\n  batch     Batch      @relation(fields: [batchId], references: [id], onDelete: Cascade)\n  lessons   Lesson[]\n  materials Material[]\n\n  @@index([batchId, sortOrder])\n}\n\nmodel Lesson {\n  id              String        @id @default(uuid()) @db.Uuid\n  chapterId       String        @db.Uuid\n  title           String\n  description     String?\n  videoProvider   VideoProvider @default(YOUTUBE)\n  videoId         String?\n  videoUrl        String?\n  durationSeconds Int?\n  sortOrder       Int           @default(0)\n  isPublished     Boolean       @default(false)\n  createdAt       DateTime      @default(now())\n  updatedAt       DateTime      @updatedAt\n\n  chapter  Chapter          @relation(fields: [chapterId], references: [id], onDelete: Cascade)\n  progress LessonProgress[]\n\n  @@index([chapterId, sortOrder, isPublished])\n}\n\nmodel LessonProgress {\n  id                   String    @id @default(uuid()) @db.Uuid\n  studentId            String    @db.Uuid\n  lessonId             String    @db.Uuid\n  watchedSeconds       Int       @default(0)\n  completionPercentage Decimal   @default(0) @db.Decimal(5, 2)\n  isCompleted          Boolean   @default(false)\n  lastWatchedAt        DateTime?\n  createdAt            DateTime  @default(now())\n  updatedAt            DateTime  @updatedAt\n\n  student User   @relation(fields: [studentId], references: [id], onDelete: Cascade)\n  lesson  Lesson @relation(fields: [lessonId], references: [id], onDelete: Cascade)\n\n  @@unique([studentId, lessonId])\n  @@index([studentId, isCompleted])\n}\n\ngenerator client {\n  provider = "prisma-client"\n  output   = "../../src/generated/prisma"\n}\n\ndatasource db {\n  provider = "postgresql"\n}\n\nmodel User {\n  id           String       @id @default(uuid()) @db.Uuid\n  fullName     String\n  email        String       @unique\n  passwordHash String\n  phone        String?\n  role         UserRole     @default(STUDENT)\n  authProvider AuthProvider @default(CREDENTIAL)\n  googleId     String?      @unique\n  isActive     Boolean      @default(true)\n  createdAt    DateTime     @default(now())\n  updatedAt    DateTime     @updatedAt\n\n  studentProfile        StudentProfile?\n  enrollments           Enrollment[]           @relation("StudentEnrollments")\n  payments              Payment[]              @relation("StudentPayments")\n  paymentVerifications  PaymentVerification[]  @relation("PaymentVerifier")\n  attendances           Attendance[]\n  lessonProgress        LessonProgress[]\n  assignmentSubmissions AssignmentSubmission[]\n  quizAttempts          QuizAttempt[]\n  notifications         Notification[]\n  paymentReminders      PaymentReminder[]\n  accessAuditLogs       AccessAuditLog[]       @relation("AccessLogAdmin")\n  reviewedSubmissions   AssignmentSubmission[] @relation("SubmissionReviewer")\n  refreshSessions       RefreshSession[]\n\n  @@index([role, isActive])\n  @@index([createdAt])\n}\n\nmodel RefreshSession {\n  id        String   @id @default(uuid()) @db.Uuid\n  tokenHash String   @unique\n  userId    String   @db.Uuid\n  expiresAt DateTime\n  createdAt DateTime @default(now())\n\n  user User @relation(fields: [userId], references: [id], onDelete: Cascade)\n\n  @@index([userId])\n  @@index([expiresAt])\n}\n\nmodel StudentProfile {\n  id            String     @id @default(uuid()) @db.Uuid\n  userId        String     @unique @db.Uuid\n  classLevel    ClassLevel\n  schoolName    String?\n  guardianName  String?\n  guardianPhone String?\n  createdAt     DateTime   @default(now())\n  updatedAt     DateTime   @updatedAt\n\n  user User @relation(fields: [userId], references: [id], onDelete: Cascade)\n}\n',
  "runtimeDataModel": {
    "models": {},
    "enums": {},
    "types": {}
  },
  "parameterizationSchema": {
    "strings": [],
    "graph": ""
  }
};
config2.runtimeDataModel = JSON.parse('{"models":{"AccessAuditLog":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"enrollmentId","kind":"scalar","type":"String"},{"name":"adminId","kind":"scalar","type":"String"},{"name":"accessType","kind":"enum","type":"AccessType"},{"name":"action","kind":"enum","type":"AccessAction"},{"name":"reason","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"enrollment","kind":"object","type":"Enrollment","relationName":"AccessAuditLogToEnrollment"},{"name":"admin","kind":"object","type":"User","relationName":"AccessLogAdmin"}],"dbName":null,"schema":null},"Assignment":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"batchId","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"instructions","kind":"scalar","type":"String"},{"name":"totalMarks","kind":"scalar","type":"Decimal"},{"name":"dueAt","kind":"scalar","type":"DateTime"},{"name":"attachmentUrl","kind":"scalar","type":"String"},{"name":"isPublished","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"batch","kind":"object","type":"Batch","relationName":"AssignmentToBatch"},{"name":"submissions","kind":"object","type":"AssignmentSubmission","relationName":"AssignmentToAssignmentSubmission"}],"dbName":null,"schema":null},"AssignmentSubmission":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"assignmentId","kind":"scalar","type":"String"},{"name":"studentId","kind":"scalar","type":"String"},{"name":"answerText","kind":"scalar","type":"String"},{"name":"fileUrl","kind":"scalar","type":"String"},{"name":"marks","kind":"scalar","type":"Decimal"},{"name":"feedback","kind":"scalar","type":"String"},{"name":"status","kind":"enum","type":"SubmissionStatus"},{"name":"submittedAt","kind":"scalar","type":"DateTime"},{"name":"reviewedAt","kind":"scalar","type":"DateTime"},{"name":"reviewedBy","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"assignment","kind":"object","type":"Assignment","relationName":"AssignmentToAssignmentSubmission"},{"name":"student","kind":"object","type":"User","relationName":"AssignmentSubmissionToUser"},{"name":"reviewer","kind":"object","type":"User","relationName":"SubmissionReviewer"}],"dbName":null,"schema":null},"Course":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"slug","kind":"scalar","type":"String"},{"name":"classLevel","kind":"enum","type":"ClassLevel"},{"name":"description","kind":"scalar","type":"String"},{"name":"thumbnailUrl","kind":"scalar","type":"String"},{"name":"isPublished","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"batches","kind":"object","type":"Batch","relationName":"BatchToCourse"}],"dbName":null,"schema":null},"Batch":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"courseId","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"monthlyFee","kind":"scalar","type":"Decimal"},{"name":"capacity","kind":"scalar","type":"Int"},{"name":"startDate","kind":"scalar","type":"DateTime"},{"name":"endDate","kind":"scalar","type":"DateTime"},{"name":"enrollmentOpen","kind":"scalar","type":"Boolean"},{"name":"status","kind":"enum","type":"BatchStatus"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"course","kind":"object","type":"Course","relationName":"BatchToCourse"},{"name":"enrollments","kind":"object","type":"Enrollment","relationName":"BatchToEnrollment"},{"name":"schedules","kind":"object","type":"BatchSchedule","relationName":"BatchToBatchSchedule"},{"name":"sessions","kind":"object","type":"ClassSession","relationName":"BatchToClassSession"},{"name":"chapters","kind":"object","type":"Chapter","relationName":"BatchToChapter"},{"name":"materials","kind":"object","type":"Material","relationName":"BatchToMaterial"},{"name":"assignments","kind":"object","type":"Assignment","relationName":"AssignmentToBatch"},{"name":"quizzes","kind":"object","type":"Quiz","relationName":"BatchToQuiz"},{"name":"notices","kind":"object","type":"Notice","relationName":"BatchToNotice"}],"dbName":null,"schema":null},"Enrollment":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"studentId","kind":"scalar","type":"String"},{"name":"batchId","kind":"scalar","type":"String"},{"name":"status","kind":"enum","type":"EnrollmentStatus"},{"name":"enrolledAt","kind":"scalar","type":"DateTime"},{"name":"startedAt","kind":"scalar","type":"DateTime"},{"name":"endedAt","kind":"scalar","type":"DateTime"},{"name":"recordedAccessUntil","kind":"scalar","type":"DateTime"},{"name":"liveAccessEnabled","kind":"scalar","type":"Boolean"},{"name":"materialAccessEnabled","kind":"scalar","type":"Boolean"},{"name":"assignmentAccessEnabled","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"student","kind":"object","type":"User","relationName":"StudentEnrollments"},{"name":"batch","kind":"object","type":"Batch","relationName":"BatchToEnrollment"},{"name":"invoices","kind":"object","type":"MonthlyInvoice","relationName":"EnrollmentToMonthlyInvoice"},{"name":"payments","kind":"object","type":"Payment","relationName":"EnrollmentToPayment"},{"name":"accessLogs","kind":"object","type":"AccessAuditLog","relationName":"AccessAuditLogToEnrollment"}],"dbName":null,"schema":null},"MonthlyInvoice":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"enrollmentId","kind":"scalar","type":"String"},{"name":"billingMonth","kind":"scalar","type":"DateTime"},{"name":"periodStart","kind":"scalar","type":"DateTime"},{"name":"periodEnd","kind":"scalar","type":"DateTime"},{"name":"amount","kind":"scalar","type":"Decimal"},{"name":"currency","kind":"scalar","type":"String"},{"name":"dueDate","kind":"scalar","type":"DateTime"},{"name":"status","kind":"enum","type":"InvoiceStatus"},{"name":"paidAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"enrollment","kind":"object","type":"Enrollment","relationName":"EnrollmentToMonthlyInvoice"},{"name":"allocations","kind":"object","type":"PaymentAllocation","relationName":"MonthlyInvoiceToPaymentAllocation"},{"name":"reminders","kind":"object","type":"PaymentReminder","relationName":"MonthlyInvoiceToPaymentReminder"}],"dbName":null,"schema":null},"BatchSchedule":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"batchId","kind":"scalar","type":"String"},{"name":"dayOfWeek","kind":"enum","type":"DayOfWeek"},{"name":"startTime","kind":"scalar","type":"String"},{"name":"endTime","kind":"scalar","type":"String"},{"name":"timezone","kind":"scalar","type":"String"},{"name":"effectiveFrom","kind":"scalar","type":"DateTime"},{"name":"effectiveUntil","kind":"scalar","type":"DateTime"},{"name":"isActive","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"batch","kind":"object","type":"Batch","relationName":"BatchToBatchSchedule"},{"name":"sessions","kind":"object","type":"ClassSession","relationName":"BatchScheduleToClassSession"}],"dbName":null,"schema":null},"ClassSession":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"batchId","kind":"scalar","type":"String"},{"name":"scheduleId","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"topic","kind":"scalar","type":"String"},{"name":"startsAt","kind":"scalar","type":"DateTime"},{"name":"endsAt","kind":"scalar","type":"DateTime"},{"name":"meetUrl","kind":"scalar","type":"String"},{"name":"status","kind":"enum","type":"SessionStatus"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"batch","kind":"object","type":"Batch","relationName":"BatchToClassSession"},{"name":"schedule","kind":"object","type":"BatchSchedule","relationName":"BatchScheduleToClassSession"},{"name":"attendance","kind":"object","type":"Attendance","relationName":"AttendanceToClassSession"}],"dbName":null,"schema":null},"Attendance":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"sessionId","kind":"scalar","type":"String"},{"name":"studentId","kind":"scalar","type":"String"},{"name":"status","kind":"enum","type":"AttendanceStatus"},{"name":"markedAt","kind":"scalar","type":"DateTime"},{"name":"markedBy","kind":"scalar","type":"String"},{"name":"session","kind":"object","type":"ClassSession","relationName":"AttendanceToClassSession"},{"name":"student","kind":"object","type":"User","relationName":"AttendanceToUser"}],"dbName":null,"schema":null},"Material":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"batchId","kind":"scalar","type":"String"},{"name":"chapterId","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"fileUrl","kind":"scalar","type":"String"},{"name":"fileType","kind":"enum","type":"MaterialFileType"},{"name":"isPublished","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"batch","kind":"object","type":"Batch","relationName":"BatchToMaterial"},{"name":"chapter","kind":"object","type":"Chapter","relationName":"ChapterToMaterial"}],"dbName":null,"schema":null},"Notice":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"batchId","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"content","kind":"scalar","type":"String"},{"name":"publishedAt","kind":"scalar","type":"DateTime"},{"name":"isPublished","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"batch","kind":"object","type":"Batch","relationName":"BatchToNotice"}],"dbName":null,"schema":null},"Notification":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"message","kind":"scalar","type":"String"},{"name":"type","kind":"enum","type":"NotificationType"},{"name":"relatedEntityId","kind":"scalar","type":"String"},{"name":"readAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"NotificationToUser"}],"dbName":null,"schema":null},"PaymentReminder":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"invoiceId","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"scheduledAt","kind":"scalar","type":"DateTime"},{"name":"sentAt","kind":"scalar","type":"DateTime"},{"name":"channel","kind":"enum","type":"ReminderChannel"},{"name":"status","kind":"enum","type":"ReminderStatus"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"invoice","kind":"object","type":"MonthlyInvoice","relationName":"MonthlyInvoiceToPaymentReminder"},{"name":"user","kind":"object","type":"User","relationName":"PaymentReminderToUser"}],"dbName":null,"schema":null},"Payment":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"studentId","kind":"scalar","type":"String"},{"name":"enrollmentId","kind":"scalar","type":"String"},{"name":"amount","kind":"scalar","type":"Decimal"},{"name":"currency","kind":"scalar","type":"String"},{"name":"provider","kind":"enum","type":"PaymentProvider"},{"name":"transactionId","kind":"scalar","type":"String"},{"name":"senderNumber","kind":"scalar","type":"String"},{"name":"gatewayTransactionId","kind":"scalar","type":"String"},{"name":"idempotencyKey","kind":"scalar","type":"String"},{"name":"status","kind":"enum","type":"PaymentStatus"},{"name":"paymentMethod","kind":"enum","type":"PaymentMethod"},{"name":"paidAt","kind":"scalar","type":"DateTime"},{"name":"validatedAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"student","kind":"object","type":"User","relationName":"StudentPayments"},{"name":"enrollment","kind":"object","type":"Enrollment","relationName":"EnrollmentToPayment"},{"name":"allocations","kind":"object","type":"PaymentAllocation","relationName":"PaymentToPaymentAllocation"},{"name":"verifications","kind":"object","type":"PaymentVerification","relationName":"PaymentToPaymentVerification"}],"dbName":null,"schema":null},"PaymentVerification":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"paymentId","kind":"scalar","type":"String"},{"name":"adminId","kind":"scalar","type":"String"},{"name":"decision","kind":"enum","type":"PaymentVerificationDecision"},{"name":"reason","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"payment","kind":"object","type":"Payment","relationName":"PaymentToPaymentVerification"},{"name":"admin","kind":"object","type":"User","relationName":"PaymentVerifier"}],"dbName":null,"schema":null},"PaymentAllocation":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"paymentId","kind":"scalar","type":"String"},{"name":"invoiceId","kind":"scalar","type":"String"},{"name":"allocatedAmount","kind":"scalar","type":"Decimal"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"payment","kind":"object","type":"Payment","relationName":"PaymentToPaymentAllocation"},{"name":"invoice","kind":"object","type":"MonthlyInvoice","relationName":"MonthlyInvoiceToPaymentAllocation"}],"dbName":null,"schema":null},"Quiz":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"batchId","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"totalMarks","kind":"scalar","type":"Decimal"},{"name":"durationMinutes","kind":"scalar","type":"Int"},{"name":"startAt","kind":"scalar","type":"DateTime"},{"name":"endAt","kind":"scalar","type":"DateTime"},{"name":"isPublished","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"batch","kind":"object","type":"Batch","relationName":"BatchToQuiz"},{"name":"questions","kind":"object","type":"QuizQuestion","relationName":"QuizToQuizQuestion"},{"name":"attempts","kind":"object","type":"QuizAttempt","relationName":"QuizToQuizAttempt"}],"dbName":null,"schema":null},"QuizQuestion":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"quizId","kind":"scalar","type":"String"},{"name":"questionText","kind":"scalar","type":"String"},{"name":"questionType","kind":"enum","type":"QuestionType"},{"name":"marks","kind":"scalar","type":"Decimal"},{"name":"sortOrder","kind":"scalar","type":"Int"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"quiz","kind":"object","type":"Quiz","relationName":"QuizToQuizQuestion"},{"name":"options","kind":"object","type":"QuizOption","relationName":"QuizOptionToQuizQuestion"},{"name":"answers","kind":"object","type":"QuizAnswer","relationName":"QuizAnswerToQuizQuestion"}],"dbName":null,"schema":null},"QuizOption":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"questionId","kind":"scalar","type":"String"},{"name":"optionText","kind":"scalar","type":"String"},{"name":"isCorrect","kind":"scalar","type":"Boolean"},{"name":"sortOrder","kind":"scalar","type":"Int"},{"name":"question","kind":"object","type":"QuizQuestion","relationName":"QuizOptionToQuizQuestion"},{"name":"answers","kind":"object","type":"QuizAnswer","relationName":"QuizAnswerToQuizOption"}],"dbName":null,"schema":null},"QuizAttempt":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"quizId","kind":"scalar","type":"String"},{"name":"studentId","kind":"scalar","type":"String"},{"name":"score","kind":"scalar","type":"Decimal"},{"name":"startedAt","kind":"scalar","type":"DateTime"},{"name":"submittedAt","kind":"scalar","type":"DateTime"},{"name":"status","kind":"enum","type":"QuizAttemptStatus"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"quiz","kind":"object","type":"Quiz","relationName":"QuizToQuizAttempt"},{"name":"student","kind":"object","type":"User","relationName":"QuizAttemptToUser"},{"name":"answers","kind":"object","type":"QuizAnswer","relationName":"QuizAnswerToQuizAttempt"}],"dbName":null,"schema":null},"QuizAnswer":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"attemptId","kind":"scalar","type":"String"},{"name":"questionId","kind":"scalar","type":"String"},{"name":"selectedOptionId","kind":"scalar","type":"String"},{"name":"answerText","kind":"scalar","type":"String"},{"name":"awardedMarks","kind":"scalar","type":"Decimal"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"attempt","kind":"object","type":"QuizAttempt","relationName":"QuizAnswerToQuizAttempt"},{"name":"question","kind":"object","type":"QuizQuestion","relationName":"QuizAnswerToQuizQuestion"},{"name":"selectedOption","kind":"object","type":"QuizOption","relationName":"QuizAnswerToQuizOption"}],"dbName":null,"schema":null},"Chapter":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"batchId","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"sortOrder","kind":"scalar","type":"Int"},{"name":"isPublished","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"batch","kind":"object","type":"Batch","relationName":"BatchToChapter"},{"name":"lessons","kind":"object","type":"Lesson","relationName":"ChapterToLesson"},{"name":"materials","kind":"object","type":"Material","relationName":"ChapterToMaterial"}],"dbName":null,"schema":null},"Lesson":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"chapterId","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"videoProvider","kind":"enum","type":"VideoProvider"},{"name":"videoId","kind":"scalar","type":"String"},{"name":"videoUrl","kind":"scalar","type":"String"},{"name":"durationSeconds","kind":"scalar","type":"Int"},{"name":"sortOrder","kind":"scalar","type":"Int"},{"name":"isPublished","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"chapter","kind":"object","type":"Chapter","relationName":"ChapterToLesson"},{"name":"progress","kind":"object","type":"LessonProgress","relationName":"LessonToLessonProgress"}],"dbName":null,"schema":null},"LessonProgress":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"studentId","kind":"scalar","type":"String"},{"name":"lessonId","kind":"scalar","type":"String"},{"name":"watchedSeconds","kind":"scalar","type":"Int"},{"name":"completionPercentage","kind":"scalar","type":"Decimal"},{"name":"isCompleted","kind":"scalar","type":"Boolean"},{"name":"lastWatchedAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"student","kind":"object","type":"User","relationName":"LessonProgressToUser"},{"name":"lesson","kind":"object","type":"Lesson","relationName":"LessonToLessonProgress"}],"dbName":null,"schema":null},"User":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"fullName","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"passwordHash","kind":"scalar","type":"String"},{"name":"phone","kind":"scalar","type":"String"},{"name":"role","kind":"enum","type":"UserRole"},{"name":"authProvider","kind":"enum","type":"AuthProvider"},{"name":"googleId","kind":"scalar","type":"String"},{"name":"isActive","kind":"scalar","type":"Boolean"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"studentProfile","kind":"object","type":"StudentProfile","relationName":"StudentProfileToUser"},{"name":"enrollments","kind":"object","type":"Enrollment","relationName":"StudentEnrollments"},{"name":"payments","kind":"object","type":"Payment","relationName":"StudentPayments"},{"name":"paymentVerifications","kind":"object","type":"PaymentVerification","relationName":"PaymentVerifier"},{"name":"attendances","kind":"object","type":"Attendance","relationName":"AttendanceToUser"},{"name":"lessonProgress","kind":"object","type":"LessonProgress","relationName":"LessonProgressToUser"},{"name":"assignmentSubmissions","kind":"object","type":"AssignmentSubmission","relationName":"AssignmentSubmissionToUser"},{"name":"quizAttempts","kind":"object","type":"QuizAttempt","relationName":"QuizAttemptToUser"},{"name":"notifications","kind":"object","type":"Notification","relationName":"NotificationToUser"},{"name":"paymentReminders","kind":"object","type":"PaymentReminder","relationName":"PaymentReminderToUser"},{"name":"accessAuditLogs","kind":"object","type":"AccessAuditLog","relationName":"AccessLogAdmin"},{"name":"reviewedSubmissions","kind":"object","type":"AssignmentSubmission","relationName":"SubmissionReviewer"},{"name":"refreshSessions","kind":"object","type":"RefreshSession","relationName":"RefreshSessionToUser"}],"dbName":null,"schema":null},"RefreshSession":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"tokenHash","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"expiresAt","kind":"scalar","type":"DateTime"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"RefreshSessionToUser"}],"dbName":null,"schema":null},"StudentProfile":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"userId","kind":"scalar","type":"String"},{"name":"classLevel","kind":"enum","type":"ClassLevel"},{"name":"schoolName","kind":"scalar","type":"String"},{"name":"guardianName","kind":"scalar","type":"String"},{"name":"guardianPhone","kind":"scalar","type":"String"},{"name":"createdAt","kind":"scalar","type":"DateTime"},{"name":"updatedAt","kind":"scalar","type":"DateTime"},{"name":"user","kind":"object","type":"User","relationName":"StudentProfileToUser"}],"dbName":null,"schema":null}},"enums":{},"types":{}}');
config2.parameterizationSchema = {
  strings: JSON.parse('["where","user","studentProfile","orderBy","cursor","enrollments","student","enrollment","payment","allocations","invoice","reminders","_count","admin","verifications","payments","paymentVerifications","batches","course","batch","sessions","schedules","chapter","lesson","progress","lessons","materials","chapters","assignment","reviewer","submissions","assignments","quiz","question","answers","attempt","selectedOption","options","questions","attempts","quizzes","notices","schedule","attendance","session","attendances","lessonProgress","assignmentSubmissions","quizAttempts","notifications","paymentReminders","accessAuditLogs","reviewedSubmissions","refreshSessions","invoices","accessLogs","AccessAuditLog.findUnique","AccessAuditLog.findUniqueOrThrow","AccessAuditLog.findFirst","AccessAuditLog.findFirstOrThrow","AccessAuditLog.findMany","data","AccessAuditLog.createOne","AccessAuditLog.createMany","AccessAuditLog.createManyAndReturn","AccessAuditLog.updateOne","AccessAuditLog.updateMany","AccessAuditLog.updateManyAndReturn","create","update","AccessAuditLog.upsertOne","AccessAuditLog.deleteOne","AccessAuditLog.deleteMany","having","_min","_max","AccessAuditLog.groupBy","AccessAuditLog.aggregate","Assignment.findUnique","Assignment.findUniqueOrThrow","Assignment.findFirst","Assignment.findFirstOrThrow","Assignment.findMany","Assignment.createOne","Assignment.createMany","Assignment.createManyAndReturn","Assignment.updateOne","Assignment.updateMany","Assignment.updateManyAndReturn","Assignment.upsertOne","Assignment.deleteOne","Assignment.deleteMany","_avg","_sum","Assignment.groupBy","Assignment.aggregate","AssignmentSubmission.findUnique","AssignmentSubmission.findUniqueOrThrow","AssignmentSubmission.findFirst","AssignmentSubmission.findFirstOrThrow","AssignmentSubmission.findMany","AssignmentSubmission.createOne","AssignmentSubmission.createMany","AssignmentSubmission.createManyAndReturn","AssignmentSubmission.updateOne","AssignmentSubmission.updateMany","AssignmentSubmission.updateManyAndReturn","AssignmentSubmission.upsertOne","AssignmentSubmission.deleteOne","AssignmentSubmission.deleteMany","AssignmentSubmission.groupBy","AssignmentSubmission.aggregate","Course.findUnique","Course.findUniqueOrThrow","Course.findFirst","Course.findFirstOrThrow","Course.findMany","Course.createOne","Course.createMany","Course.createManyAndReturn","Course.updateOne","Course.updateMany","Course.updateManyAndReturn","Course.upsertOne","Course.deleteOne","Course.deleteMany","Course.groupBy","Course.aggregate","Batch.findUnique","Batch.findUniqueOrThrow","Batch.findFirst","Batch.findFirstOrThrow","Batch.findMany","Batch.createOne","Batch.createMany","Batch.createManyAndReturn","Batch.updateOne","Batch.updateMany","Batch.updateManyAndReturn","Batch.upsertOne","Batch.deleteOne","Batch.deleteMany","Batch.groupBy","Batch.aggregate","Enrollment.findUnique","Enrollment.findUniqueOrThrow","Enrollment.findFirst","Enrollment.findFirstOrThrow","Enrollment.findMany","Enrollment.createOne","Enrollment.createMany","Enrollment.createManyAndReturn","Enrollment.updateOne","Enrollment.updateMany","Enrollment.updateManyAndReturn","Enrollment.upsertOne","Enrollment.deleteOne","Enrollment.deleteMany","Enrollment.groupBy","Enrollment.aggregate","MonthlyInvoice.findUnique","MonthlyInvoice.findUniqueOrThrow","MonthlyInvoice.findFirst","MonthlyInvoice.findFirstOrThrow","MonthlyInvoice.findMany","MonthlyInvoice.createOne","MonthlyInvoice.createMany","MonthlyInvoice.createManyAndReturn","MonthlyInvoice.updateOne","MonthlyInvoice.updateMany","MonthlyInvoice.updateManyAndReturn","MonthlyInvoice.upsertOne","MonthlyInvoice.deleteOne","MonthlyInvoice.deleteMany","MonthlyInvoice.groupBy","MonthlyInvoice.aggregate","BatchSchedule.findUnique","BatchSchedule.findUniqueOrThrow","BatchSchedule.findFirst","BatchSchedule.findFirstOrThrow","BatchSchedule.findMany","BatchSchedule.createOne","BatchSchedule.createMany","BatchSchedule.createManyAndReturn","BatchSchedule.updateOne","BatchSchedule.updateMany","BatchSchedule.updateManyAndReturn","BatchSchedule.upsertOne","BatchSchedule.deleteOne","BatchSchedule.deleteMany","BatchSchedule.groupBy","BatchSchedule.aggregate","ClassSession.findUnique","ClassSession.findUniqueOrThrow","ClassSession.findFirst","ClassSession.findFirstOrThrow","ClassSession.findMany","ClassSession.createOne","ClassSession.createMany","ClassSession.createManyAndReturn","ClassSession.updateOne","ClassSession.updateMany","ClassSession.updateManyAndReturn","ClassSession.upsertOne","ClassSession.deleteOne","ClassSession.deleteMany","ClassSession.groupBy","ClassSession.aggregate","Attendance.findUnique","Attendance.findUniqueOrThrow","Attendance.findFirst","Attendance.findFirstOrThrow","Attendance.findMany","Attendance.createOne","Attendance.createMany","Attendance.createManyAndReturn","Attendance.updateOne","Attendance.updateMany","Attendance.updateManyAndReturn","Attendance.upsertOne","Attendance.deleteOne","Attendance.deleteMany","Attendance.groupBy","Attendance.aggregate","Material.findUnique","Material.findUniqueOrThrow","Material.findFirst","Material.findFirstOrThrow","Material.findMany","Material.createOne","Material.createMany","Material.createManyAndReturn","Material.updateOne","Material.updateMany","Material.updateManyAndReturn","Material.upsertOne","Material.deleteOne","Material.deleteMany","Material.groupBy","Material.aggregate","Notice.findUnique","Notice.findUniqueOrThrow","Notice.findFirst","Notice.findFirstOrThrow","Notice.findMany","Notice.createOne","Notice.createMany","Notice.createManyAndReturn","Notice.updateOne","Notice.updateMany","Notice.updateManyAndReturn","Notice.upsertOne","Notice.deleteOne","Notice.deleteMany","Notice.groupBy","Notice.aggregate","Notification.findUnique","Notification.findUniqueOrThrow","Notification.findFirst","Notification.findFirstOrThrow","Notification.findMany","Notification.createOne","Notification.createMany","Notification.createManyAndReturn","Notification.updateOne","Notification.updateMany","Notification.updateManyAndReturn","Notification.upsertOne","Notification.deleteOne","Notification.deleteMany","Notification.groupBy","Notification.aggregate","PaymentReminder.findUnique","PaymentReminder.findUniqueOrThrow","PaymentReminder.findFirst","PaymentReminder.findFirstOrThrow","PaymentReminder.findMany","PaymentReminder.createOne","PaymentReminder.createMany","PaymentReminder.createManyAndReturn","PaymentReminder.updateOne","PaymentReminder.updateMany","PaymentReminder.updateManyAndReturn","PaymentReminder.upsertOne","PaymentReminder.deleteOne","PaymentReminder.deleteMany","PaymentReminder.groupBy","PaymentReminder.aggregate","Payment.findUnique","Payment.findUniqueOrThrow","Payment.findFirst","Payment.findFirstOrThrow","Payment.findMany","Payment.createOne","Payment.createMany","Payment.createManyAndReturn","Payment.updateOne","Payment.updateMany","Payment.updateManyAndReturn","Payment.upsertOne","Payment.deleteOne","Payment.deleteMany","Payment.groupBy","Payment.aggregate","PaymentVerification.findUnique","PaymentVerification.findUniqueOrThrow","PaymentVerification.findFirst","PaymentVerification.findFirstOrThrow","PaymentVerification.findMany","PaymentVerification.createOne","PaymentVerification.createMany","PaymentVerification.createManyAndReturn","PaymentVerification.updateOne","PaymentVerification.updateMany","PaymentVerification.updateManyAndReturn","PaymentVerification.upsertOne","PaymentVerification.deleteOne","PaymentVerification.deleteMany","PaymentVerification.groupBy","PaymentVerification.aggregate","PaymentAllocation.findUnique","PaymentAllocation.findUniqueOrThrow","PaymentAllocation.findFirst","PaymentAllocation.findFirstOrThrow","PaymentAllocation.findMany","PaymentAllocation.createOne","PaymentAllocation.createMany","PaymentAllocation.createManyAndReturn","PaymentAllocation.updateOne","PaymentAllocation.updateMany","PaymentAllocation.updateManyAndReturn","PaymentAllocation.upsertOne","PaymentAllocation.deleteOne","PaymentAllocation.deleteMany","PaymentAllocation.groupBy","PaymentAllocation.aggregate","Quiz.findUnique","Quiz.findUniqueOrThrow","Quiz.findFirst","Quiz.findFirstOrThrow","Quiz.findMany","Quiz.createOne","Quiz.createMany","Quiz.createManyAndReturn","Quiz.updateOne","Quiz.updateMany","Quiz.updateManyAndReturn","Quiz.upsertOne","Quiz.deleteOne","Quiz.deleteMany","Quiz.groupBy","Quiz.aggregate","QuizQuestion.findUnique","QuizQuestion.findUniqueOrThrow","QuizQuestion.findFirst","QuizQuestion.findFirstOrThrow","QuizQuestion.findMany","QuizQuestion.createOne","QuizQuestion.createMany","QuizQuestion.createManyAndReturn","QuizQuestion.updateOne","QuizQuestion.updateMany","QuizQuestion.updateManyAndReturn","QuizQuestion.upsertOne","QuizQuestion.deleteOne","QuizQuestion.deleteMany","QuizQuestion.groupBy","QuizQuestion.aggregate","QuizOption.findUnique","QuizOption.findUniqueOrThrow","QuizOption.findFirst","QuizOption.findFirstOrThrow","QuizOption.findMany","QuizOption.createOne","QuizOption.createMany","QuizOption.createManyAndReturn","QuizOption.updateOne","QuizOption.updateMany","QuizOption.updateManyAndReturn","QuizOption.upsertOne","QuizOption.deleteOne","QuizOption.deleteMany","QuizOption.groupBy","QuizOption.aggregate","QuizAttempt.findUnique","QuizAttempt.findUniqueOrThrow","QuizAttempt.findFirst","QuizAttempt.findFirstOrThrow","QuizAttempt.findMany","QuizAttempt.createOne","QuizAttempt.createMany","QuizAttempt.createManyAndReturn","QuizAttempt.updateOne","QuizAttempt.updateMany","QuizAttempt.updateManyAndReturn","QuizAttempt.upsertOne","QuizAttempt.deleteOne","QuizAttempt.deleteMany","QuizAttempt.groupBy","QuizAttempt.aggregate","QuizAnswer.findUnique","QuizAnswer.findUniqueOrThrow","QuizAnswer.findFirst","QuizAnswer.findFirstOrThrow","QuizAnswer.findMany","QuizAnswer.createOne","QuizAnswer.createMany","QuizAnswer.createManyAndReturn","QuizAnswer.updateOne","QuizAnswer.updateMany","QuizAnswer.updateManyAndReturn","QuizAnswer.upsertOne","QuizAnswer.deleteOne","QuizAnswer.deleteMany","QuizAnswer.groupBy","QuizAnswer.aggregate","Chapter.findUnique","Chapter.findUniqueOrThrow","Chapter.findFirst","Chapter.findFirstOrThrow","Chapter.findMany","Chapter.createOne","Chapter.createMany","Chapter.createManyAndReturn","Chapter.updateOne","Chapter.updateMany","Chapter.updateManyAndReturn","Chapter.upsertOne","Chapter.deleteOne","Chapter.deleteMany","Chapter.groupBy","Chapter.aggregate","Lesson.findUnique","Lesson.findUniqueOrThrow","Lesson.findFirst","Lesson.findFirstOrThrow","Lesson.findMany","Lesson.createOne","Lesson.createMany","Lesson.createManyAndReturn","Lesson.updateOne","Lesson.updateMany","Lesson.updateManyAndReturn","Lesson.upsertOne","Lesson.deleteOne","Lesson.deleteMany","Lesson.groupBy","Lesson.aggregate","LessonProgress.findUnique","LessonProgress.findUniqueOrThrow","LessonProgress.findFirst","LessonProgress.findFirstOrThrow","LessonProgress.findMany","LessonProgress.createOne","LessonProgress.createMany","LessonProgress.createManyAndReturn","LessonProgress.updateOne","LessonProgress.updateMany","LessonProgress.updateManyAndReturn","LessonProgress.upsertOne","LessonProgress.deleteOne","LessonProgress.deleteMany","LessonProgress.groupBy","LessonProgress.aggregate","User.findUnique","User.findUniqueOrThrow","User.findFirst","User.findFirstOrThrow","User.findMany","User.createOne","User.createMany","User.createManyAndReturn","User.updateOne","User.updateMany","User.updateManyAndReturn","User.upsertOne","User.deleteOne","User.deleteMany","User.groupBy","User.aggregate","RefreshSession.findUnique","RefreshSession.findUniqueOrThrow","RefreshSession.findFirst","RefreshSession.findFirstOrThrow","RefreshSession.findMany","RefreshSession.createOne","RefreshSession.createMany","RefreshSession.createManyAndReturn","RefreshSession.updateOne","RefreshSession.updateMany","RefreshSession.updateManyAndReturn","RefreshSession.upsertOne","RefreshSession.deleteOne","RefreshSession.deleteMany","RefreshSession.groupBy","RefreshSession.aggregate","StudentProfile.findUnique","StudentProfile.findUniqueOrThrow","StudentProfile.findFirst","StudentProfile.findFirstOrThrow","StudentProfile.findMany","StudentProfile.createOne","StudentProfile.createMany","StudentProfile.createManyAndReturn","StudentProfile.updateOne","StudentProfile.updateMany","StudentProfile.updateManyAndReturn","StudentProfile.upsertOne","StudentProfile.deleteOne","StudentProfile.deleteMany","StudentProfile.groupBy","StudentProfile.aggregate","AND","OR","NOT","id","userId","ClassLevel","classLevel","schoolName","guardianName","guardianPhone","createdAt","updatedAt","equals","in","notIn","lt","lte","gt","gte","not","contains","startsWith","endsWith","tokenHash","expiresAt","fullName","email","passwordHash","phone","UserRole","role","AuthProvider","authProvider","googleId","isActive","every","some","none","studentId","lessonId","watchedSeconds","completionPercentage","isCompleted","lastWatchedAt","chapterId","title","description","VideoProvider","videoProvider","videoId","videoUrl","durationSeconds","sortOrder","isPublished","batchId","attemptId","questionId","selectedOptionId","answerText","awardedMarks","quizId","score","startedAt","submittedAt","QuizAttemptStatus","status","optionText","isCorrect","questionText","QuestionType","questionType","marks","totalMarks","durationMinutes","startAt","endAt","paymentId","invoiceId","allocatedAmount","adminId","PaymentVerificationDecision","decision","reason","enrollmentId","amount","currency","PaymentProvider","provider","transactionId","senderNumber","gatewayTransactionId","idempotencyKey","PaymentStatus","PaymentMethod","paymentMethod","paidAt","validatedAt","scheduledAt","sentAt","ReminderChannel","channel","ReminderStatus","message","NotificationType","type","relatedEntityId","readAt","content","publishedAt","fileUrl","MaterialFileType","fileType","sessionId","AttendanceStatus","markedAt","markedBy","scheduleId","topic","startsAt","endsAt","meetUrl","SessionStatus","DayOfWeek","dayOfWeek","startTime","endTime","timezone","effectiveFrom","effectiveUntil","billingMonth","periodStart","periodEnd","dueDate","InvoiceStatus","EnrollmentStatus","enrolledAt","endedAt","recordedAccessUntil","liveAccessEnabled","materialAccessEnabled","assignmentAccessEnabled","courseId","monthlyFee","capacity","startDate","endDate","enrollmentOpen","BatchStatus","slug","thumbnailUrl","assignmentId","feedback","SubmissionStatus","reviewedAt","reviewedBy","instructions","dueAt","attachmentUrl","AccessType","accessType","AccessAction","action","enrollmentId_billingMonth","attemptId_questionId","assignmentId_studentId","studentId_lessonId","sessionId_studentId","paymentId_invoiceId","studentId_batchId","is","isNot","connectOrCreate","upsert","createMany","set","disconnect","delete","connect","updateMany","deleteMany","increment","decrement","multiply","divide"]'),
  graph: "nBCMAsADDAcAAL4HACANAACwBgAggAQAAMEHADCBBAAAiAEAEIIEAADBBwAwgwQBAAAAAYoEQACvBgAhzwQBAKoHACHSBAEArgYAIdMEAQCqBwAhnwUAAMIHnwUioQUAAMMHoQUiAQAAAAEAIAwBAACwBgAggAQAAKwGADCBBAAAAwAQggQAAKwGADCDBAEAqgcAIYQEAQCqBwAhhgQAAK0GhgQihwQBAK4GACGIBAEArgYAIYkEAQCuBgAhigRAAK8GACGLBEAArwYAIQEAAAADACAVBgAAsAYAIA8AAMUGACATAADbBwAgNgAAkQgAIDcAAM0GACCABAAAjwgAMIEEAAAFABCCBAAAjwgAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIaYEAQCqBwAhtgQBAKoHACG-BEAAvQcAIcEEAACQCIcFIocFQACvBgAhiAVAAL0HACGJBUAAvQcAIYoFIADCBgAhiwUgAMIGACGMBSAAwgYAIQgGAACcCAAgDwAA7woAIBMAAI8OACA2AACnDgAgNwAA9woAIL4EAACSCAAgiAUAAJIIACCJBQAAkggAIBYGAACwBgAgDwAAxQYAIBMAANsHACA2AACRCAAgNwAAzQYAIIAEAACPCAAwgQQAAAUAEIIEAACPCAAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGmBAEAqgcAIbYEAQCqBwAhvgRAAL0HACHBBAAAkAiHBSKHBUAArwYAIYgFQAC9BwAhiQVAAL0HACGKBSAAwgYAIYsFIADCBgAhjAUgAMIGACGoBQAAjggAIAMAAAAFACADAAAGADAEAAAHACAXBgAAsAYAIAcAAL4HACAJAAC_BwAgDgAAxgYAIIAEAACKCAAwgQQAAAkAEIIEAACKCAAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhpgQBAKoHACHBBAAAjAjdBCLTBAEAqgcAIdQEEAC7BwAh1QQBAL8GACHXBAAAiwjXBCLYBAEArgYAIdkEAQCuBgAh2gQBAK4GACHbBAEArgYAId4EAACNCN4EI98EQAC9BwAh4ARAAL0HACELBgAAnAgAIAcAAI0OACAJAACODgAgDgAA8AoAINgEAACSCAAg2QQAAJIIACDaBAAAkggAINsEAACSCAAg3gQAAJIIACDfBAAAkggAIOAEAACSCAAgFwYAALAGACAHAAC-BwAgCQAAvwcAIA4AAMYGACCABAAAiggAMIEEAAAJABCCBAAAiggAMIMEAQAAAAGKBEAArwYAIYsEQACvBgAhpgQBAKoHACHBBAAAjAjdBCLTBAEAqgcAIdQEEAC7BwAh1QQBAL8GACHXBAAAiwjXBCLYBAEAAAAB2QQBAK4GACHaBAEAAAAB2wQBAAAAAd4EAACNCN4EI98EQAC9BwAh4ARAAL0HACEDAAAACQAgAwAACgAwBAAACwAgCggAAIMIACAKAACHCAAggAQAAIkIADCBBAAADQAQggQAAIkIADCDBAEAqgcAIYoEQACvBgAhzAQBAKoHACHNBAEAqgcAIc4EEAC7BwAhAggAAKUOACAKAACmDgAgCwgAAIMIACAKAACHCAAggAQAAIkIADCBBAAADQAQggQAAIkIADCDBAEAAAABigRAAK8GACHMBAEAqgcAIc0EAQCqBwAhzgQQALsHACGnBQAAiAgAIAMAAAANACADAAAOADAEAAAPACADAAAADQAgAwAADgAwBAAADwAgDQEAALAGACAKAACHCAAggAQAAIQIADCBBAAAEgAQggQAAIQIADCDBAEAqgcAIYQEAQCqBwAhigRAAK8GACHBBAAAhgjmBCLNBAEAqgcAIeEEQACvBgAh4gRAAL0HACHkBAAAhQjkBCIDAQAAnAgAIAoAAKYOACDiBAAAkggAIA0BAACwBgAgCgAAhwgAIIAEAACECAAwgQQAABIAEIIEAACECAAwgwQBAAAAAYQEAQCqBwAhigRAAK8GACHBBAAAhgjmBCLNBAEAqgcAIeEEQACvBgAh4gRAAL0HACHkBAAAhQjkBCIDAAAAEgAgAwAAEwAwBAAAFAAgAQAAAA0AIAEAAAASACALCAAAgwgAIA0AALAGACCABAAAgQgAMIEEAAAYABCCBAAAgQgAMIMEAQCqBwAhigRAAK8GACHMBAEAqgcAIc8EAQCqBwAh0QQAAIII0QQi0gQBAK4GACEDCAAApQ4AIA0AAJwIACDSBAAAkggAIAsIAACDCAAgDQAAsAYAIIAEAACBCAAwgQQAABgAEIIEAACBCAAwgwQBAAAAAYoEQACvBgAhzAQBAKoHACHPBAEAqgcAIdEEAACCCNEEItIEAQCuBgAhAwAAABgAIAMAABkAMAQAABoAIAEAAAANACABAAAAGAAgAwAAABgAIAMAABkAMAQAABoAIAsGAACwBgAgLAAAgAgAIIAEAAD-BwAwgQQAAB8AEIIEAAD-BwAwgwQBAKoHACGmBAEAqgcAIcEEAAD_B_IEIvAEAQCqBwAh8gRAAK8GACHzBAEAxgcAIQMGAACcCAAgLAAApA4AIPMEAACSCAAgDAYAALAGACAsAACACAAggAQAAP4HADCBBAAAHwAQggQAAP4HADCDBAEAAAABpgQBAKoHACHBBAAA_wfyBCLwBAEAqgcAIfIEQACvBgAh8wQBAMYHACGmBQAA_QcAIAMAAAAfACADAAAgADAEAAAhACAXBQAAxAYAIBIAAPcHACAUAAD0BwAgFQAA-AcAIBoAAO4HACAbAAD5BwAgHwAA-gcAICgAAPsHACApAAD8BwAggAQAAPUHADCBBAAAIwAQggQAAPUHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIcEEAAD2B5QFIo0FAQCqBwAhjgUQALsHACGPBQIA2gcAIZAFQAC9BwAhkQVAAL0HACGSBSAAwgYAIQwFAADuCgAgEgAAng4AIBQAAJ0OACAVAACfDgAgGgAAmw4AIBsAAKAOACAfAAChDgAgKAAAog4AICkAAKMOACCPBQAAkggAIJAFAACSCAAgkQUAAJIIACAXBQAAxAYAIBIAAPcHACAUAAD0BwAgFQAA-AcAIBoAAO4HACAbAAD5BwAgHwAA-gcAICgAAPsHACApAAD8BwAggAQAAPUHADCBBAAAIwAQggQAAPUHADCDBAEAAAABigRAAK8GACGLBEAArwYAIa0EAQC_BgAhwQQAAPYHlAUijQUBAKoHACGOBRAAuwcAIY8FAgDaBwAhkAVAAL0HACGRBUAAvQcAIZIFIADCBgAhAwAAACMAIAMAACQAMAQAACUAIAEAAAAjACADAAAABQAgAwAABgAwBAAABwAgEBMAANsHACAUAAD0BwAggAQAAPIHADCBBAAAKQAQggQAAPIHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGiBCAAwgYAIbYEAQCqBwAh-wQAAPMH-wQi_AQBAL8GACH9BAEAvwYAIf4EAQC_BgAh_wRAAL0HACGABUAAvQcAIQQTAACPDgAgFAAAnQ4AIP8EAACSCAAggAUAAJIIACAQEwAA2wcAIBQAAPQHACCABAAA8gcAMIEEAAApABCCBAAA8gcAMIMEAQAAAAGKBEAArwYAIYsEQACvBgAhogQgAMIGACG2BAEAqgcAIfsEAADzB_sEIvwEAQC_BgAh_QQBAL8GACH-BAEAvwYAIf8EQAC9BwAhgAVAAL0HACEDAAAAKQAgAwAAKgAwBAAAKwAgERMAANsHACAqAADxBwAgKwAAxwYAIIAEAADvBwAwgQQAAC0AEIIEAADvBwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhrQQBAL8GACG2BAEAqgcAIcEEAADwB_oEIvQEAQDGBwAh9QQBAK4GACH2BEAArwYAIfcEQACvBgAh-AQBAK4GACEGEwAAjw4AICoAAJwOACArAADxCgAg9AQAAJIIACD1BAAAkggAIPgEAACSCAAgERMAANsHACAqAADxBwAgKwAAxwYAIIAEAADvBwAwgQQAAC0AEIIEAADvBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIbYEAQCqBwAhwQQAAPAH-gQi9AQBAMYHACH1BAEArgYAIfYEQACvBgAh9wRAAK8GACH4BAEArgYAIQMAAAAtACADAAAuADAEAAAvACABAAAALQAgAwAAAC0AIAMAAC4AMAQAAC8AIA4TAADbBwAgGQAA7QcAIBoAAO4HACCABAAA7AcAMIEEAAAzABCCBAAA7AcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIa0EAQC_BgAhrgQBAK4GACG0BAIA1QcAIbUEIADCBgAhtgQBAKoHACEEEwAAjw4AIBkAAJoOACAaAACbDgAgrgQAAJIIACAOEwAA2wcAIBkAAO0HACAaAADuBwAggAQAAOwHADCBBAAAMwAQggQAAOwHADCDBAEAAAABigRAAK8GACGLBEAArwYAIa0EAQC_BgAhrgQBAK4GACG0BAIA1QcAIbUEIADCBgAhtgQBAKoHACEDAAAAMwAgAwAANAAwBAAANQAgERYAAOsHACAYAADIBgAggAQAAOkHADCBBAAANwAQggQAAOkHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGsBAEAqgcAIa0EAQC_BgAhrgQBAK4GACGwBAAA6gewBCKxBAEArgYAIbIEAQCuBgAhswQCANoHACG0BAIA1QcAIbUEIADCBgAhBhYAAJgOACAYAADyCgAgrgQAAJIIACCxBAAAkggAILIEAACSCAAgswQAAJIIACARFgAA6wcAIBgAAMgGACCABAAA6QcAMIEEAAA3ABCCBAAA6QcAMIMEAQAAAAGKBEAArwYAIYsEQACvBgAhrAQBAKoHACGtBAEAvwYAIa4EAQCuBgAhsAQAAOoHsAQisQQBAK4GACGyBAEArgYAIbMEAgDaBwAhtAQCANUHACG1BCAAwgYAIQMAAAA3ACADAAA4ADAEAAA5ACAOBgAAsAYAIBcAAOgHACCABAAA5wcAMIEEAAA7ABCCBAAA5wcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIaYEAQCqBwAhpwQBAKoHACGoBAIA1QcAIakEEAC7BwAhqgQgAMIGACGrBEAAvQcAIQMGAACcCAAgFwAAmQ4AIKsEAACSCAAgDwYAALAGACAXAADoBwAggAQAAOcHADCBBAAAOwAQggQAAOcHADCDBAEAAAABigRAAK8GACGLBEAArwYAIaYEAQCqBwAhpwQBAKoHACGoBAIA1QcAIakEEAC7BwAhqgQgAMIGACGrBEAAvQcAIaUFAADmBwAgAwAAADsAIAMAADwAMAQAAD0AIAEAAAA7ACAPEwAA2wcAIBYAAOUHACCABAAA4wcAMIEEAABAABCCBAAA4wcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIawEAQDGBwAhrQQBAL8GACGuBAEArgYAIbUEIADCBgAhtgQBAKoHACHtBAEAvwYAIe8EAADkB-8EIgQTAACPDgAgFgAAmA4AIKwEAACSCAAgrgQAAJIIACAPEwAA2wcAIBYAAOUHACCABAAA4wcAMIEEAABAABCCBAAA4wcAMIMEAQAAAAGKBEAArwYAIYsEQACvBgAhrAQBAMYHACGtBAEAvwYAIa4EAQCuBgAhtQQgAMIGACG2BAEAqgcAIe0EAQC_BgAh7wQAAOQH7wQiAwAAAEAAIAMAAEEAMAQAAEIAIAEAAAAzACABAAAANwAgAQAAAEAAIAMAAABAACADAABBADAEAABCACAPEwAA2wcAIB4AAMkGACCABAAA4gcAMIEEAABIABCCBAAA4gcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIa0EAQC_BgAhtQQgAMIGACG2BAEAqgcAIcgEEAC7BwAhmwUBAL8GACGcBUAAvQcAIZ0FAQCuBgAhBBMAAI8OACAeAADzCgAgnAUAAJIIACCdBQAAkggAIA8TAADbBwAgHgAAyQYAIIAEAADiBwAwgQQAAEgAEIIEAADiBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIbUEIADCBgAhtgQBAKoHACHIBBAAuwcAIZsFAQC_BgAhnAVAAL0HACGdBQEArgYAIQMAAABIACADAABJADAEAABKACATBgAAsAYAIBwAAOAHACAdAADhBwAggAQAAN4HADCBBAAATAAQggQAAN4HADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGmBAEAqgcAIboEAQCuBgAhvwRAAK8GACHBBAAA3weZBSLHBBAAywcAIe0EAQCuBgAhlgUBAKoHACGXBQEArgYAIZkFQAC9BwAhmgUBAMYHACEJBgAAnAgAIBwAAJcOACAdAACcCAAgugQAAJIIACDHBAAAkggAIO0EAACSCAAglwUAAJIIACCZBQAAkggAIJoFAACSCAAgFAYAALAGACAcAADgBwAgHQAA4QcAIIAEAADeBwAwgQQAAEwAEIIEAADeBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGmBAEAqgcAIboEAQCuBgAhvwRAAK8GACHBBAAA3weZBSLHBBAAywcAIe0EAQCuBgAhlgUBAKoHACGXBQEArgYAIZkFQAC9BwAhmgUBAMYHACGkBQAA3QcAIAMAAABMACADAABNADAEAABOACAbAgAAwwYAIAUAAMQGACAPAADFBgAgEAAAxgYAIC0AAMcGACAuAADIBgAgLwAAyQYAIDAAAMoGACAxAADLBgAgMgAAzAYAIDMAAM0GACA0AADJBgAgNQAAzgYAIIAEAAC-BgAwgQQAAFAAEIIEAAC-BgAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhmQQBAL8GACGaBAEAvwYAIZsEAQC_BgAhnAQBAK4GACGeBAAAwAaeBCKgBAAAwQagBCKhBAEArgYAIaIEIADCBgAhAQAAAFAAIAEAAABMACAREwAA2wcAICYAANwHACAnAADKBgAggAQAANkHADCBBAAAUwAQggQAANkHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIa4EAQCuBgAhtQQgAMIGACG2BAEAqgcAIcgEEAC7BwAhyQQCANoHACHKBEAAvQcAIcsEQAC9BwAhBxMAAI8OACAmAACWDgAgJwAA9AoAIK4EAACSCAAgyQQAAJIIACDKBAAAkggAIMsEAACSCAAgERMAANsHACAmAADcBwAgJwAAygYAIIAEAADZBwAwgQQAAFMAEIIEAADZBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIa4EAQCuBgAhtQQgAMIGACG2BAEAqgcAIcgEEAC7BwAhyQQCANoHACHKBEAAvQcAIcsEQAC9BwAhAwAAAFMAIAMAAFQAMAQAAFUAIA4gAADNBwAgIgAAzgcAICUAANgHACCABAAA1gcAMIEEAABXABCCBAAA1gcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIbQEAgDVBwAhvAQBAKoHACHEBAEAvwYAIcYEAADXB8YEIscEEAC7BwAhAyAAAJAOACAiAACRDgAgJQAAlQ4AIA4gAADNBwAgIgAAzgcAICUAANgHACCABAAA1gcAMIEEAABXABCCBAAA1gcAMIMEAQAAAAGKBEAArwYAIYsEQACvBgAhtAQCANUHACG8BAEAqgcAIcQEAQC_BgAhxgQAANcHxgQixwQQALsHACEDAAAAVwAgAwAAWAAwBAAAWQAgCiEAANIHACAiAADOBwAggAQAANQHADCBBAAAWwAQggQAANQHADCDBAEAqgcAIbQEAgDVBwAhuAQBAKoHACHCBAEAvwYAIcMEIADCBgAhAiEAAJMOACAiAACRDgAgCiEAANIHACAiAADOBwAggAQAANQHADCBBAAAWwAQggQAANQHADCDBAEAAAABtAQCANUHACG4BAEAqgcAIcIEAQC_BgAhwwQgAMIGACEDAAAAWwAgAwAAXAAwBAAAXQAgDiEAANIHACAjAADRBwAgJAAA0wcAIIAEAADQBwAwgQQAAF8AEIIEAADQBwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhtwQBAKoHACG4BAEAqgcAIbkEAQDGBwAhugQBAK4GACG7BBAAywcAIQYhAACTDgAgIwAAkg4AICQAAJQOACC5BAAAkggAILoEAACSCAAguwQAAJIIACAPIQAA0gcAICMAANEHACAkAADTBwAggAQAANAHADCBBAAAXwAQggQAANAHADCDBAEAAAABigRAAK8GACGLBEAArwYAIbcEAQCqBwAhuAQBAKoHACG5BAEAxgcAIboEAQCuBgAhuwQQAMsHACGjBQAAzwcAIAMAAABfACADAABgADAEAABhACADAAAAXwAgAwAAYAAwBAAAYQAgAQAAAF8AIAEAAABbACABAAAAXwAgAwAAAF8AIAMAAGAAMAQAAGEAIAEAAABbACABAAAAXwAgDwYAALAGACAgAADNBwAgIgAAzgcAIIAEAADKBwAwgQQAAGoAEIIEAADKBwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhpgQBAKoHACG8BAEAqgcAIb0EEADLBwAhvgRAAK8GACG_BEAAvQcAIcEEAADMB8EEIgUGAACcCAAgIAAAkA4AICIAAJEOACC9BAAAkggAIL8EAACSCAAgDwYAALAGACAgAADNBwAgIgAAzgcAIIAEAADKBwAwgQQAAGoAEIIEAADKBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGmBAEAqgcAIbwEAQCqBwAhvQQQAMsHACG-BEAArwYAIb8EQAC9BwAhwQQAAMwHwQQiAwAAAGoAIAMAAGsAMAQAAGwAIAEAAABXACABAAAAagAgDBMAAMkHACCABAAAyAcAMIEEAABwABCCBAAAyAcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIa0EAQC_BgAhtQQgAMIGACG2BAEAxgcAIesEAQC_BgAh7ARAAL0HACEDEwAAjw4AILYEAACSCAAg7AQAAJIIACAMEwAAyQcAIIAEAADIBwAwgQQAAHAAEIIEAADIBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIbUEIADCBgAhtgQBAMYHACHrBAEAvwYAIewEQAC9BwAhAwAAAHAAIAMAAHEAMAQAAHIAIAEAAAAjACABAAAABQAgAQAAACkAIAEAAAAtACABAAAAMwAgAQAAAEAAIAEAAABIACABAAAAUwAgAQAAAHAAIAEAAAApACADAAAAHwAgAwAAIAAwBAAAIQAgAQAAAB8AIAMAAAA7ACADAAA8ADAEAAA9ACADAAAATAAgAwAATQAwBAAATgAgAwAAAGoAIAMAAGsAMAQAAGwAIAwBAACwBgAggAQAAMQHADCBBAAAgwEAEIIEAADEBwAwgwQBAKoHACGEBAEAqgcAIYoEQACvBgAhrQQBAL8GACHmBAEAvwYAIegEAADFB-gEIukEAQDGBwAh6gRAAL0HACEDAQAAnAgAIOkEAACSCAAg6gQAAJIIACAMAQAAsAYAIIAEAADEBwAwgQQAAIMBABCCBAAAxAcAMIMEAQAAAAGEBAEAqgcAIYoEQACvBgAhrQQBAL8GACHmBAEAvwYAIegEAADFB-gEIukEAQDGBwAh6gRAAL0HACEDAAAAgwEAIAMAAIQBADAEAACFAQAgAwAAABIAIAMAABMAMAQAABQAIAwHAAC-BwAgDQAAsAYAIIAEAADBBwAwgQQAAIgBABCCBAAAwQcAMIMEAQCqBwAhigRAAK8GACHPBAEAqgcAIdIEAQCuBgAh0wQBAKoHACGfBQAAwgefBSKhBQAAwwehBSIDBwAAjQ4AIA0AAJwIACDSBAAAkggAIAMAAACIAQAgAwAAiQEAMAQAAAEAIAMAAABMACADAABNADAEAABOACAJAQAAsAYAIIAEAADABwAwgQQAAIwBABCCBAAAwAcAMIMEAQCqBwAhhAQBAKoHACGKBEAArwYAIZcEAQC_BgAhmARAAK8GACEBAQAAnAgAIAkBAACwBgAggAQAAMAHADCBBAAAjAEAEIIEAADABwAwgwQBAAAAAYQEAQCqBwAhigRAAK8GACGXBAEAAAABmARAAK8GACEDAAAAjAEAIAMAAI0BADAEAACOAQAgAQAAAAUAIAEAAAAJACABAAAAGAAgAQAAAB8AIAEAAAA7ACABAAAATAAgAQAAAGoAIAEAAACDAQAgAQAAABIAIAEAAACIAQAgAQAAAEwAIAEAAACMAQAgEgcAAL4HACAJAAC_BwAgCwAAzAYAIIAEAAC6BwAwgQQAAJwBABCCBAAAugcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIcEEAAC8B4YFItMEAQCqBwAh1AQQALsHACHVBAEAvwYAId8EQAC9BwAhgQVAAK8GACGCBUAArwYAIYMFQACvBgAhhAVAAK8GACEEBwAAjQ4AIAkAAI4OACALAAD2CgAg3wQAAJIIACATBwAAvgcAIAkAAL8HACALAADMBgAggAQAALoHADCBBAAAnAEAEIIEAAC6BwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACHBBAAAvAeGBSLTBAEAqgcAIdQEEAC7BwAh1QQBAL8GACHfBEAAvQcAIYEFQACvBgAhggVAAK8GACGDBUAArwYAIYQFQACvBgAhogUAALkHACADAAAAnAEAIAMAAJ0BADAEAACeAQAgAwAAAAkAIAMAAAoAMAQAAAsAIAMAAACIAQAgAwAAiQEAMAQAAAEAIAEAAACcAQAgAQAAAAkAIAEAAACIAQAgAQAAAAEAIAMAAACIAQAgAwAAiQEAMAQAAAEAIAMAAACIAQAgAwAAiQEAMAQAAAEAIAMAAACIAQAgAwAAiQEAMAQAAAEAIAkHAADjCAAgDQAAowoAIIMEAQAAAAGKBEAAAAABzwQBAAAAAdIEAQAAAAHTBAEAAAABnwUAAACfBQKhBQAAAKEFAgE9AACpAQAgB4MEAQAAAAGKBEAAAAABzwQBAAAAAdIEAQAAAAHTBAEAAAABnwUAAACfBQKhBQAAAKEFAgE9AACrAQAwAT0AAKsBADAJBwAA4QgAIA0AAKEKACCDBAEAlggAIYoEQACZCAAhzwQBAJYIACHSBAEAmAgAIdMEAQCWCAAhnwUAAN4InwUioQUAAN8IoQUiAgAAAAEAID0AAK4BACAHgwQBAJYIACGKBEAAmQgAIc8EAQCWCAAh0gQBAJgIACHTBAEAlggAIZ8FAADeCJ8FIqEFAADfCKEFIgIAAACIAQAgPQAAsAEAIAIAAACIAQAgPQAAsAEAIAMAAAABACBEAACpAQAgRQAArgEAIAEAAAABACABAAAAiAEAIAQMAACKDgAgSgAAjA4AIEsAAIsOACDSBAAAkggAIAqABAAAsgcAMIEEAAC3AQAQggQAALIHADCDBAEAngYAIYoEQAChBgAhzwQBAJ4GACHSBAEAoAYAIdMEAQCeBgAhnwUAALMHnwUioQUAALQHoQUiAwAAAIgBACADAAC2AQAwSQAAtwEAIAMAAACIAQAgAwAAiQEAMAQAAAEAIAEAAABKACABAAAASgAgAwAAAEgAIAMAAEkAMAQAAEoAIAMAAABIACADAABJADAEAABKACADAAAASAAgAwAASQAwBAAASgAgDBMAAIkOACAeAACvDQAggwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAbUEIAAAAAG2BAEAAAAByAQQAAAAAZsFAQAAAAGcBUAAAAABnQUBAAAAAQE9AAC_AQAgCoMEAQAAAAGKBEAAAAABiwRAAAAAAa0EAQAAAAG1BCAAAAABtgQBAAAAAcgEEAAAAAGbBQEAAAABnAVAAAAAAZ0FAQAAAAEBPQAAwQEAMAE9AADBAQAwDBMAAIgOACAeAACkDQAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACG1BCAApwgAIbYEAQCWCAAhyAQQALgJACGbBQEAlggAIZwFQADNCAAhnQUBAJgIACECAAAASgAgPQAAxAEAIAqDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIbUEIACnCAAhtgQBAJYIACHIBBAAuAkAIZsFAQCWCAAhnAVAAM0IACGdBQEAmAgAIQIAAABIACA9AADGAQAgAgAAAEgAID0AAMYBACADAAAASgAgRAAAvwEAIEUAAMQBACABAAAASgAgAQAAAEgAIAcMAACDDgAgSgAAhg4AIEsAAIUOACBcAACEDgAgXQAAhw4AIJwFAACSCAAgnQUAAJIIACANgAQAALEHADCBBAAAzQEAEIIEAACxBwAwgwQBAJ4GACGKBEAAoQYAIYsEQAChBgAhrQQBALIGACG1BCAAtwYAIbYEAQCeBgAhyAQQANEGACGbBQEAsgYAIZwFQADSBgAhnQUBAKAGACEDAAAASAAgAwAAzAEAMEkAAM0BACADAAAASAAgAwAASQAwBAAASgAgAQAAAE4AIAEAAABOACADAAAATAAgAwAATQAwBAAATgAgAwAAAEwAIAMAAE0AMAQAAE4AIAMAAABMACADAABNADAEAABOACAQBgAA0wgAIBwAANIIACAdAACsCQAggwQBAAAAAYoEQAAAAAGLBEAAAAABpgQBAAAAAboEAQAAAAG_BEAAAAABwQQAAACZBQLHBBAAAAAB7QQBAAAAAZYFAQAAAAGXBQEAAAABmQVAAAAAAZoFAQAAAAEBPQAA1QEAIA2DBAEAAAABigRAAAAAAYsEQAAAAAGmBAEAAAABugQBAAAAAb8EQAAAAAHBBAAAAJkFAscEEAAAAAHtBAEAAAABlgUBAAAAAZcFAQAAAAGZBUAAAAABmgUBAAAAAQE9AADXAQAwAT0AANcBADABAAAAUAAgEAYAANAIACAcAADPCAAgHQAAqgkAIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIaYEAQCWCAAhugQBAJgIACG_BEAAmQgAIcEEAADMCJkFIscEEADLCAAh7QQBAJgIACGWBQEAlggAIZcFAQCYCAAhmQVAAM0IACGaBQEAmAgAIQIAAABOACA9AADbAQAgDYMEAQCWCAAhigRAAJkIACGLBEAAmQgAIaYEAQCWCAAhugQBAJgIACG_BEAAmQgAIcEEAADMCJkFIscEEADLCAAh7QQBAJgIACGWBQEAlggAIZcFAQCYCAAhmQVAAM0IACGaBQEAmAgAIQIAAABMACA9AADdAQAgAgAAAEwAID0AAN0BACABAAAAUAAgAwAAAE4AIEQAANUBACBFAADbAQAgAQAAAE4AIAEAAABMACALDAAA_g0AIEoAAIEOACBLAACADgAgXAAA_w0AIF0AAIIOACC6BAAAkggAIMcEAACSCAAg7QQAAJIIACCXBQAAkggAIJkFAACSCAAgmgUAAJIIACAQgAQAAK0HADCBBAAA5QEAEIIEAACtBwAwgwQBAJ4GACGKBEAAoQYAIYsEQAChBgAhpgQBAJ4GACG6BAEAoAYAIb8EQAChBgAhwQQAAK4HmQUixwQQAOMGACHtBAEAoAYAIZYFAQCeBgAhlwUBAKAGACGZBUAA0gYAIZoFAQDiBgAhAwAAAEwAIAMAAOQBADBJAADlAQAgAwAAAEwAIAMAAE0AMAQAAE4AIA0RAACrBwAggAQAAKkHADCBBAAA6wEAEIIEAACpBwAwgwQBAAAAAYYEAACtBoYEIooEQACvBgAhiwRAAK8GACGtBAEAvwYAIa4EAQCuBgAhtQQgAMIGACGUBQEAAAABlQUBAK4GACEBAAAA6AEAIAEAAADoAQAgDREAAKsHACCABAAAqQcAMIEEAADrAQAQggQAAKkHADCDBAEAqgcAIYYEAACtBoYEIooEQACvBgAhiwRAAK8GACGtBAEAvwYAIa4EAQCuBgAhtQQgAMIGACGUBQEAvwYAIZUFAQCuBgAhAxEAAP0NACCuBAAAkggAIJUFAACSCAAgAwAAAOsBACADAADsAQAwBAAA6AEAIAMAAADrAQAgAwAA7AEAMAQAAOgBACADAAAA6wEAIAMAAOwBADAEAADoAQAgChEAAPwNACCDBAEAAAABhgQAAACGBAKKBEAAAAABiwRAAAAAAa0EAQAAAAGuBAEAAAABtQQgAAAAAZQFAQAAAAGVBQEAAAABAT0AAPABACAJgwQBAAAAAYYEAAAAhgQCigRAAAAAAYsEQAAAAAGtBAEAAAABrgQBAAAAAbUEIAAAAAGUBQEAAAABlQUBAAAAAQE9AADyAQAwAT0AAPIBADAKEQAA7w0AIIMEAQCWCAAhhgQAAJcIhgQiigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhrgQBAJgIACG1BCAApwgAIZQFAQCWCAAhlQUBAJgIACECAAAA6AEAID0AAPUBACAJgwQBAJYIACGGBAAAlwiGBCKKBEAAmQgAIYsEQACZCAAhrQQBAJYIACGuBAEAmAgAIbUEIACnCAAhlAUBAJYIACGVBQEAmAgAIQIAAADrAQAgPQAA9wEAIAIAAADrAQAgPQAA9wEAIAMAAADoAQAgRAAA8AEAIEUAAPUBACABAAAA6AEAIAEAAADrAQAgBQwAAOwNACBKAADuDQAgSwAA7Q0AIK4EAACSCAAglQUAAJIIACAMgAQAAKgHADCBBAAA_gEAEIIEAACoBwAwgwQBAJ4GACGGBAAAnwaGBCKKBEAAoQYAIYsEQAChBgAhrQQBALIGACGuBAEAoAYAIbUEIAC3BgAhlAUBALIGACGVBQEAoAYAIQMAAADrAQAgAwAA_QEAMEkAAP4BACADAAAA6wEAIAMAAOwBADAEAADoAQAgAQAAACUAIAEAAAAlACADAAAAIwAgAwAAJAAwBAAAJQAgAwAAACMAIAMAACQAMAQAACUAIAMAAAAjACADAAAkADAEAAAlACAUBQAA5A0AIBIAAOMNACAUAADmDQAgFQAA5Q0AIBoAAOgNACAbAADnDQAgHwAA6Q0AICgAAOoNACApAADrDQAggwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAcEEAAAAlAUCjQUBAAAAAY4FEAAAAAGPBQIAAAABkAVAAAAAAZEFQAAAAAGSBSAAAAABAT0AAIYCACALgwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAcEEAAAAlAUCjQUBAAAAAY4FEAAAAAGPBQIAAAABkAVAAAAAAZEFQAAAAAGSBSAAAAABAT0AAIgCADABPQAAiAIAMBQFAAD5DAAgEgAA-AwAIBQAAPsMACAVAAD6DAAgGgAA_QwAIBsAAPwMACAfAAD-DAAgKAAA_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_gQBAAAAAf8EQAAAAAGABUAAAAABAT0AAMgCACALgwQBAAAAAYoEQAAAAAGLBEAAAAABogQgAAAAAbYEAQAAAAH7BAAAAPsEAvwEAQAAAAH9BAEAAAAB_gQBAAAAAf8EQAAAAAGABUAAAAABAT0AAMoCADABPQAAygIAMA0TAADWDAAgFAAA1wwAIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIaIEIACnCAAhtgQBAJYIACH7BAAA1Qz7BCL8BAEAlggAIf0EAQCWCAAh_gQBAJYIACH_BEAAzQgAIYAFQADNCAAhAgAAACsAID0AAM0CACALgwQBAJYIACGKBEAAmQgAIYsEQACZCAAhogQgAKcIACG2BAEAlggAIfsEAADVDPsEIvwEAQCWCAAh_QQBAJYIACH-BAEAlggAIf8EQADNCAAhgAVAAM0IACECAAAAKQAgPQAAzwIAIAIAAAApACA9AADPAgAgAwAAACsAIEQAAMgCACBFAADNAgAgAQAAACsAIAEAAAApACAFDAAA0gwAIEoAANQMACBLAADTDAAg_wQAAJIIACCABQAAkggAIA6ABAAAmAcAMIEEAADWAgAQggQAAJgHADCDBAEAngYAIYoEQAChBgAhiwRAAKEGACGiBCAAtwYAIbYEAQCeBgAh-wQAAJkH-wQi_AQBALIGACH9BAEAsgYAIf4EAQCyBgAh_wRAANIGACGABUAA0gYAIQMAAAApACADAADVAgAwSQAA1gIAIAMAAAApACADAAAqADAEAAArACABAAAALwAgAQAAAC8AIAMAAAAtACADAAAuADAEAAAvACADAAAALQAgAwAALgAwBAAALwAgAwAAAC0AIAMAAC4AMAQAAC8AIA4TAADPDAAgKgAA0AwAICsAANEMACCDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABtgQBAAAAAcEEAAAA-gQC9AQBAAAAAfUEAQAAAAH2BEAAAAAB9wRAAAAAAfgEAQAAAAEBPQAA3gIAIAuDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABtgQBAAAAAcEEAAAA-gQC9AQBAAAAAfUEAQAAAAH2BEAAAAAB9wRAAAAAAfgEAQAAAAEBPQAA4AIAMAE9AADgAgAwAQAAACkAIA4TAADDDAAgKgAAxAwAICsAAMUMACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIbYEAQCWCAAhwQQAAMIM-gQi9AQBAJgIACH1BAEAmAgAIfYEQACZCAAh9wRAAJkIACH4BAEAmAgAIQIAAAAvACA9AADkAgAgC4MEAQCWCAAhigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhtgQBAJYIACHBBAAAwgz6BCL0BAEAmAgAIfUEAQCYCAAh9gRAAJkIACH3BEAAmQgAIfgEAQCYCAAhAgAAAC0AID0AAOYCACACAAAALQAgPQAA5gIAIAEAAAApACADAAAALwAgRAAA3gIAIEUAAOQCACABAAAALwAgAQAAAC0AIAYMAAC_DAAgSgAAwQwAIEsAAMAMACD0BAAAkggAIPUEAACSCAAg-AQAAJIIACAOgAQAAJQHADCBBAAA7gIAEIIEAACUBwAwgwQBAJ4GACGKBEAAoQYAIYsEQAChBgAhrQQBALIGACG2BAEAngYAIcEEAACVB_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_gjoBCLpBAEAmAgAIeoEQADNCAAhAgAAAIUBACA9AADBAwAgCIMEAQCWCAAhhAQBAJYIACGKBEAAmQgAIa0EAQCWCAAh5gQBAJYIACHoBAAA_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_gMAIAaDBAEAAAABigRAAAAAAcwEAQAAAAHPBAEAAAAB0QQAAADRBALSBAEAAAABAT0AAIAEADABPQAAgAQAMAgIAADYCQAgDQAA9AkAIIMEAQCWCAAhigRAAJkIACHMBAEAlggAIc8EAQCWCAAh0QQAANYJ0QQi0gQBAJgIACECAAAAGgAgPQAAgwQAIAaDBAEAlggAIYoEQACZCAAhzAQBAJYIACHPBAEAlggAIdEEAADWCdEEItIEAQCYCAAhAgAAABgAID0AAIUEACACAAAAGAAgPQAAhQQAIAMAAAAaACBEAAD-AwAgRQAAgwQAIAEAAAAaACABAAAAGAAgBAwAAKAMACBKAACiDAAgSwAAoQwAINIEAACSCAAgCYAEAADyBgAwgQQAAIwEABCCBAAA8gYAMIMEAQCeBgAhigRAAKEGACHMBAEAngYAIc8EAQCeBgAh0QQAAPMG0QQi0gQBAKAGACEDAAAAGAAgAwAAiwQAMEkAAIwEACADAAAAGAAgAwAAGQAwBAAAGgAgAQAAAA8AIAEAAAAPACADAAAADQAgAwAADgAwBAAADwAgAwAAAA0AIAMAAA4AMAQAAA8AIAMAAAANACADAAAOADAEAAAPACAHCAAA0goAIAoAAIQKACCDBAEAAAABigRAAAAAAcwEAQAAAAHNBAEAAAABzgQQAAAAAQE9AACUBAAgBYMEAQAAAAGKBEAAAAABzAQBAAAAAc0EAQAAAAHOBBAAAAABAT0AAJYEADABPQAAlgQAMAcIAADQCgAgCgAAggoAIIMEAQCWCAAhigRAAJkIACHMBAEAlggAIc0EAQCWCAAhzgQQALgJACECAAAADwAgPQAAmQQAIAWDBAEAlggAIYoEQACZCAAhzAQBAJYIACHNBAEAlggAIc4EEAC4CQAhAgAAAA0AID0AAJsEACACAAAADQAgPQAAmwQAIAMAAAAPACBEAACUBAAgRQAAmQQAIAEAAAAPACABAAAADQAgBQwAAJsMACBKAACeDAAgSwAAnQwAIFwAAJwMACBdAACfDAAgCIAEAADxBgAwgQQAAKIEABCCBAAA8QYAMIMEAQCeBgAhigRAAKEGACHMBAEAngYAIc0EAQCeBgAhzgQQANEGACEDAAAADQAgAwAAoQQAMEkAAKIEACADAAAADQAgAwAADgAwBAAADwAgAQAAAFUAIAEAAABVACADAAAAUwAgAwAAVAAwBAAAVQAgAwAAAFMAIAMAAFQAMAQAAFUAIAMAAABTACADAABUADAEAABVACAOEwAAmAwAICYAAJkMACAnAACaDAAggwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAa4EAQAAAAG1BCAAAAABtgQBAAAAAcgEEAAAAAHJBAIAAAABygRAAAAAAcsEQAAAAAEBPQAAqgQAIAuDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABrgQBAAAAAbUEIAAAAAG2BAEAAAAByAQQAAAAAckEAgAAAAHKBEAAAAABywRAAAAAAQE9AACsBAAwAT0AAKwEADAOEwAAgAwAICYAAIEMACAnAACCDAAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACGuBAEAmAgAIbUEIACnCAAhtgQBAJYIACHIBBAAuAkAIckEAgCGCwAhygRAAM0IACHLBEAAzQgAIQIAAABVACA9AACvBAAgC4MEAQCWCAAhigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhrgQBAJgIACG1BCAApwgAIbYEAQCWCAAhyAQQALgJACHJBAIAhgsAIcoEQADNCAAhywRAAM0IACECAAAAUwAgPQAAsQQAIAIAAABTACA9AACxBAAgAwAAAFUAIEQAAKoEACBFAACvBAAgAQAAAFUAIAEAAABTACAJDAAA-wsAIEoAAP4LACBLAAD9CwAgXAAA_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_BEAAzQgAIcEEAACLCcEEIgIAAABsACA9AADxBAAgCYMEAQCWCAAhigRAAJkIACGLBEAAmQgAIaYEAQCWCAAhvAQBAJYIACG9BBAAywgAIb4EQACZCAAhvwRAAM0IACHBBAAAiwnBBCICAAAAagAgPQAA8wQAIAIAAABqACA9AADzBAAgAwAAAGwAIEQAAOwEACBFAADxBAAgAQAAAGwAIAEAAABqACAHDAAAwQsAIEoAAMQLACBLAADDCwAgXAAAwgsAIF0AAMULACC9BAAAkggAIL8EAACSCAAgDIAEAADnBgAwgQQAAPoEABCCBAAA5wYAMIMEAQCeBgAhigRAAKEGACGLBEAAoQYAIaYEAQCeBgAhvAQBAJ4GACG9BBAA4wYAIb4EQAChBgAhvwRAANIGACHBBAAA6AbBBCIDAAAAagAgAwAA-QQAMEkAAPoEACADAAAAagAgAwAAawAwBAAAbAAgAQAAAGEAIAEAAABhACADAAAAXwAgAwAAYAAwBAAAYQAgAwAAAF8AIAMAAGAAMAQAAGEAIAMAAABfACADAABgADAEAABhACALIQAAnQkAICMAAMALACAkAACeCQAggwQBAAAAAYoEQAAAAAGLBEAAAAABtwQBAAAAAbgEAQAAAAG5BAEAAAABugQBAAAAAbsEEAAAAAEBPQAAggUAIAiDBAEAAAABigRAAAAAAYsEQAAAAAG3BAEAAAABuAQBAAAAAbkEAQAAAAG6BAEAAAABuwQQAAAAAQE9AACEBQAwAT0AAIQFADABAAAAWwAgCyEAAJoJACAjAAC_CwAgJAAAmwkAIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIbcEAQCWCAAhuAQBAJYIACG5BAEAmAgAIboEAQCYCAAhuwQQAMsIACECAAAAYQAgPQAAiAUAIAiDBAEAlggAIYoEQACZCAAhiwRAAJkIACG3BAEAlggAIbgEAQCWCAAhuQQBAJgIACG6BAEAmAgAIbsEEADLCAAhAgAAAF8AID0AAIoFACACAAAAXwAgPQAAigUAIAEAAABbACADAAAAYQAgRAAAggUAIEUAAIgFACABAAAAYQAgAQAAAF8AIAgMAAC6CwAgSgAAvQsAIEsAALwLACBcAAC7CwAgXQAAvgsAILkEAACSCAAgugQAAJIIACC7BAAAkggAIAuABAAA4QYAMIEEAACSBQAQggQAAOEGADCDBAEAngYAIYoEQAChBgAhiwRAAKEGACG3BAEAngYAIbgEAQCeBgAhuQQBAOIGACG6BAEAoAYAIbsEEADjBgAhAwAAAF8AIAMAAJEFADBJAACSBQAgAwAAAF8AIAMAAGAAMAQAAGEAIAEAAAA1ACABAAAANQAgAwAAADMAIAMAADQAMAQAADUAIAMAAAAzACADAAA0ADAEAAA1ACADAAAAMwAgAwAANAAwBAAANQAgCxMAALcLACAZAAC4CwAgGgAAuQsAIIMEAQAAAAGKBEAAAAABiwRAAAAAAa0EAQAAAAGuBAEAAAABtAQCAAAAAbUEIAAAAAG2BAEAAAABAT0AAJoFACAIgwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAa4EAQAAAAG0BAIAAAABtQQgAAAAAbYEAQAAAAEBPQAAnAUAMAE9AACcBQAwCxMAAJkLACAZAACaCwAgGgAAmwsAIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhrgQBAJgIACG0BAIAtwkAIbUEIACnCAAhtgQBAJYIACECAAAANQAgPQAAnwUAIAiDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIa4EAQCYCAAhtAQCALcJACG1BCAApwgAIbYEAQCWCAAhAgAAADMAID0AAKEFACACAAAAMwAgPQAAoQUAIAMAAAA1ACBEAACaBQAgRQAAnwUAIAEAAAA1ACABAAAAMwAgBgwAAJQLACBKAACXCwAgSwAAlgsAIFwAAJULACBdAACYCwAgrgQAAJIIACALgAQAAOAGADCBBAAAqAUAEIIEAADgBgAwgwQBAJ4GACGKBEAAoQYAIYsEQAChBgAhrQQBALIGACGuBAEAoAYAIbQEAgDQBgAhtQQgALcGACG2BAEAngYAIQMAAAAzACADAACnBQAwSQAAqAUAIAMAAAAzACADAAA0ADAEAAA1ACABAAAAOQAgAQAAADkAIAMAAAA3ACADAAA4ADAEAAA5ACADAAAANwAgAwAAOAAwBAAAOQAgAwAAADcAIAMAADgAMAQAADkAIA4WAACSCwAgGAAAkwsAIIMEAQAAAAGKBEAAAAABiwRAAAAAAawEAQAAAAGtBAEAAAABrgQBAAAAAbAEAAAAsAQCsQQBAAAAAbIEAQAAAAGzBAIAAAABtAQCAAAAAbUEIAAAAAEBPQAAsAUAIAyDBAEAAAABigRAAAAAAYsEQAAAAAGsBAEAAAABrQQBAAAAAa4EAQAAAAGwBAAAALAEArEEAQAAAAGyBAEAAAABswQCAAAAAbQEAgAAAAG1BCAAAAABAT0AALIFADABPQAAsgUAMA4WAACHCwAgGAAAiAsAIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIawEAQCWCAAhrQQBAJYIACGuBAEAmAgAIbAEAACFC7AEIrEEAQCYCAAhsgQBAJgIACGzBAIAhgsAIbQEAgC3CQAhtQQgAKcIACECAAAAOQAgPQAAtQUAIAyDBAEAlggAIYoEQACZCAAhiwRAAJkIACGsBAEAlggAIa0EAQCWCAAhrgQBAJgIACGwBAAAhQuwBCKxBAEAmAgAIbIEAQCYCAAhswQCAIYLACG0BAIAtwkAIbUEIACnCAAhAgAAADcAID0AALcFACACAAAANwAgPQAAtwUAIAMAAAA5ACBEAACwBQAgRQAAtQUAIAEAAAA5ACABAAAANwAgCQwAAIALACBKAACDCwAgSwAAggsAIFwAAIELACBdAACECwAgrgQAAJIIACCxBAAAkggAILIEAACSCAAgswQAAJIIACAPgAQAANkGADCBBAAAvgUAEIIEAADZBgAwgwQBAJ4GACGKBEAAoQYAIYsEQAChBgAhrAQBAJ4GACGtBAEAsgYAIa4EAQCgBgAhsAQAANoGsAQisQQBAKAGACGyBAEAoAYAIbMEAgDbBgAhtAQCANAGACG1BCAAtwYAIQMAAAA3ACADAAC9BQAwSQAAvgUAIAMAAAA3ACADAAA4ADAEAAA5ACABAAAAPQAgAQAAAD0AIAMAAAA7ACADAAA8ADAEAAA9ACADAAAAOwAgAwAAPAAwBAAAPQAgAwAAADsAIAMAADwAMAQAAD0AIAsGAAD_CgAgFwAAvAkAIIMEAQAAAAGKBEAAAAABiwRAAAAAAaYEAQAAAAGnBAEAAAABqAQCAAAAAakEEAAAAAGqBCAAAAABqwRAAAAAAQE9AADGBQAgCYMEAQAAAAGKBEAAAAABiwRAAAAAAaYEAQAAAAGnBAEAAAABqAQCAAAAAakEEAAAAAGqBCAAAAABqwRAAAAAAQE9AADIBQAwAT0AAMgFADALBgAA_goAIBcAALoJACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGmBAEAlggAIacEAQCWCAAhqAQCALcJACGpBBAAuAkAIaoEIACnCAAhqwRAAM0IACECAAAAPQAgPQAAywUAIAmDBAEAlggAIYoEQACZCAAhiwRAAJkIACGmBAEAlggAIacEAQCWCAAhqAQCALcJACGpBBAAuAkAIaoEIACnCAAhqwRAAM0IACECAAAAOwAgPQAAzQUAIAIAAAA7ACA9AADNBQAgAwAAAD0AIEQAAMYFACBFAADLBQAgAQAAAD0AIAEAAAA7ACAGDAAA-QoAIEoAAPwKACBLAAD7CgAgXAAA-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-wUAIAIAAACMAQAgPQAA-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_BgAhmgQBAL8GACGbBAEAvwYAIZwEAQCuBgAhngQAAMAGngQioAQAAMEGoAQioQQBAK4GACGiBCAAwgYAIakFAABQACCqBQAAUAAgCIAEAACxBgAwgQQAAIIGABCCBAAAsQYAMIMEAQCeBgAhhAQBAJ4GACGKBEAAoQYAIZcEAQCyBgAhmARAAKEGACEODAAAowYAIEoAAKsGACBLAACrBgAgjAQBAAAAAY0EAQAAAASOBAEAAAAEjwQBAAAAAZAEAQAAAAGRBAEAAAABkgQBAAAAAZMEAQCzBgAhlAQBAAAAAZUEAQAAAAGWBAEAAAABDgwAAKMGACBKAACrBgAgSwAAqwYAIIwEAQAAAAGNBAEAAAAEjgQBAAAABI8EAQAAAAGQBAEAAAABkQQBAAAAAZIEAQAAAAGTBAEAswYAIZQEAQAAAAGVBAEAAAABlgQBAAAAAQ6ABAAAtAYAMIEEAADsBQAQggQAALQGADCDBAEAngYAIYoEQAChBgAhiwRAAKEGACGZBAEAsgYAIZoEAQCyBgAhmwQBALIGACGcBAEAoAYAIZ4EAAC1Bp4EIqAEAAC2BqAEIqEEAQCgBgAhogQgALcGACEHDAAAowYAIEoAAL0GACBLAAC9BgAgjAQAAACeBAKNBAAAAJ4ECI4EAAAAngQIkwQAALwGngQiBwwAAKMGACBKAAC7BgAgSwAAuwYAIIwEAAAAoAQCjQQAAACgBAiOBAAAAKAECJMEAAC6BqAEIgUMAACjBgAgSgAAuQYAIEsAALkGACCMBCAAAAABkwQgALgGACEFDAAAowYAIEoAALkGACBLAAC5BgAgjAQgAAAAAZMEIAC4BgAhAowEIAAAAAGTBCAAuQYAIQcMAACjBgAgSgAAuwYAIEsAALsGACCMBAAAAKAEAo0EAAAAoAQIjgQAAACgBAiTBAAAugagBCIEjAQAAACgBAKNBAAAAKAECI4EAAAAoAQIkwQAALsGoAQiBwwAAKMGACBKAAC9BgAgSwAAvQYAIIwEAAAAngQCjQQAAACeBAiOBAAAAJ4ECJMEAAC8Bp4EIgSMBAAAAJ4EAo0EAAAAngQIjgQAAACeBAiTBAAAvQaeBCIbAgAAwwYAIAUAAMQGACAPAADFBgAgEAAAxgYAIC0AAMcGACAuAADIBgAgLwAAyQYAIDAAAMoGACAxAADLBgAgMgAAzAYAIDMAAM0GACA0AADJBgAgNQAAzgYAIIAEAAC-BgAwgQQAAFAAEIIEAAC-BgAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhmQQBAL8GACGaBAEAvwYAIZsEAQC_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_wYAIEsAAP8GACCMBAAAANcEAo0EAAAA1wQIjgQAAADXBAiTBAAA_gbXBCIHDAAAowYAIEoAAP0GACBLAAD9BgAgjAQAAADdBAKNBAAAAN0ECI4EAAAA3QQIkwQAAPwG3QQiBwwAAKYGACBKAAD7BgAgSwAA-wYAIIwEAAAA3gQDjQQAAADeBAmOBAAAAN4ECZMEAAD6Bt4EIwcMAACmBgAgSgAA-wYAIEsAAPsGACCMBAAAAN4EA40EAAAA3gQJjgQAAADeBAmTBAAA-gbeBCMEjAQAAADeBAONBAAAAN4ECY4EAAAA3gQJkwQAAPsG3gQjBwwAAKMGACBKAAD9BgAgSwAA_QYAIIwEAAAA3QQCjQQAAADdBAiOBAAAAN0ECJMEAAD8Bt0EIgSMBAAAAN0EAo0EAAAA3QQIjgQAAADdBAiTBAAA_QbdBCIHDAAAowYAIEoAAP8GACBLAAD_BgAgjAQAAADXBAKNBAAAANcECI4EAAAA1wQIkwQAAP4G1wQiBIwEAAAA1wQCjQQAAADXBAiOBAAAANcECJMEAAD_BtcEIguABAAAgAcAMIEEAADgAwAQggQAAIAHADCDBAEAngYAIYQEAQCeBgAhigRAAKEGACHBBAAAggfmBCLNBAEAngYAIeEEQAChBgAh4gRAANIGACHkBAAAgQfkBCIHDAAAowYAIEoAAIYHACBLAACGBwAgjAQAAADkBAKNBAAAAOQECI4EAAAA5AQIkwQAAIUH5AQiBwwAAKMGACBKAACEBwAgSwAAhAcAIIwEAAAA5gQCjQQAAADmBAiOBAAAAOYECJMEAACDB-YEIgcMAACjBgAgSgAAhAcAIEsAAIQHACCMBAAAAOYEAo0EAAAA5gQIjgQAAADmBAiTBAAAgwfmBCIEjAQAAADmBAKNBAAAAOYECI4EAAAA5gQIkwQAAIQH5gQiBwwAAKMGACBKAACGBwAgSwAAhgcAIIwEAAAA5AQCjQQAAADkBAiOBAAAAOQECJMEAACFB-QEIgSMBAAAAOQEAo0EAAAA5AQIjgQAAADkBAiTBAAAhgfkBCILgAQAAIcHADCBBAAAygMAEIIEAACHBwAwgwQBAJ4GACGEBAEAngYAIYoEQAChBgAhrQQBALIGACHmBAEAsgYAIegEAACIB-gEIukEAQDiBgAh6gRAANIGACEHDAAAowYAIEoAAIoHACBLAACKBwAgjAQAAADoBAKNBAAAAOgECI4EAAAA6AQIkwQAAIkH6AQiBwwAAKMGACBKAACKBwAgSwAAigcAIIwEAAAA6AQCjQQAAADoBAiOBAAAAOgECJMEAACJB-gEIgSMBAAAAOgEAo0EAAAA6AQIjgQAAADoBAiTBAAAigfoBCILgAQAAIsHADCBBAAAtAMAEIIEAACLBwAwgwQBAJ4GACGKBEAAoQYAIYsEQAChBgAhrQQBALIGACG1BCAAtwYAIbYEAQDiBgAh6wQBALIGACHsBEAA0gYAIQ2ABAAAjAcAMIEEAACcAwAQggQAAIwHADCDBAEAngYAIYoEQAChBgAhiwRAAKEGACGsBAEA4gYAIa0EAQCyBgAhrgQBAKAGACG1BCAAtwYAIbYEAQCeBgAh7QQBALIGACHvBAAAjQfvBCIHDAAAowYAIEoAAI8HACBLAACPBwAgjAQAAADvBAKNBAAAAO8ECI4EAAAA7wQIkwQAAI4H7wQiBwwAAKMGACBKAACPBwAgSwAAjwcAIIwEAAAA7wQCjQQAAADvBAiOBAAAAO8ECJMEAACOB-8EIgSMBAAAAO8EAo0EAAAA7wQIjgQAAADvBAiTBAAAjwfvBCIJgAQAAJAHADCBBAAAhAMAEIIEAACQBwAwgwQBAJ4GACGmBAEAngYAIcEEAACRB_IEIvAEAQCeBgAh8gRAAKEGACHzBAEA4gYAIQcMAACjBgAgSgAAkwcAIEsAAJMHACCMBAAAAPIEAo0EAAAA8gQIjgQAAADyBAiTBAAAkgfyBCIHDAAAowYAIEoAAJMHACBLAACTBwAgjAQAAADyBAKNBAAAAPIECI4EAAAA8gQIkwQAAJIH8gQiBIwEAAAA8gQCjQQAAADyBAiOBAAAAPIECJMEAACTB_IEIg6ABAAAlAcAMIEEAADuAgAQggQAAJQHADCDBAEAngYAIYoEQAChBgAhiwRAAKEGACGtBAEAsgYAIbYEAQCeBgAhwQQAAJUH-gQi9AQBAOIGACH1BAEAoAYAIfYEQAChBgAh9wRAAKEGACH4BAEAoAYAIQcMAACjBgAgSgAAlwcAIEsAAJcHACCMBAAAAPoEAo0EAAAA-gQIjgQAAAD6BAiTBAAAlgf6BCIHDAAAowYAIEoAAJcHACBLAACXBwAgjAQAAAD6BAKNBAAAAPoECI4EAAAA-gQIkwQAAJYH-gQiBIwEAAAA-gQCjQQAAAD6BAiOBAAAAPoECJMEAACXB_oEIg6ABAAAmAcAMIEEAADWAgAQggQAAJgHADCDBAEAngYAIYoEQAChBgAhiwRAAKEGACGiBCAAtwYAIbYEAQCeBgAh-wQAAJkH-wQi_AQBALIGACH9BAEAsgYAIf4EAQCyBgAh_wRAANIGACGABUAA0gYAIQcMAACjBgAgSgAAmwcAIEsAAJsHACCMBAAAAPsEAo0EAAAA-wQIjgQAAAD7BAiTBAAAmgf7BCIHDAAAowYAIEoAAJsHACBLAACbBwAgjAQAAAD7BAKNBAAAAPsECI4EAAAA-wQIkwQAAJoH-wQiBIwEAAAA-wQCjQQAAAD7BAiOBAAAAPsECJMEAACbB_sEIg-ABAAAnAcAMIEEAADAAgAQggQAAJwHADCDBAEAngYAIYoEQAChBgAhiwRAAKEGACHBBAAAnQeGBSLTBAEAngYAIdQEEADRBgAh1QQBALIGACHfBEAA0gYAIYEFQAChBgAhggVAAKEGACGDBUAAoQYAIYQFQAChBgAhBwwAAKMGACBKAACfBwAgSwAAnwcAIIwEAAAAhgUCjQQAAACGBQiOBAAAAIYFCJMEAACeB4YFIgcMAACjBgAgSgAAnwcAIEsAAJ8HACCMBAAAAIYFAo0EAAAAhgUIjgQAAACGBQiTBAAAngeGBSIEjAQAAACGBQKNBAAAAIYFCI4EAAAAhgUIkwQAAJ8HhgUiEIAEAACgBwAwgQQAAKoCABCCBAAAoAcAMIMEAQCeBgAhigRAAKEGACGLBEAAoQYAIaYEAQCeBgAhtgQBAJ4GACG-BEAA0gYAIcEEAAChB4cFIocFQAChBgAhiAVAANIGACGJBUAA0gYAIYoFIAC3BgAhiwUgALcGACGMBSAAtwYAIQcMAACjBgAgSgAAowcAIEsAAKMHACCMBAAAAIcFAo0EAAAAhwUIjgQAAACHBQiTBAAAogeHBSIHDAAAowYAIEoAAKMHACBLAACjBwAgjAQAAACHBQKNBAAAAIcFCI4EAAAAhwUIkwQAAKIHhwUiBIwEAAAAhwUCjQQAAACHBQiOBAAAAIcFCJMEAACjB4cFIg6ABAAApAcAMIEEAACUAgAQggQAAKQHADCDBAEAngYAIYoEQAChBgAhiwRAAKEGACGtBAEAsgYAIcEEAAClB5QFIo0FAQCeBgAhjgUQANEGACGPBQIA2wYAIZAFQADSBgAhkQVAANIGACGSBSAAtwYAIQcMAACjBgAgSgAApwcAIEsAAKcHACCMBAAAAJQFAo0EAAAAlAUIjgQAAACUBQiTBAAApgeUBSIHDAAAowYAIEoAAKcHACBLAACnBwAgjAQAAACUBQKNBAAAAJQFCI4EAAAAlAUIkwQAAKYHlAUiBIwEAAAAlAUCjQQAAACUBQiOBAAAAJQFCJMEAACnB5QFIgyABAAAqAcAMIEEAAD-AQAQggQAAKgHADCDBAEAngYAIYYEAACfBoYEIooEQAChBgAhiwRAAKEGACGtBAEAsgYAIa4EAQCgBgAhtQQgALcGACGUBQEAsgYAIZUFAQCgBgAhDREAAKsHACCABAAAqQcAMIEEAADrAQAQggQAAKkHADCDBAEAqgcAIYYEAACtBoYEIooEQACvBgAhiwRAAK8GACGtBAEAvwYAIa4EAQCuBgAhtQQgAMIGACGUBQEAvwYAIZUFAQCuBgAhCIwEAQAAAAGNBAEAAAAEjgQBAAAABI8EAQAAAAGQBAEAAAABkQQBAAAAAZIEAQAAAAGTBAEArAcAIQOjBAAAIwAgpAQAACMAIKUEAAAjACAIjAQBAAAAAY0EAQAAAASOBAEAAAAEjwQBAAAAAZAEAQAAAAGRBAEAAAABkgQBAAAAAZMEAQCsBwAhEIAEAACtBwAwgQQAAOUBABCCBAAArQcAMIMEAQCeBgAhigRAAKEGACGLBEAAoQYAIaYEAQCeBgAhugQBAKAGACG_BEAAoQYAIcEEAACuB5kFIscEEADjBgAh7QQBAKAGACGWBQEAngYAIZcFAQCgBgAhmQVAANIGACGaBQEA4gYAIQcMAACjBgAgSgAAsAcAIEsAALAHACCMBAAAAJkFAo0EAAAAmQUIjgQAAACZBQiTBAAArweZBSIHDAAAowYAIEoAALAHACBLAACwBwAgjAQAAACZBQKNBAAAAJkFCI4EAAAAmQUIkwQAAK8HmQUiBIwEAAAAmQUCjQQAAACZBQiOBAAAAJkFCJMEAACwB5kFIg2ABAAAsQcAMIEEAADNAQAQggQAALEHADCDBAEAngYAIYoEQAChBgAhiwRAAKEGACGtBAEAsgYAIbUEIAC3BgAhtgQBAJ4GACHIBBAA0QYAIZsFAQCyBgAhnAVAANIGACGdBQEAoAYAIQqABAAAsgcAMIEEAAC3AQAQggQAALIHADCDBAEAngYAIYoEQAChBgAhzwQBAJ4GACHSBAEAoAYAIdMEAQCeBgAhnwUAALMHnwUioQUAALQHoQUiBwwAAKMGACBKAAC4BwAgSwAAuAcAIIwEAAAAnwUCjQQAAACfBQiOBAAAAJ8FCJMEAAC3B58FIgcMAACjBgAgSgAAtgcAIEsAALYHACCMBAAAAKEFAo0EAAAAoQUIjgQAAAChBQiTBAAAtQehBSIHDAAAowYAIEoAALYHACBLAAC2BwAgjAQAAAChBQKNBAAAAKEFCI4EAAAAoQUIkwQAALUHoQUiBIwEAAAAoQUCjQQAAAChBQiOBAAAAKEFCJMEAAC2B6EFIgcMAACjBgAgSgAAuAcAIEsAALgHACCMBAAAAJ8FAo0EAAAAnwUIjgQAAACfBQiTBAAAtwefBSIEjAQAAACfBQKNBAAAAJ8FCI4EAAAAnwUIkwQAALgHnwUiAtMEAQAAAAGBBUAAAAABEgcAAL4HACAJAAC_BwAgCwAAzAYAIIAEAAC6BwAwgQQAAJwBABCCBAAAugcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIcEEAAC8B4YFItMEAQCqBwAh1AQQALsHACHVBAEAvwYAId8EQAC9BwAhgQVAAK8GACGCBUAArwYAIYMFQACvBgAhhAVAAK8GACEIjAQQAAAAAY0EEAAAAASOBBAAAAAEjwQQAAAAAZAEEAAAAAGRBBAAAAABkgQQAAAAAZMEEADWBgAhBIwEAAAAhgUCjQQAAACGBQiOBAAAAIYFCJMEAACfB4YFIgiMBEAAAAABjQRAAAAABY4EQAAAAAWPBEAAAAABkARAAAAAAZEEQAAAAAGSBEAAAAABkwRAANQGACEXBgAAsAYAIA8AAMUGACATAADbBwAgNgAAkQgAIDcAAM0GACCABAAAjwgAMIEEAAAFABCCBAAAjwgAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIaYEAQCqBwAhtgQBAKoHACG-BEAAvQcAIcEEAACQCIcFIocFQACvBgAhiAVAAL0HACGJBUAAvQcAIYoFIADCBgAhiwUgAMIGACGMBSAAwgYAIakFAAAFACCqBQAABQAgA6MEAAANACCkBAAADQAgpQQAAA0AIAkBAACwBgAggAQAAMAHADCBBAAAjAEAEIIEAADABwAwgwQBAKoHACGEBAEAqgcAIYoEQACvBgAhlwQBAL8GACGYBEAArwYAIQwHAAC-BwAgDQAAsAYAIIAEAADBBwAwgQQAAIgBABCCBAAAwQcAMIMEAQCqBwAhigRAAK8GACHPBAEAqgcAIdIEAQCuBgAh0wQBAKoHACGfBQAAwgefBSKhBQAAwwehBSIEjAQAAACfBQKNBAAAAJ8FCI4EAAAAnwUIkwQAALgHnwUiBIwEAAAAoQUCjQQAAAChBQiOBAAAAKEFCJMEAAC2B6EFIgwBAACwBgAggAQAAMQHADCBBAAAgwEAEIIEAADEBwAwgwQBAKoHACGEBAEAqgcAIYoEQACvBgAhrQQBAL8GACHmBAEAvwYAIegEAADFB-gEIukEAQDGBwAh6gRAAL0HACEEjAQAAADoBAKNBAAAAOgECI4EAAAA6AQIkwQAAIoH6AQiCIwEAQAAAAGNBAEAAAAFjgQBAAAABY8EAQAAAAGQBAEAAAABkQQBAAAAAZIEAQAAAAGTBAEAxwcAIQiMBAEAAAABjQQBAAAABY4EAQAAAAWPBAEAAAABkAQBAAAAAZEEAQAAAAGSBAEAAAABkwQBAMcHACEMEwAAyQcAIIAEAADIBwAwgQQAAHAAEIIEAADIBwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhrQQBAL8GACG1BCAAwgYAIbYEAQDGBwAh6wQBAL8GACHsBEAAvQcAIRkFAADEBgAgEgAA9wcAIBQAAPQHACAVAAD4BwAgGgAA7gcAIBsAAPkHACAfAAD6BwAgKAAA-wcAICkAAPwHACCABAAA9QcAMIEEAAAjABCCBAAA9QcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIa0EAQC_BgAhwQQAAPYHlAUijQUBAKoHACGOBRAAuwcAIY8FAgDaBwAhkAVAAL0HACGRBUAAvQcAIZIFIADCBgAhqQUAACMAIKoFAAAjACAPBgAAsAYAICAAAM0HACAiAADOBwAggAQAAMoHADCBBAAAagAQggQAAMoHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGmBAEAqgcAIbwEAQCqBwAhvQQQAMsHACG-BEAArwYAIb8EQAC9BwAhwQQAAMwHwQQiCIwEEAAAAAGNBBAAAAAFjgQQAAAABY8EEAAAAAGQBBAAAAABkQQQAAAAAZIEEAAAAAGTBBAA5QYAIQSMBAAAAMEEAo0EAAAAwQQIjgQAAADBBAiTBAAA6gbBBCITEwAA2wcAICYAANwHACAnAADKBgAggAQAANkHADCBBAAAUwAQggQAANkHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIa4EAQCuBgAhtQQgAMIGACG2BAEAqgcAIcgEEAC7BwAhyQQCANoHACHKBEAAvQcAIcsEQAC9BwAhqQUAAFMAIKoFAABTACADowQAAF8AIKQEAABfACClBAAAXwAgArcEAQAAAAG4BAEAAAABDiEAANIHACAjAADRBwAgJAAA0wcAIIAEAADQBwAwgQQAAF8AEIIEAADQBwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhtwQBAKoHACG4BAEAqgcAIbkEAQDGBwAhugQBAK4GACG7BBAAywcAIREGAACwBgAgIAAAzQcAICIAAM4HACCABAAAygcAMIEEAABqABCCBAAAygcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIaYEAQCqBwAhvAQBAKoHACG9BBAAywcAIb4EQACvBgAhvwRAAL0HACHBBAAAzAfBBCKpBQAAagAgqgUAAGoAIBAgAADNBwAgIgAAzgcAICUAANgHACCABAAA1gcAMIEEAABXABCCBAAA1gcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIbQEAgDVBwAhvAQBAKoHACHEBAEAvwYAIcYEAADXB8YEIscEEAC7BwAhqQUAAFcAIKoFAABXACAMIQAA0gcAICIAAM4HACCABAAA1AcAMIEEAABbABCCBAAA1AcAMIMEAQCqBwAhtAQCANUHACG4BAEAqgcAIcIEAQC_BgAhwwQgAMIGACGpBQAAWwAgqgUAAFsAIAohAADSBwAgIgAAzgcAIIAEAADUBwAwgQQAAFsAEIIEAADUBwAwgwQBAKoHACG0BAIA1QcAIbgEAQCqBwAhwgQBAL8GACHDBCAAwgYAIQiMBAIAAAABjQQCAAAABI4EAgAAAASPBAIAAAABkAQCAAAAAZEEAgAAAAGSBAIAAAABkwQCAKMGACEOIAAAzQcAICIAAM4HACAlAADYBwAggAQAANYHADCBBAAAVwAQggQAANYHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACG0BAIA1QcAIbwEAQCqBwAhxAQBAL8GACHGBAAA1wfGBCLHBBAAuwcAIQSMBAAAAMYEAo0EAAAAxgQIjgQAAADGBAiTBAAA7wbGBCIDowQAAFsAIKQEAABbACClBAAAWwAgERMAANsHACAmAADcBwAgJwAAygYAIIAEAADZBwAwgQQAAFMAEIIEAADZBwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhrQQBAL8GACGuBAEArgYAIbUEIADCBgAhtgQBAKoHACHIBBAAuwcAIckEAgDaBwAhygRAAL0HACHLBEAAvQcAIQiMBAIAAAABjQQCAAAABY4EAgAAAAWPBAIAAAABkAQCAAAAAZEEAgAAAAGSBAIAAAABkwQCAKYGACEZBQAAxAYAIBIAAPcHACAUAAD0BwAgFQAA-AcAIBoAAO4HACAbAAD5BwAgHwAA-gcAICgAAPsHACApAAD8BwAggAQAAPUHADCBBAAAIwAQggQAAPUHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIcEEAAD2B5QFIo0FAQCqBwAhjgUQALsHACGPBQIA2gcAIZAFQAC9BwAhkQVAAL0HACGSBSAAwgYAIakFAAAjACCqBQAAIwAgA6MEAABXACCkBAAAVwAgpQQAAFcAIAKmBAEAAAABlgUBAAAAARMGAACwBgAgHAAA4AcAIB0AAOEHACCABAAA3gcAMIEEAABMABCCBAAA3gcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIaYEAQCqBwAhugQBAK4GACG_BEAArwYAIcEEAADfB5kFIscEEADLBwAh7QQBAK4GACGWBQEAqgcAIZcFAQCuBgAhmQVAAL0HACGaBQEAxgcAIQSMBAAAAJkFAo0EAAAAmQUIjgQAAACZBQiTBAAAsAeZBSIREwAA2wcAIB4AAMkGACCABAAA4gcAMIEEAABIABCCBAAA4gcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIa0EAQC_BgAhtQQgAMIGACG2BAEAqgcAIcgEEAC7BwAhmwUBAL8GACGcBUAAvQcAIZ0FAQCuBgAhqQUAAEgAIKoFAABIACAdAgAAwwYAIAUAAMQGACAPAADFBgAgEAAAxgYAIC0AAMcGACAuAADIBgAgLwAAyQYAIDAAAMoGACAxAADLBgAgMgAAzAYAIDMAAM0GACA0AADJBgAgNQAAzgYAIIAEAAC-BgAwgQQAAFAAEIIEAAC-BgAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhmQQBAL8GACGaBAEAvwYAIZsEAQC_BgAhnAQBAK4GACGeBAAAwAaeBCKgBAAAwQagBCKhBAEArgYAIaIEIADCBgAhqQUAAFAAIKoFAABQACAPEwAA2wcAIB4AAMkGACCABAAA4gcAMIEEAABIABCCBAAA4gcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIa0EAQC_BgAhtQQgAMIGACG2BAEAqgcAIcgEEAC7BwAhmwUBAL8GACGcBUAAvQcAIZ0FAQCuBgAhDxMAANsHACAWAADlBwAggAQAAOMHADCBBAAAQAAQggQAAOMHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGsBAEAxgcAIa0EAQC_BgAhrgQBAK4GACG1BCAAwgYAIbYEAQCqBwAh7QQBAL8GACHvBAAA5AfvBCIEjAQAAADvBAKNBAAAAO8ECI4EAAAA7wQIkwQAAI8H7wQiEBMAANsHACAZAADtBwAgGgAA7gcAIIAEAADsBwAwgQQAADMAEIIEAADsBwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhrQQBAL8GACGuBAEArgYAIbQEAgDVBwAhtQQgAMIGACG2BAEAqgcAIakFAAAzACCqBQAAMwAgAqYEAQAAAAGnBAEAAAABDgYAALAGACAXAADoBwAggAQAAOcHADCBBAAAOwAQggQAAOcHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGmBAEAqgcAIacEAQCqBwAhqAQCANUHACGpBBAAuwcAIaoEIADCBgAhqwRAAL0HACETFgAA6wcAIBgAAMgGACCABAAA6QcAMIEEAAA3ABCCBAAA6QcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIawEAQCqBwAhrQQBAL8GACGuBAEArgYAIbAEAADqB7AEIrEEAQCuBgAhsgQBAK4GACGzBAIA2gcAIbQEAgDVBwAhtQQgAMIGACGpBQAANwAgqgUAADcAIBEWAADrBwAgGAAAyAYAIIAEAADpBwAwgQQAADcAEIIEAADpBwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhrAQBAKoHACGtBAEAvwYAIa4EAQCuBgAhsAQAAOoHsAQisQQBAK4GACGyBAEArgYAIbMEAgDaBwAhtAQCANUHACG1BCAAwgYAIQSMBAAAALAEAo0EAAAAsAQIjgQAAACwBAiTBAAA3wawBCIQEwAA2wcAIBkAAO0HACAaAADuBwAggAQAAOwHADCBBAAAMwAQggQAAOwHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIa4EAQCuBgAhtAQCANUHACG1BCAAwgYAIbYEAQCqBwAhqQUAADMAIKoFAAAzACAOEwAA2wcAIBkAAO0HACAaAADuBwAggAQAAOwHADCBBAAAMwAQggQAAOwHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIa4EAQCuBgAhtAQCANUHACG1BCAAwgYAIbYEAQCqBwAhA6MEAAA3ACCkBAAANwAgpQQAADcAIAOjBAAAQAAgpAQAAEAAIKUEAABAACAREwAA2wcAICoAAPEHACArAADHBgAggAQAAO8HADCBBAAALQAQggQAAO8HADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIbYEAQCqBwAhwQQAAPAH-gQi9AQBAMYHACH1BAEArgYAIfYEQACvBgAh9wRAAK8GACH4BAEArgYAIQSMBAAAAPoEAo0EAAAA-gQIjgQAAAD6BAiTBAAAlwf6BCISEwAA2wcAIBQAAPQHACCABAAA8gcAMIEEAAApABCCBAAA8gcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIaIEIADCBgAhtgQBAKoHACH7BAAA8wf7BCL8BAEAvwYAIf0EAQC_BgAh_gQBAL8GACH_BEAAvQcAIYAFQAC9BwAhqQUAACkAIKoFAAApACAQEwAA2wcAIBQAAPQHACCABAAA8gcAMIEEAAApABCCBAAA8gcAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIaIEIADCBgAhtgQBAKoHACH7BAAA8wf7BCL8BAEAvwYAIf0EAQC_BgAh_gQBAL8GACH_BEAAvQcAIYAFQAC9BwAhBIwEAAAA-wQCjQQAAAD7BAiOBAAAAPsECJMEAACbB_sEIgOjBAAALQAgpAQAAC0AIKUEAAAtACAXBQAAxAYAIBIAAPcHACAUAAD0BwAgFQAA-AcAIBoAAO4HACAbAAD5BwAgHwAA-gcAICgAAPsHACApAAD8BwAggAQAAPUHADCBBAAAIwAQggQAAPUHADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIcEEAAD2B5QFIo0FAQCqBwAhjgUQALsHACGPBQIA2gcAIZAFQAC9BwAhkQVAAL0HACGSBSAAwgYAIQSMBAAAAJQFAo0EAAAAlAUIjgQAAACUBQiTBAAApweUBSIPEQAAqwcAIIAEAACpBwAwgQQAAOsBABCCBAAAqQcAMIMEAQCqBwAhhgQAAK0GhgQiigRAAK8GACGLBEAArwYAIa0EAQC_BgAhrgQBAK4GACG1BCAAwgYAIZQFAQC_BgAhlQUBAK4GACGpBQAA6wEAIKoFAADrAQAgA6MEAAApACCkBAAAKQAgpQQAACkAIAOjBAAAMwAgpAQAADMAIKUEAAAzACADowQAAEgAIKQEAABIACClBAAASAAgA6MEAABTACCkBAAAUwAgpQQAAFMAIAOjBAAAcAAgpAQAAHAAIKUEAABwACACpgQBAAAAAfAEAQAAAAELBgAAsAYAICwAAIAIACCABAAA_gcAMIEEAAAfABCCBAAA_gcAMIMEAQCqBwAhpgQBAKoHACHBBAAA_wfyBCLwBAEAqgcAIfIEQACvBgAh8wQBAMYHACEEjAQAAADyBAKNBAAAAPIECI4EAAAA8gQIkwQAAJMH8gQiExMAANsHACAqAADxBwAgKwAAxwYAIIAEAADvBwAwgQQAAC0AEIIEAADvBwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhrQQBAL8GACG2BAEAqgcAIcEEAADwB_oEIvQEAQDGBwAh9QQBAK4GACH2BEAArwYAIfcEQACvBgAh-AQBAK4GACGpBQAALQAgqgUAAC0AIAsIAACDCAAgDQAAsAYAIIAEAACBCAAwgQQAABgAEIIEAACBCAAwgwQBAKoHACGKBEAArwYAIcwEAQCqBwAhzwQBAKoHACHRBAAAggjRBCLSBAEArgYAIQSMBAAAANEEAo0EAAAA0QQIjgQAAADRBAiTBAAA9QbRBCIZBgAAsAYAIAcAAL4HACAJAAC_BwAgDgAAxgYAIIAEAACKCAAwgQQAAAkAEIIEAACKCAAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhpgQBAKoHACHBBAAAjAjdBCLTBAEAqgcAIdQEEAC7BwAh1QQBAL8GACHXBAAAiwjXBCLYBAEArgYAIdkEAQCuBgAh2gQBAK4GACHbBAEArgYAId4EAACNCN4EI98EQAC9BwAh4ARAAL0HACGpBQAACQAgqgUAAAkAIA0BAACwBgAgCgAAhwgAIIAEAACECAAwgQQAABIAEIIEAACECAAwgwQBAKoHACGEBAEAqgcAIYoEQACvBgAhwQQAAIYI5gQizQQBAKoHACHhBEAArwYAIeIEQAC9BwAh5AQAAIUI5AQiBIwEAAAA5AQCjQQAAADkBAiOBAAAAOQECJMEAACGB-QEIgSMBAAAAOYEAo0EAAAA5gQIjgQAAADmBAiTBAAAhAfmBCIUBwAAvgcAIAkAAL8HACALAADMBgAggAQAALoHADCBBAAAnAEAEIIEAAC6BwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhwQQAALwHhgUi0wQBAKoHACHUBBAAuwcAIdUEAQC_BgAh3wRAAL0HACGBBUAArwYAIYIFQACvBgAhgwVAAK8GACGEBUAArwYAIakFAACcAQAgqgUAAJwBACACzAQBAAAAAc0EAQAAAAEKCAAAgwgAIAoAAIcIACCABAAAiQgAMIEEAAANABCCBAAAiQgAMIMEAQCqBwAhigRAAK8GACHMBAEAqgcAIc0EAQCqBwAhzgQQALsHACEXBgAAsAYAIAcAAL4HACAJAAC_BwAgDgAAxgYAIIAEAACKCAAwgQQAAAkAEIIEAACKCAAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhpgQBAKoHACHBBAAAjAjdBCLTBAEAqgcAIdQEEAC7BwAh1QQBAL8GACHXBAAAiwjXBCLYBAEArgYAIdkEAQCuBgAh2gQBAK4GACHbBAEArgYAId4EAACNCN4EI98EQAC9BwAh4ARAAL0HACEEjAQAAADXBAKNBAAAANcECI4EAAAA1wQIkwQAAP8G1wQiBIwEAAAA3QQCjQQAAADdBAiOBAAAAN0ECJMEAAD9Bt0EIgSMBAAAAN4EA40EAAAA3gQJjgQAAADeBAmTBAAA-wbeBCMCpgQBAAAAAbYEAQAAAAEVBgAAsAYAIA8AAMUGACATAADbBwAgNgAAkQgAIDcAAM0GACCABAAAjwgAMIEEAAAFABCCBAAAjwgAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIaYEAQCqBwAhtgQBAKoHACG-BEAAvQcAIcEEAACQCIcFIocFQACvBgAhiAVAAL0HACGJBUAAvQcAIYoFIADCBgAhiwUgAMIGACGMBSAAwgYAIQSMBAAAAIcFAo0EAAAAhwUIjgQAAACHBQiTBAAAoweHBSIDowQAAJwBACCkBAAAnAEAIKUEAACcAQAgAAAAAAGuBQEAAAABAa4FAAAAhgQCAa4FAQAAAAEBrgVAAAAAAQVEAACYEAAgRQAAmxAAIKsFAACZEAAgrAUAAJoQACCxBQAA1wUAIANEAACYEAAgqwUAAJkQACCxBQAA1wUAIA8CAADtCgAgBQAA7goAIA8AAO8KACAQAADwCgAgLQAA8QoAIC4AAPIKACAvAADzCgAgMAAA9AoAIDEAAPUKACAyAAD2CgAgMwAA9woAIDQAAPMKACA1AAD4CgAgnAQAAJIIACChBAAAkggAIAAAAAVEAACTEAAgRQAAlhAAIKsFAACUEAAgrAUAAJUQACCxBQAA1wUAIANEAACTEAAgqwUAAJQQACCxBQAA1wUAIAAAAAGuBQAAAJ4EAgGuBQAAAKAEAgGuBSAAAAABB0QAANsKACBFAADeCgAgqwUAANwKACCsBQAA3QoAIK8FAAADACCwBQAAAwAgsQUAAIUGACALRAAAiQoAMEUAAI4KADCrBQAAigoAMKwFAACLCgAwrQUAAIwKACCuBQAAjQoAMK8FAACNCgAwsAUAAI0KADCxBQAAjQoAMLIFAACPCgAwswUAAJAKADALRAAA2wkAMEUAAOAJADCrBQAA3AkAMKwFAADdCQAwrQUAAN4JACCuBQAA3wkAMK8FAADfCQAwsAUAAN8JADCxBQAA3wkAMLIFAADhCQAwswUAAOIJADALRAAAzAkAMEUAANEJADCrBQAAzQkAMKwFAADOCQAwrQUAAM8JACCuBQAA0AkAMK8FAADQCQAwsAUAANAJADCxBQAA0AkAMLIFAADSCQAwswUAANMJADALRAAAvQkAMEUAAMIJADCrBQAAvgkAMKwFAAC_CQAwrQUAAMAJACCuBQAAwQkAMK8FAADBCQAwsAUAAMEJADCxBQAAwQkAMLIFAADDCQAwswUAAMQJADALRAAArQkAMEUAALIJADCrBQAArgkAMKwFAACvCQAwrQUAALAJACCuBQAAsQkAMK8FAACxCQAwsAUAALEJADCxBQAAsQkAMLIFAACzCQAwswUAALQJADALRAAAogkAMEUAAKYJADCrBQAAowkAMKwFAACkCQAwrQUAAKUJACCuBQAAxQgAMK8FAADFCAAwsAUAAMUIADCxBQAAxQgAMLIFAACnCQAwswUAAMgIADALRAAAgQkAMEUAAIYJADCrBQAAggkAMKwFAACDCQAwrQUAAIQJACCuBQAAhQkAMK8FAACFCQAwsAUAAIUJADCxBQAAhQkAMLIFAACHCQAwswUAAIgJADALRAAA9AgAMEUAAPkIADCrBQAA9QgAMKwFAAD2CAAwrQUAAPcIACCuBQAA-AgAMK8FAAD4CAAwsAUAAPgIADCxBQAA-AgAMLIFAAD6CAAwswUAAPsIADALRAAA5AgAMEUAAOkIADCrBQAA5QgAMKwFAADmCAAwrQUAAOcIACCuBQAA6AgAMK8FAADoCAAwsAUAAOgIADCxBQAA6AgAMLIFAADqCAAwswUAAOsIADALRAAA1AgAMEUAANkIADCrBQAA1QgAMKwFAADWCAAwrQUAANcIACCuBQAA2AgAMK8FAADYCAAwsAUAANgIADCxBQAA2AgAMLIFAADaCAAwswUAANsIADALRAAAwQgAMEUAAMYIADCrBQAAwggAMKwFAADDCAAwrQUAAMQIACCuBQAAxQgAMK8FAADFCAAwsAUAAMUIADCxBQAAxQgAMLIFAADHCAAwswUAAMgIADALRAAAtQgAMEUAALoIADCrBQAAtggAMKwFAAC3CAAwrQUAALgIACCuBQAAuQgAMK8FAAC5CAAwsAUAALkIADCxBQAAuQgAMLIFAAC7CAAwswUAALwIADAEgwQBAAAAAYoEQAAAAAGXBAEAAAABmARAAAAAAQIAAACOAQAgRAAAwAgAIAMAAACOAQAgRAAAwAgAIEUAAL8IACABPQAAkhAAMAkBAACwBgAggAQAAMAHADCBBAAAjAEAEIIEAADABwAwgwQBAAAAAYQEAQCqBwAhigRAAK8GACGXBAEAAAABmARAAK8GACECAAAAjgEAID0AAL8IACACAAAAvQgAID0AAL4IACAIgAQAALwIADCBBAAAvQgAEIIEAAC8CAAwgwQBAKoHACGEBAEAqgcAIYoEQACvBgAhlwQBAL8GACGYBEAArwYAIQiABAAAvAgAMIEEAAC9CAAQggQAALwIADCDBAEAqgcAIYQEAQCqBwAhigRAAK8GACGXBAEAvwYAIZgEQACvBgAhBIMEAQCWCAAhigRAAJkIACGXBAEAlggAIZgEQACZCAAhBIMEAQCWCAAhigRAAJkIACGXBAEAlggAIZgEQACZCAAhBIMEAQAAAAGKBEAAAAABlwQBAAAAAZgEQAAAAAEOBgAA0wgAIBwAANIIACCDBAEAAAABigRAAAAAAYsEQAAAAAGmBAEAAAABugQBAAAAAb8EQAAAAAHBBAAAAJkFAscEEAAAAAHtBAEAAAABlgUBAAAAAZcFAQAAAAGZBUAAAAABAgAAAE4AIEQAANEIACADAAAATgAgRAAA0QgAIEUAAM4IACABPQAAkRAAMBQGAACwBgAgHAAA4AcAIB0AAOEHACCABAAA3gcAMIEEAABMABCCBAAA3gcAMIMEAQAAAAGKBEAArwYAIYsEQACvBgAhpgQBAKoHACG6BAEArgYAIb8EQACvBgAhwQQAAN8HmQUixwQQAMsHACHtBAEArgYAIZYFAQCqBwAhlwUBAK4GACGZBUAAvQcAIZoFAQDGBwAhpAUAAN0HACACAAAATgAgPQAAzggAIAIAAADJCAAgPQAAyggAIBCABAAAyAgAMIEEAADJCAAQggQAAMgIADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGmBAEAqgcAIboEAQCuBgAhvwRAAK8GACHBBAAA3weZBSLHBBAAywcAIe0EAQCuBgAhlgUBAKoHACGXBQEArgYAIZkFQAC9BwAhmgUBAMYHACEQgAQAAMgIADCBBAAAyQgAEIIEAADICAAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhpgQBAKoHACG6BAEArgYAIb8EQACvBgAhwQQAAN8HmQUixwQQAMsHACHtBAEArgYAIZYFAQCqBwAhlwUBAK4GACGZBUAAvQcAIZoFAQDGBwAhDIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIaYEAQCWCAAhugQBAJgIACG_BEAAmQgAIcEEAADMCJkFIscEEADLCAAh7QQBAJgIACGWBQEAlggAIZcFAQCYCAAhmQVAAM0IACEFrgUQAAAAAbQFEAAAAAG1BRAAAAABtgUQAAAAAbcFEAAAAAEBrgUAAACZBQIBrgVAAAAAAQ4GAADQCAAgHAAAzwgAIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIaYEAQCWCAAhugQBAJgIACG_BEAAmQgAIcEEAADMCJkFIscEEADLCAAh7QQBAJgIACGWBQEAlggAIZcFAQCYCAAhmQVAAM0IACEFRAAAiRAAIEUAAI8QACCrBQAAihAAIKwFAACOEAAgsQUAAEoAIAVEAACHEAAgRQAAjBAAIKsFAACIEAAgrAUAAIsQACCxBQAA1wUAIA4GAADTCAAgHAAA0ggAIIMEAQAAAAGKBEAAAAABiwRAAAAAAaYEAQAAAAG6BAEAAAABvwRAAAAAAcEEAAAAmQUCxwQQAAAAAe0EAQAAAAGWBQEAAAABlwUBAAAAAZkFQAAAAAEDRAAAiRAAIKsFAACKEAAgsQUAAEoAIANEAACHEAAgqwUAAIgQACCxBQAA1wUAIAcHAADjCAAggwQBAAAAAYoEQAAAAAHSBAEAAAAB0wQBAAAAAZ8FAAAAnwUCoQUAAAChBQICAAAAAQAgRAAA4ggAIAMAAAABACBEAADiCAAgRQAA4AgAIAE9AACGEAAwDAcAAL4HACANAACwBgAggAQAAMEHADCBBAAAiAEAEIIEAADBBwAwgwQBAAAAAYoEQACvBgAhzwQBAKoHACHSBAEArgYAIdMEAQCqBwAhnwUAAMIHnwUioQUAAMMHoQUiAgAAAAEAID0AAOAIACACAAAA3AgAID0AAN0IACAKgAQAANsIADCBBAAA3AgAEIIEAADbCAAwgwQBAKoHACGKBEAArwYAIc8EAQCqBwAh0gQBAK4GACHTBAEAqgcAIZ8FAADCB58FIqEFAADDB6EFIgqABAAA2wgAMIEEAADcCAAQggQAANsIADCDBAEAqgcAIYoEQACvBgAhzwQBAKoHACHSBAEArgYAIdMEAQCqBwAhnwUAAMIHnwUioQUAAMMHoQUiBoMEAQCWCAAhigRAAJkIACHSBAEAmAgAIdMEAQCWCAAhnwUAAN4InwUioQUAAN8IoQUiAa4FAAAAnwUCAa4FAAAAoQUCBwcAAOEIACCDBAEAlggAIYoEQACZCAAh0gQBAJgIACHTBAEAlggAIZ8FAADeCJ8FIqEFAADfCKEFIgVEAACBEAAgRQAAhBAAIKsFAACCEAAgrAUAAIMQACCxBQAABwAgBwcAAOMIACCDBAEAAAABigRAAAAAAdIEAQAAAAHTBAEAAAABnwUAAACfBQKhBQAAAKEFAgNEAACBEAAgqwUAAIIQACCxBQAABwAgCAoAAPMIACCDBAEAAAABigRAAAAAAcEEAAAA5gQCzQQBAAAAAeEEQAAAAAHiBEAAAAAB5AQAAADkBAICAAAAFAAgRAAA8ggAIAMAAAAUACBEAADyCAAgRQAA8AgAIAE9AACAEAAwDQEAALAGACAKAACHCAAggAQAAIQIADCBBAAAEgAQggQAAIQIADCDBAEAAAABhAQBAKoHACGKBEAArwYAIcEEAACGCOYEIs0EAQCqBwAh4QRAAK8GACHiBEAAvQcAIeQEAACFCOQEIgIAAAAUACA9AADwCAAgAgAAAOwIACA9AADtCAAgC4AEAADrCAAwgQQAAOwIABCCBAAA6wgAMIMEAQCqBwAhhAQBAKoHACGKBEAArwYAIcEEAACGCOYEIs0EAQCqBwAh4QRAAK8GACHiBEAAvQcAIeQEAACFCOQEIguABAAA6wgAMIEEAADsCAAQggQAAOsIADCDBAEAqgcAIYQEAQCqBwAhigRAAK8GACHBBAAAhgjmBCLNBAEAqgcAIeEEQACvBgAh4gRAAL0HACHkBAAAhQjkBCIHgwQBAJYIACGKBEAAmQgAIcEEAADvCOYEIs0EAQCWCAAh4QRAAJkIACHiBEAAzQgAIeQEAADuCOQEIgGuBQAAAOQEAgGuBQAAAOYEAggKAADxCAAggwQBAJYIACGKBEAAmQgAIcEEAADvCOYEIs0EAQCWCAAh4QRAAJkIACHiBEAAzQgAIeQEAADuCOQEIgVEAAD7DwAgRQAA_g8AIKsFAAD8DwAgrAUAAP0PACCxBQAAngEAIAgKAADzCAAggwQBAAAAAYoEQAAAAAHBBAAAAOYEAs0EAQAAAAHhBEAAAAAB4gRAAAAAAeQEAAAA5AQCA0QAAPsPACCrBQAA_A8AILEFAACeAQAgB4MEAQAAAAGKBEAAAAABrQQBAAAAAeYEAQAAAAHoBAAAAOgEAukEAQAAAAHqBEAAAAABAgAAAIUBACBEAACACQAgAwAAAIUBACBEAACACQAgRQAA_wgAIAE9AAD6DwAwDAEAALAGACCABAAAxAcAMIEEAACDAQAQggQAAMQHADCDBAEAAAABhAQBAKoHACGKBEAArwYAIa0EAQC_BgAh5gQBAL8GACHoBAAAxQfoBCLpBAEAxgcAIeoEQAC9BwAhAgAAAIUBACA9AAD_CAAgAgAAAPwIACA9AAD9CAAgC4AEAAD7CAAwgQQAAPwIABCCBAAA-wgAMIMEAQCqBwAhhAQBAKoHACGKBEAArwYAIa0EAQC_BgAh5gQBAL8GACHoBAAAxQfoBCLpBAEAxgcAIeoEQAC9BwAhC4AEAAD7CAAwgQQAAPwIABCCBAAA-wgAMIMEAQCqBwAhhAQBAKoHACGKBEAArwYAIa0EAQC_BgAh5gQBAL8GACHoBAAAxQfoBCLpBAEAxgcAIeoEQAC9BwAhB4MEAQCWCAAhigRAAJkIACGtBAEAlggAIeYEAQCWCAAh6AQAAP4I6AQi6QQBAJgIACHqBEAAzQgAIQGuBQAAAOgEAgeDBAEAlggAIYoEQACZCAAhrQQBAJYIACHmBAEAlggAIegEAAD-COgEIukEAQCYCAAh6gRAAM0IACEHgwQBAAAAAYoEQAAAAAGtBAEAAAAB5gQBAAAAAegEAAAA6AQC6QQBAAAAAeoEQAAAAAEKIAAAoAkAICIAAKEJACCDBAEAAAABigRAAAAAAYsEQAAAAAG8BAEAAAABvQQQAAAAAb4EQAAAAAG_BEAAAAABwQQAAADBBAICAAAAbAAgRAAAnwkAIAMAAABsACBEAACfCQAgRQAAjAkAIAE9AAD5DwAwDwYAALAGACAgAADNBwAgIgAAzgcAIIAEAADKBwAwgQQAAGoAEIIEAADKBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGmBAEAqgcAIbwEAQCqBwAhvQQQAMsHACG-BEAArwYAIb8EQAC9BwAhwQQAAMwHwQQiAgAAAGwAID0AAIwJACACAAAAiQkAID0AAIoJACAMgAQAAIgJADCBBAAAiQkAEIIEAACICQAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhpgQBAKoHACG8BAEAqgcAIb0EEADLBwAhvgRAAK8GACG_BEAAvQcAIcEEAADMB8EEIgyABAAAiAkAMIEEAACJCQAQggQAAIgJADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGmBAEAqgcAIbwEAQCqBwAhvQQQAMsHACG-BEAArwYAIb8EQAC9BwAhwQQAAMwHwQQiCIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIbwEAQCWCAAhvQQQAMsIACG-BEAAmQgAIb8EQADNCAAhwQQAAIsJwQQiAa4FAAAAwQQCCiAAAI0JACAiAACOCQAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhvAQBAJYIACG9BBAAywgAIb4EQACZCAAhvwRAAM0IACHBBAAAiwnBBCIFRAAA6Q8AIEUAAPcPACCrBQAA6g8AIKwFAAD2DwAgsQUAAFUAIAtEAACPCQAwRQAAlAkAMKsFAACQCQAwrAUAAJEJADCtBQAAkgkAIK4FAACTCQAwrwUAAJMJADCwBQAAkwkAMLEFAACTCQAwsgUAAJUJADCzBQAAlgkAMAkhAACdCQAgJAAAngkAIIMEAQAAAAGKBEAAAAABiwRAAAAAAbgEAQAAAAG5BAEAAAABugQBAAAAAbsEEAAAAAECAAAAYQAgRAAAnAkAIAMAAABhACBEAACcCQAgRQAAmQkAIAE9AAD1DwAwDyEAANIHACAjAADRBwAgJAAA0wcAIIAEAADQBwAwgQQAAF8AEIIEAADQBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACG3BAEAqgcAIbgEAQCqBwAhuQQBAMYHACG6BAEArgYAIbsEEADLBwAhowUAAM8HACACAAAAYQAgPQAAmQkAIAIAAACXCQAgPQAAmAkAIAuABAAAlgkAMIEEAACXCQAQggQAAJYJADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACG3BAEAqgcAIbgEAQCqBwAhuQQBAMYHACG6BAEArgYAIbsEEADLBwAhC4AEAACWCQAwgQQAAJcJABCCBAAAlgkAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIbcEAQCqBwAhuAQBAKoHACG5BAEAxgcAIboEAQCuBgAhuwQQAMsHACEHgwQBAJYIACGKBEAAmQgAIYsEQACZCAAhuAQBAJYIACG5BAEAmAgAIboEAQCYCAAhuwQQAMsIACEJIQAAmgkAICQAAJsJACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACG4BAEAlggAIbkEAQCYCAAhugQBAJgIACG7BBAAywgAIQVEAADtDwAgRQAA8w8AIKsFAADuDwAgrAUAAPIPACCxBQAAWQAgB0QAAOsPACBFAADwDwAgqwUAAOwPACCsBQAA7w8AIK8FAABbACCwBQAAWwAgsQUAAF0AIAkhAACdCQAgJAAAngkAIIMEAQAAAAGKBEAAAAABiwRAAAAAAbgEAQAAAAG5BAEAAAABugQBAAAAAbsEEAAAAAEDRAAA7Q8AIKsFAADuDwAgsQUAAFkAIANEAADrDwAgqwUAAOwPACCxBQAAXQAgCiAAAKAJACAiAAChCQAggwQBAAAAAYoEQAAAAAGLBEAAAAABvAQBAAAAAb0EEAAAAAG-BEAAAAABvwRAAAAAAcEEAAAAwQQCA0QAAOkPACCrBQAA6g8AILEFAABVACAERAAAjwkAMKsFAACQCQAwrQUAAJIJACCxBQAAkwkAMA4cAADSCAAgHQAArAkAIIMEAQAAAAGKBEAAAAABiwRAAAAAAboEAQAAAAG_BEAAAAABwQQAAACZBQLHBBAAAAAB7QQBAAAAAZYFAQAAAAGXBQEAAAABmQVAAAAAAZoFAQAAAAECAAAATgAgRAAAqwkAIAMAAABOACBEAACrCQAgRQAAqQkAIAE9AADoDwAwAgAAAE4AID0AAKkJACACAAAAyQgAID0AAKgJACAMgwQBAJYIACGKBEAAmQgAIYsEQACZCAAhugQBAJgIACG_BEAAmQgAIcEEAADMCJkFIscEEADLCAAh7QQBAJgIACGWBQEAlggAIZcFAQCYCAAhmQVAAM0IACGaBQEAmAgAIQ4cAADPCAAgHQAAqgkAIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIboEAQCYCAAhvwRAAJkIACHBBAAAzAiZBSLHBBAAywgAIe0EAQCYCAAhlgUBAJYIACGXBQEAmAgAIZkFQADNCAAhmgUBAJgIACEHRAAA4w8AIEUAAOYPACCrBQAA5A8AIKwFAADlDwAgrwUAAFAAILAFAABQACCxBQAA1wUAIA4cAADSCAAgHQAArAkAIIMEAQAAAAGKBEAAAAABiwRAAAAAAboEAQAAAAG_BEAAAAABwQQAAACZBQLHBBAAAAAB7QQBAAAAAZYFAQAAAAGXBQEAAAABmQVAAAAAAZoFAQAAAAEDRAAA4w8AIKsFAADkDwAgsQUAANcFACAJFwAAvAkAIIMEAQAAAAGKBEAAAAABiwRAAAAAAacEAQAAAAGoBAIAAAABqQQQAAAAAaoEIAAAAAGrBEAAAAABAgAAAD0AIEQAALsJACADAAAAPQAgRAAAuwkAIEUAALkJACABPQAA4g8AMA8GAACwBgAgFwAA6AcAIIAEAADnBwAwgQQAADsAEIIEAADnBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGmBAEAqgcAIacEAQCqBwAhqAQCANUHACGpBBAAuwcAIaoEIADCBgAhqwRAAL0HACGlBQAA5gcAIAIAAAA9ACA9AAC5CQAgAgAAALUJACA9AAC2CQAgDIAEAAC0CQAwgQQAALUJABCCBAAAtAkAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIaYEAQCqBwAhpwQBAKoHACGoBAIA1QcAIakEEAC7BwAhqgQgAMIGACGrBEAAvQcAIQyABAAAtAkAMIEEAAC1CQAQggQAALQJADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGmBAEAqgcAIacEAQCqBwAhqAQCANUHACGpBBAAuwcAIaoEIADCBgAhqwRAAL0HACEIgwQBAJYIACGKBEAAmQgAIYsEQACZCAAhpwQBAJYIACGoBAIAtwkAIakEEAC4CQAhqgQgAKcIACGrBEAAzQgAIQWuBQIAAAABtAUCAAAAAbUFAgAAAAG2BQIAAAABtwUCAAAAAQWuBRAAAAABtAUQAAAAAbUFEAAAAAG2BRAAAAABtwUQAAAAAQkXAAC6CQAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhpwQBAJYIACGoBAIAtwkAIakEEAC4CQAhqgQgAKcIACGrBEAAzQgAIQVEAADdDwAgRQAA4A8AIKsFAADeDwAgrAUAAN8PACCxBQAAOQAgCRcAALwJACCDBAEAAAABigRAAAAAAYsEQAAAAAGnBAEAAAABqAQCAAAAAakEEAAAAAGqBCAAAAABqwRAAAAAAQNEAADdDwAgqwUAAN4PACCxBQAAOQAgBiwAAMsJACCDBAEAAAABwQQAAADyBALwBAEAAAAB8gRAAAAAAfMEAQAAAAECAAAAIQAgRAAAygkAIAMAAAAhACBEAADKCQAgRQAAyAkAIAE9AADcDwAwDAYAALAGACAsAACACAAggAQAAP4HADCBBAAAHwAQggQAAP4HADCDBAEAAAABpgQBAKoHACHBBAAA_wfyBCLwBAEAqgcAIfIEQACvBgAh8wQBAMYHACGmBQAA_QcAIAIAAAAhACA9AADICQAgAgAAAMUJACA9AADGCQAgCYAEAADECQAwgQQAAMUJABCCBAAAxAkAMIMEAQCqBwAhpgQBAKoHACHBBAAA_wfyBCLwBAEAqgcAIfIEQACvBgAh8wQBAMYHACEJgAQAAMQJADCBBAAAxQkAEIIEAADECQAwgwQBAKoHACGmBAEAqgcAIcEEAAD_B_IEIvAEAQCqBwAh8gRAAK8GACHzBAEAxgcAIQWDBAEAlggAIcEEAADHCfIEIvAEAQCWCAAh8gRAAJkIACHzBAEAmAgAIQGuBQAAAPIEAgYsAADJCQAggwQBAJYIACHBBAAAxwnyBCLwBAEAlggAIfIEQACZCAAh8wQBAJgIACEFRAAA1w8AIEUAANoPACCrBQAA2A8AIKwFAADZDwAgsQUAAC8AIAYsAADLCQAggwQBAAAAAcEEAAAA8gQC8AQBAAAAAfIEQAAAAAHzBAEAAAABA0QAANcPACCrBQAA2A8AILEFAAAvACAGCAAA2gkAIIMEAQAAAAGKBEAAAAABzAQBAAAAAdEEAAAA0QQC0gQBAAAAAQIAAAAaACBEAADZCQAgAwAAABoAIEQAANkJACBFAADXCQAgAT0AANYPADALCAAAgwgAIA0AALAGACCABAAAgQgAMIEEAAAYABCCBAAAgQgAMIMEAQAAAAGKBEAArwYAIcwEAQCqBwAhzwQBAKoHACHRBAAAggjRBCLSBAEArgYAIQIAAAAaACA9AADXCQAgAgAAANQJACA9AADVCQAgCYAEAADTCQAwgQQAANQJABCCBAAA0wkAMIMEAQCqBwAhigRAAK8GACHMBAEAqgcAIc8EAQCqBwAh0QQAAIII0QQi0gQBAK4GACEJgAQAANMJADCBBAAA1AkAEIIEAADTCQAwgwQBAKoHACGKBEAArwYAIcwEAQCqBwAhzwQBAKoHACHRBAAAggjRBCLSBAEArgYAIQWDBAEAlggAIYoEQACZCAAhzAQBAJYIACHRBAAA1gnRBCLSBAEAmAgAIQGuBQAAANEEAgYIAADYCQAggwQBAJYIACGKBEAAmQgAIcwEAQCWCAAh0QQAANYJ0QQi0gQBAJgIACEFRAAA0Q8AIEUAANQPACCrBQAA0g8AIKwFAADTDwAgsQUAAAsAIAYIAADaCQAggwQBAAAAAYoEQAAAAAHMBAEAAAAB0QQAAADRBALSBAEAAAABA0QAANEPACCrBQAA0g8AILEFAAALACASBwAAhgoAIAkAAIcKACAOAACICgAggwQBAAAAAYoEQAAAAAGLBEAAAAABwQQAAADdBALTBAEAAAAB1AQQAAAAAdUEAQAAAAHXBAAAANcEAtgEAQAAAAHZBAEAAAAB2gQBAAAAAdsEAQAAAAHeBAAAAN4EA98EQAAAAAHgBEAAAAABAgAAAAsAIEQAAIUKACADAAAACwAgRAAAhQoAIEUAAOgJACABPQAA0A8AMBcGAACwBgAgBwAAvgcAIAkAAL8HACAOAADGBgAggAQAAIoIADCBBAAACQAQggQAAIoIADCDBAEAAAABigRAAK8GACGLBEAArwYAIaYEAQCqBwAhwQQAAIwI3QQi0wQBAKoHACHUBBAAuwcAIdUEAQC_BgAh1wQAAIsI1wQi2AQBAAAAAdkEAQCuBgAh2gQBAAAAAdsEAQAAAAHeBAAAjQjeBCPfBEAAvQcAIeAEQAC9BwAhAgAAAAsAID0AAOgJACACAAAA4wkAID0AAOQJACATgAQAAOIJADCBBAAA4wkAEIIEAADiCQAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhpgQBAKoHACHBBAAAjAjdBCLTBAEAqgcAIdQEEAC7BwAh1QQBAL8GACHXBAAAiwjXBCLYBAEArgYAIdkEAQCuBgAh2gQBAK4GACHbBAEArgYAId4EAACNCN4EI98EQAC9BwAh4ARAAL0HACETgAQAAOIJADCBBAAA4wkAEIIEAADiCQAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhpgQBAKoHACHBBAAAjAjdBCLTBAEAqgcAIdQEEAC7BwAh1QQBAL8GACHXBAAAiwjXBCLYBAEArgYAIdkEAQCuBgAh2gQBAK4GACHbBAEArgYAId4EAACNCN4EI98EQAC9BwAh4ARAAL0HACEPgwQBAJYIACGKBEAAmQgAIYsEQACZCAAhwQQAAOYJ3QQi0wQBAJYIACHUBBAAuAkAIdUEAQCWCAAh1wQAAOUJ1wQi2AQBAJgIACHZBAEAmAgAIdoEAQCYCAAh2wQBAJgIACHeBAAA5wneBCPfBEAAzQgAIeAEQADNCAAhAa4FAAAA1wQCAa4FAAAA3QQCAa4FAAAA3gQDEgcAAOkJACAJAADqCQAgDgAA6wkAIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIcEEAADmCd0EItMEAQCWCAAh1AQQALgJACHVBAEAlggAIdcEAADlCdcEItgEAQCYCAAh2QQBAJgIACHaBAEAmAgAIdsEAQCYCAAh3gQAAOcJ3gQj3wRAAM0IACHgBEAAzQgAIQVEAAC_DwAgRQAAzg8AIKsFAADADwAgrAUAAM0PACCxBQAABwAgC0QAAPcJADBFAAD8CQAwqwUAAPgJADCsBQAA-QkAMK0FAAD6CQAgrgUAAPsJADCvBQAA-wkAMLAFAAD7CQAwsQUAAPsJADCyBQAA_QkAMLMFAAD-CQAwC0QAAOwJADBFAADwCQAwqwUAAO0JADCsBQAA7gkAMK0FAADvCQAgrgUAANAJADCvBQAA0AkAMLAFAADQCQAwsQUAANAJADCyBQAA8QkAMLMFAADTCQAwBg0AAPYJACCDBAEAAAABigRAAAAAAc8EAQAAAAHRBAAAANEEAtIEAQAAAAECAAAAGgAgRAAA9QkAIAMAAAAaACBEAAD1CQAgRQAA8wkAIAE9AADMDwAwAgAAABoAID0AAPMJACACAAAA1AkAID0AAPIJACAFgwQBAJYIACGKBEAAmQgAIc8EAQCWCAAh0QQAANYJ0QQi0gQBAJgIACEGDQAA9AkAIIMEAQCWCAAhigRAAJkIACHPBAEAlggAIdEEAADWCdEEItIEAQCYCAAhBUQAAMcPACBFAADKDwAgqwUAAMgPACCsBQAAyQ8AILEFAADXBQAgBg0AAPYJACCDBAEAAAABigRAAAAAAc8EAQAAAAHRBAAAANEEAtIEAQAAAAEDRAAAxw8AIKsFAADIDwAgsQUAANcFACAFCgAAhAoAIIMEAQAAAAGKBEAAAAABzQQBAAAAAc4EEAAAAAECAAAADwAgRAAAgwoAIAMAAAAPACBEAACDCgAgRQAAgQoAIAE9AADGDwAwCwgAAIMIACAKAACHCAAggAQAAIkIADCBBAAADQAQggQAAIkIADCDBAEAAAABigRAAK8GACHMBAEAqgcAIc0EAQCqBwAhzgQQALsHACGnBQAAiAgAIAIAAAAPACA9AACBCgAgAgAAAP8JACA9AACACgAgCIAEAAD-CQAwgQQAAP8JABCCBAAA_gkAMIMEAQCqBwAhigRAAK8GACHMBAEAqgcAIc0EAQCqBwAhzgQQALsHACEIgAQAAP4JADCBBAAA_wkAEIIEAAD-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-wkAMLEFAAD7CQAwsgUAAM0KADCzBQAA_gkAMAtEAAC9CgAwRQAAwQoAMKsFAAC-CgAwrAUAAL8KADCtBQAAwAoAIK4FAADoCAAwrwUAAOgIADCwBQAA6AgAMLEFAADoCAAwsgUAAMIKADCzBQAA6wgAMAgBAADHCgAggwQBAAAAAYQEAQAAAAGKBEAAAAABwQQAAADmBALhBEAAAAAB4gRAAAAAAeQEAAAA5AQCAgAAABQAIEQAAMYKACADAAAAFAAgRAAAxgoAIEUAAMQKACABPQAArQ8AMAIAAAAUACA9AADECgAgAgAAAOwIACA9AADDCgAgB4MEAQCWCAAhhAQBAJYIACGKBEAAmQgAIcEEAADvCOYEIuEEQACZCAAh4gRAAM0IACHkBAAA7gjkBCIIAQAAxQoAIIMEAQCWCAAhhAQBAJYIACGKBEAAmQgAIcEEAADvCOYEIuEEQACZCAAh4gRAAM0IACHkBAAA7gjkBCIFRAAAqA8AIEUAAKsPACCrBQAAqQ8AIKwFAACqDwAgsQUAANcFACAIAQAAxwoAIIMEAQAAAAGEBAEAAAABigRAAAAAAcEEAAAA5gQC4QRAAAAAAeIEQAAAAAHkBAAAAOQEAgNEAACoDwAgqwUAAKkPACCxBQAA1wUAIAUIAADSCgAggwQBAAAAAYoEQAAAAAHMBAEAAAABzgQQAAAAAQIAAAAPACBEAADRCgAgAwAAAA8AIEQAANEKACBFAADPCgAgAT0AAKcPADACAAAADwAgPQAAzwoAIAIAAAD_CQAgPQAAzgoAIASDBAEAlggAIYoEQACZCAAhzAQBAJYIACHOBBAAuAkAIQUIAADQCgAggwQBAJYIACGKBEAAmQgAIcwEAQCWCAAhzgQQALgJACEFRAAAog8AIEUAAKUPACCrBQAAow8AIKwFAACkDwAgsQUAAAsAIAUIAADSCgAggwQBAAAAAYoEQAAAAAHMBAEAAAABzgQQAAAAAQNEAACiDwAgqwUAAKMPACCxBQAACwAgDQkAANQKACALAADVCgAggwQBAAAAAYoEQAAAAAGLBEAAAAABwQQAAACGBQLUBBAAAAAB1QQBAAAAAd8EQAAAAAGBBUAAAAABggVAAAAAAYMFQAAAAAGEBUAAAAABBEQAAMgKADCrBQAAyQoAMK0FAADLCgAgsQUAAPsJADAERAAAvQoAMKsFAAC-CgAwrQUAAMAKACCxBQAA6AgAMBAPAADZCgAgEwAA1woAIDYAANgKACA3AADaCgAggwQBAAAAAYoEQAAAAAGLBEAAAAABtgQBAAAAAb4EQAAAAAHBBAAAAIcFAocFQAAAAAGIBUAAAAABiQVAAAAAAYoFIAAAAAGLBSAAAAABjAUgAAAAAQNEAACgDwAgqwUAAKEPACCxBQAAJQAgBEQAAK8KADCrBQAAsAoAMK0FAACyCgAgsQUAALMKADAERAAApAoAMKsFAAClCgAwrQUAAKcKACCxBQAA3wkAMAREAACZCgAwqwUAAJoKADCtBQAAnAoAILEFAADYCAAwB4MEAQAAAAGGBAAAAIYEAocEAQAAAAGIBAEAAAABiQQBAAAAAYoEQAAAAAGLBEAAAAABAgAAAIUGACBEAADbCgAgAwAAAAMAIEQAANsKACBFAADfCgAgCQAAAAMAID0AAN8KACCDBAEAlggAIYYEAACXCIYEIocEAQCYCAAhiAQBAJgIACGJBAEAmAgAIYoEQACZCAAhiwRAAJkIACEHgwQBAJYIACGGBAAAlwiGBCKHBAEAmAgAIYgEAQCYCAAhiQQBAJgIACGKBEAAmQgAIYsEQACZCAAhA0QAANsKACCrBQAA3AoAILEFAACFBgAgBEQAAIkKADCrBQAAigoAMK0FAACMCgAgsQUAAI0KADAERAAA2wkAMKsFAADcCQAwrQUAAN4JACCxBQAA3wkAMAREAADMCQAwqwUAAM0JADCtBQAAzwkAILEFAADQCQAwBEQAAL0JADCrBQAAvgkAMK0FAADACQAgsQUAAMEJADAERAAArQkAMKsFAACuCQAwrQUAALAJACCxBQAAsQkAMAREAACiCQAwqwUAAKMJADCtBQAApQkAILEFAADFCAAwBEQAAIEJADCrBQAAggkAMK0FAACECQAgsQUAAIUJADAERAAA9AgAMKsFAAD1CAAwrQUAAPcIACCxBQAA-AgAMAREAADkCAAwqwUAAOUIADCtBQAA5wgAILEFAADoCAAwBEQAANQIADCrBQAA1QgAMK0FAADXCAAgsQUAANgIADAERAAAwQgAMKsFAADCCAAwrQUAAMQIACCxBQAAxQgAMAREAAC1CAAwqwUAALYIADCtBQAAuAgAILEFAAC5CAAwBAEAAJwIACCHBAAAkggAIIgEAACSCAAgiQQAAJIIACAAAAAAAAAAAAAAAAAAAAAABUQAAJsPACBFAACeDwAgqwUAAJwPACCsBQAAnQ8AILEFAADXBQAgA0QAAJsPACCrBQAAnA8AILEFAADXBQAgAAAAAAABrgUAAACwBAIFrgUCAAAAAbQFAgAAAAG1BQIAAAABtgUCAAAAAbcFAgAAAAEFRAAAlQ8AIEUAAJkPACCrBQAAlg8AIKwFAACYDwAgsQUAADUAIAtEAACJCwAwRQAAjQsAMKsFAACKCwAwrAUAAIsLADCtBQAAjAsAIK4FAACxCQAwrwUAALEJADCwBQAAsQkAMLEFAACxCQAwsgUAAI4LADCzBQAAtAkAMAkGAAD_CgAggwQBAAAAAYoEQAAAAAGLBEAAAAABpgQBAAAAAagEAgAAAAGpBBAAAAABqgQgAAAAAasEQAAAAAECAAAAPQAgRAAAkQsAIAMAAAA9ACBEAACRCwAgRQAAkAsAIAE9AACXDwAwAgAAAD0AID0AAJALACACAAAAtQkAID0AAI8LACAIgwQBAJYIACGKBEAAmQgAIYsEQACZCAAhpgQBAJYIACGoBAIAtwkAIakEEAC4CQAhqgQgAKcIACGrBEAAzQgAIQkGAAD-CgAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhpgQBAJYIACGoBAIAtwkAIakEEAC4CQAhqgQgAKcIACGrBEAAzQgAIQkGAAD_CgAggwQBAAAAAYoEQAAAAAGLBEAAAAABpgQBAAAAAagEAgAAAAGpBBAAAAABqgQgAAAAAasEQAAAAAEDRAAAlQ8AIKsFAACWDwAgsQUAADUAIAREAACJCwAwqwUAAIoLADCtBQAAjAsAILEFAACxCQAwAAAAAAAFRAAAiQ8AIEUAAJMPACCrBQAAig8AIKwFAACSDwAgsQUAACUAIAtEAACrCwAwRQAAsAsAMKsFAACsCwAwrAUAAK0LADCtBQAArgsAIK4FAACvCwAwrwUAAK8LADCwBQAArwsAMLEFAACvCwAwsgUAALELADCzBQAAsgsAMAtEAACcCwAwRQAAoQsAMKsFAACdCwAwrAUAAJ4LADCtBQAAnwsAIK4FAACgCwAwrwUAAKALADCwBQAAoAsAMLEFAACgCwAwsgUAAKILADCzBQAAowsAMAoTAACqCwAggwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAa4EAQAAAAG1BCAAAAABtgQBAAAAAe0EAQAAAAHvBAAAAO8EAgIAAABCACBEAACpCwAgAwAAAEIAIEQAAKkLACBFAACnCwAgAT0AAJEPADAPEwAA2wcAIBYAAOUHACCABAAA4wcAMIEEAABAABCCBAAA4wcAMIMEAQAAAAGKBEAArwYAIYsEQACvBgAhrAQBAMYHACGtBAEAvwYAIa4EAQCuBgAhtQQgAMIGACG2BAEAqgcAIe0EAQC_BgAh7wQAAOQH7wQiAgAAAEIAID0AAKcLACACAAAApAsAID0AAKULACANgAQAAKMLADCBBAAApAsAEIIEAACjCwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhrAQBAMYHACGtBAEAvwYAIa4EAQCuBgAhtQQgAMIGACG2BAEAqgcAIe0EAQC_BgAh7wQAAOQH7wQiDYAEAACjCwAwgQQAAKQLABCCBAAAowsAMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIawEAQDGBwAhrQQBAL8GACGuBAEArgYAIbUEIADCBgAhtgQBAKoHACHtBAEAvwYAIe8EAADkB-8EIgmDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIa4EAQCYCAAhtQQgAKcIACG2BAEAlggAIe0EAQCWCAAh7wQAAKYL7wQiAa4FAAAA7wQCChMAAKgLACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIa4EAQCYCAAhtQQgAKcIACG2BAEAlggAIe0EAQCWCAAh7wQAAKYL7wQiBUQAAIwPACBFAACPDwAgqwUAAI0PACCsBQAAjg8AILEFAAAlACAKEwAAqgsAIIMEAQAAAAGKBEAAAAABiwRAAAAAAa0EAQAAAAGuBAEAAAABtQQgAAAAAbYEAQAAAAHtBAEAAAAB7wQAAADvBAIDRAAAjA8AIKsFAACNDwAgsQUAACUAIAwYAACTCwAggwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAa4EAQAAAAGwBAAAALAEArEEAQAAAAGyBAEAAAABswQCAAAAAbQEAgAAAAG1BCAAAAABAgAAADkAIEQAALYLACADAAAAOQAgRAAAtgsAIEUAALULACABPQAAiw8AMBEWAADrBwAgGAAAyAYAIIAEAADpBwAwgQQAADcAEIIEAADpBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGsBAEAqgcAIa0EAQC_BgAhrgQBAK4GACGwBAAA6gewBCKxBAEArgYAIbIEAQCuBgAhswQCANoHACG0BAIA1QcAIbUEIADCBgAhAgAAADkAID0AALULACACAAAAswsAID0AALQLACAPgAQAALILADCBBAAAswsAEIIEAACyCwAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhrAQBAKoHACGtBAEAvwYAIa4EAQCuBgAhsAQAAOoHsAQisQQBAK4GACGyBAEArgYAIbMEAgDaBwAhtAQCANUHACG1BCAAwgYAIQ-ABAAAsgsAMIEEAACzCwAQggQAALILADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGsBAEAqgcAIa0EAQC_BgAhrgQBAK4GACGwBAAA6gewBCKxBAEArgYAIbIEAQCuBgAhswQCANoHACG0BAIA1QcAIbUEIADCBgAhC4MEAQCWCAAhigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhrgQBAJgIACGwBAAAhQuwBCKxBAEAmAgAIbIEAQCYCAAhswQCAIYLACG0BAIAtwkAIbUEIACnCAAhDBgAAIgLACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIa4EAQCYCAAhsAQAAIULsAQisQQBAJgIACGyBAEAmAgAIbMEAgCGCwAhtAQCALcJACG1BCAApwgAIQwYAACTCwAggwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAa4EAQAAAAGwBAAAALAEArEEAQAAAAGyBAEAAAABswQCAAAAAbQEAgAAAAG1BCAAAAABA0QAAIkPACCrBQAAig8AILEFAAAlACAERAAAqwsAMKsFAACsCwAwrQUAAK4LACCxBQAArwsAMAREAACcCwAwqwUAAJ0LADCtBQAAnwsAILEFAACgCwAwAAAAAAAFRAAAhA8AIEUAAIcPACCrBQAAhQ8AIKwFAACGDwAgsQUAAGwAIANEAACEDwAgqwUAAIUPACCxBQAAbAAgAAAAAAAFRAAA_w4AIEUAAIIPACCrBQAAgA8AIKwFAACBDwAgsQUAANcFACADRAAA_w4AIKsFAACADwAgsQUAANcFACAAAAAAAAVEAAD5DgAgRQAA_Q4AIKsFAAD6DgAgrAUAAPwOACCxBQAAWQAgC0QAAM8LADBFAADTCwAwqwUAANALADCsBQAA0QsAMK0FAADSCwAgrgUAAJMJADCvBQAAkwkAMLAFAACTCQAwsQUAAJMJADCyBQAA1AsAMLMFAACWCQAwCSEAAJ0JACAjAADACwAggwQBAAAAAYoEQAAAAAGLBEAAAAABtwQBAAAAAbgEAQAAAAG6BAEAAAABuwQQAAAAAQIAAABhACBEAADXCwAgAwAAAGEAIEQAANcLACBFAADWCwAgAT0AAPsOADACAAAAYQAgPQAA1gsAIAIAAACXCQAgPQAA1QsAIAeDBAEAlggAIYoEQACZCAAhiwRAAJkIACG3BAEAlggAIbgEAQCWCAAhugQBAJgIACG7BBAAywgAIQkhAACaCQAgIwAAvwsAIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIbcEAQCWCAAhuAQBAJYIACG6BAEAmAgAIbsEEADLCAAhCSEAAJ0JACAjAADACwAggwQBAAAAAYoEQAAAAAGLBEAAAAABtwQBAAAAAbgEAQAAAAG6BAEAAAABuwQQAAAAAQNEAAD5DgAgqwUAAPoOACCxBQAAWQAgBEQAAM8LADCrBQAA0AsAMK0FAADSCwAgsQUAAJMJADAAAAAAAAGuBQAAAMYEAgVEAADyDgAgRQAA9w4AIKsFAADzDgAgrAUAAPYOACCxBQAAVQAgC0QAAOwLADBFAADxCwAwqwUAAO0LADCsBQAA7gsAMK0FAADvCwAgrgUAAPALADCvBQAA8AsAMLAFAADwCwAwsQUAAPALADCyBQAA8gsAMLMFAADzCwAwC0QAAOMLADBFAADnCwAwqwUAAOQLADCsBQAA5QsAMK0FAADmCwAgrgUAAJMJADCvBQAAkwkAMLAFAACTCQAwsQUAAJMJADCyBQAA6AsAMLMFAACWCQAwCSMAAMALACAkAACeCQAggwQBAAAAAYoEQAAAAAGLBEAAAAABtwQBAAAAAbkEAQAAAAG6BAEAAAABuwQQAAAAAQIAAABhACBEAADrCwAgAwAAAGEAIEQAAOsLACBFAADqCwAgAT0AAPUOADACAAAAYQAgPQAA6gsAIAIAAACXCQAgPQAA6QsAIAeDBAEAlggAIYoEQACZCAAhiwRAAJkIACG3BAEAlggAIbkEAQCYCAAhugQBAJgIACG7BBAAywgAIQkjAAC_CwAgJAAAmwkAIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIbcEAQCWCAAhuQQBAJgIACG6BAEAmAgAIbsEEADLCAAhCSMAAMALACAkAACeCQAggwQBAAAAAYoEQAAAAAGLBEAAAAABtwQBAAAAAbkEAQAAAAG6BAEAAAABuwQQAAAAAQUiAADZCwAggwQBAAAAAbQEAgAAAAHCBAEAAAABwwQgAAAAAQIAAABdACBEAAD3CwAgAwAAAF0AIEQAAPcLACBFAAD2CwAgAT0AAPQOADAKIQAA0gcAICIAAM4HACCABAAA1AcAMIEEAABbABCCBAAA1AcAMIMEAQAAAAG0BAIA1QcAIbgEAQCqBwAhwgQBAL8GACHDBCAAwgYAIQIAAABdACA9AAD2CwAgAgAAAPQLACA9AAD1CwAgCIAEAADzCwAwgQQAAPQLABCCBAAA8wsAMIMEAQCqBwAhtAQCANUHACG4BAEAqgcAIcIEAQC_BgAhwwQgAMIGACEIgAQAAPMLADCBBAAA9AsAEIIEAADzCwAwgwQBAKoHACG0BAIA1QcAIbgEAQCqBwAhwgQBAL8GACHDBCAAwgYAIQSDBAEAlggAIbQEAgC3CQAhwgQBAJYIACHDBCAApwgAIQUiAADOCwAggwQBAJYIACG0BAIAtwkAIcIEAQCWCAAhwwQgAKcIACEFIgAA2QsAIIMEAQAAAAG0BAIAAAABwgQBAAAAAcMEIAAAAAEDRAAA8g4AIKsFAADzDgAgsQUAAFUAIAREAADsCwAwqwUAAO0LADCtBQAA7wsAILEFAADwCwAwBEQAAOMLADCrBQAA5AsAMK0FAADmCwAgsQUAAJMJADAAAAAAAAVEAADrDgAgRQAA8A4AIKsFAADsDgAgrAUAAO8OACCxBQAAJQAgC0QAAIwMADBFAACRDAAwqwUAAI0MADCsBQAAjgwAMK0FAACPDAAgrgUAAJAMADCvBQAAkAwAMLAFAACQDAAwsQUAAJAMADCyBQAAkgwAMLMFAACTDAAwC0QAAIMMADBFAACHDAAwqwUAAIQMADCsBQAAhQwAMK0FAACGDAAgrgUAAIUJADCvBQAAhQkAMLAFAACFCQAwsQUAAIUJADCyBQAAiAwAMLMFAACICQAwCgYAAMcLACAiAAChCQAggwQBAAAAAYoEQAAAAAGLBEAAAAABpgQBAAAAAb0EEAAAAAG-BEAAAAABvwRAAAAAAcEEAAAAwQQCAgAAAGwAIEQAAIsMACADAAAAbAAgRAAAiwwAIEUAAIoMACABPQAA7g4AMAIAAABsACA9AACKDAAgAgAAAIkJACA9AACJDAAgCIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIaYEAQCWCAAhvQQQAMsIACG-BEAAmQgAIb8EQADNCAAhwQQAAIsJwQQiCgYAAMYLACAiAACOCQAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhpgQBAJYIACG9BBAAywgAIb4EQACZCAAhvwRAAM0IACHBBAAAiwnBBCIKBgAAxwsAICIAAKEJACCDBAEAAAABigRAAAAAAYsEQAAAAAGmBAEAAAABvQQQAAAAAb4EQAAAAAG_BEAAAAABwQQAAADBBAIJIgAA-gsAICUAAPkLACCDBAEAAAABigRAAAAAAYsEQAAAAAG0BAIAAAABxAQBAAAAAcYEAAAAxgQCxwQQAAAAAQIAAABZACBEAACXDAAgAwAAAFkAIEQAAJcMACBFAACWDAAgAT0AAO0OADAOIAAAzQcAICIAAM4HACAlAADYBwAggAQAANYHADCBBAAAVwAQggQAANYHADCDBAEAAAABigRAAK8GACGLBEAArwYAIbQEAgDVBwAhvAQBAKoHACHEBAEAvwYAIcYEAADXB8YEIscEEAC7BwAhAgAAAFkAID0AAJYMACACAAAAlAwAID0AAJUMACALgAQAAJMMADCBBAAAlAwAEIIEAACTDAAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhtAQCANUHACG8BAEAqgcAIcQEAQC_BgAhxgQAANcHxgQixwQQALsHACELgAQAAJMMADCBBAAAlAwAEIIEAACTDAAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhtAQCANUHACG8BAEAqgcAIcQEAQC_BgAhxgQAANcHxgQixwQQALsHACEHgwQBAJYIACGKBEAAmQgAIYsEQACZCAAhtAQCALcJACHEBAEAlggAIcYEAADfC8YEIscEEAC4CQAhCSIAAOILACAlAADhCwAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhtAQCALcJACHEBAEAlggAIcYEAADfC8YEIscEEAC4CQAhCSIAAPoLACAlAAD5CwAggwQBAAAAAYoEQAAAAAGLBEAAAAABtAQCAAAAAcQEAQAAAAHGBAAAAMYEAscEEAAAAAEDRAAA6w4AIKsFAADsDgAgsQUAACUAIAREAACMDAAwqwUAAI0MADCtBQAAjwwAILEFAACQDAAwBEQAAIMMADCrBQAAhAwAMK0FAACGDAAgsQUAAIUJADAAAAAAAAAAAAAAAAAAAAAAAAAABUQAAOYOACBFAADpDgAgqwUAAOcOACCsBQAA6A4AILEFAADXBQAgA0QAAOYOACCrBQAA5w4AILEFAADXBQAgAAAAB0QAAOEOACBFAADkDgAgqwUAAOIOACCsBQAA4w4AIK8FAAAjACCwBQAAIwAgsQUAACUAIANEAADhDgAgqwUAAOIOACCxBQAAJQAgAAAAB0QAANwOACBFAADfDgAgqwUAAN0OACCsBQAA3g4AIK8FAAAzACCwBQAAMwAgsQUAADUAIANEAADcDgAgqwUAAN0OACCxBQAANQAgAAAABUQAANcOACBFAADaDgAgqwUAANgOACCsBQAA2Q4AILEFAADXBQAgA0QAANcOACCrBQAA2A4AILEFAADXBQAgAAAAAa4FAAAA-gQCBUQAAM4OACBFAADVDgAgqwUAAM8OACCsBQAA1A4AILEFAAAlACAHRAAAzA4AIEUAANIOACCrBQAAzQ4AIKwFAADRDgAgrwUAACkAILAFAAApACCxBQAAKwAgC0QAAMYMADBFAADKDAAwqwUAAMcMADCsBQAAyAwAMK0FAADJDAAgrgUAAMEJADCvBQAAwQkAMLAFAADBCQAwsQUAAMEJADCyBQAAywwAMLMFAADECQAwBgYAAL4MACCDBAEAAAABpgQBAAAAAcEEAAAA8gQC8gRAAAAAAfMEAQAAAAECAAAAIQAgRAAAzgwAIAMAAAAhACBEAADODAAgRQAAzQwAIAE9AADQDgAwAgAAACEAID0AAM0MACACAAAAxQkAID0AAMwMACAFgwQBAJYIACGmBAEAlggAIcEEAADHCfIEIvIEQACZCAAh8wQBAJgIACEGBgAAvQwAIIMEAQCWCAAhpgQBAJYIACHBBAAAxwnyBCLyBEAAmQgAIfMEAQCYCAAhBgYAAL4MACCDBAEAAAABpgQBAAAAAcEEAAAA8gQC8gRAAAAAAfMEAQAAAAEDRAAAzg4AIKsFAADPDgAgsQUAACUAIANEAADMDgAgqwUAAM0OACCxBQAAKwAgBEQAAMYMADCrBQAAxwwAMK0FAADJDAAgsQUAAMEJADAAAAABrgUAAAD7BAIFRAAAxg4AIEUAAMoOACCrBQAAxw4AIKwFAADJDgAgsQUAACUAIAtEAADYDAAwRQAA3QwAMKsFAADZDAAwrAUAANoMADCtBQAA2wwAIK4FAADcDAAwrwUAANwMADCwBQAA3AwAMLEFAADcDAAwsgUAAN4MADCzBQAA3wwAMAwTAADPDAAgKwAA0QwAIIMEAQAAAAGKBEAAAAABiwRAAAAAAa0EAQAAAAG2BAEAAAABwQQAAAD6BAL1BAEAAAAB9gRAAAAAAfcEQAAAAAH4BAEAAAABAgAAAC8AIEQAAOMMACADAAAALwAgRAAA4wwAIEUAAOIMACABPQAAyA4AMBETAADbBwAgKgAA8QcAICsAAMcGACCABAAA7wcAMIEEAAAtABCCBAAA7wcAMIMEAQAAAAGKBEAArwYAIYsEQACvBgAhrQQBAL8GACG2BAEAqgcAIcEEAADwB_oEIvQEAQDGBwAh9QQBAK4GACH2BEAArwYAIfcEQACvBgAh-AQBAK4GACECAAAALwAgPQAA4gwAIAIAAADgDAAgPQAA4QwAIA6ABAAA3wwAMIEEAADgDAAQggQAAN8MADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIbYEAQCqBwAhwQQAAPAH-gQi9AQBAMYHACH1BAEArgYAIfYEQACvBgAh9wRAAK8GACH4BAEArgYAIQ6ABAAA3wwAMIEEAADgDAAQggQAAN8MADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIbYEAQCqBwAhwQQAAPAH-gQi9AQBAMYHACH1BAEArgYAIfYEQACvBgAh9wRAAK8GACH4BAEArgYAIQqDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIbYEAQCWCAAhwQQAAMIM-gQi9QQBAJgIACH2BEAAmQgAIfcEQACZCAAh-AQBAJgIACEMEwAAwwwAICsAAMUMACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIbYEAQCWCAAhwQQAAMIM-gQi9QQBAJgIACH2BEAAmQgAIfcEQACZCAAh-AQBAJgIACEMEwAAzwwAICsAANEMACCDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABtgQBAAAAAcEEAAAA-gQC9QQBAAAAAfYEQAAAAAH3BEAAAAAB-AQBAAAAAQNEAADGDgAgqwUAAMcOACCxBQAAJQAgBEQAANgMADCrBQAA2QwAMK0FAADbDAAgsQUAANwMADAAAAAAAAVEAADBDgAgRQAAxA4AIKsFAADCDgAgrAUAAMMOACCxBQAABwAgA0QAAMEOACCrBQAAwg4AILEFAAAHACAAAAAFRAAAvA4AIEUAAL8OACCrBQAAvQ4AIKwFAAC-DgAgsQUAANcFACADRAAAvA4AIKsFAAC9DgAgsQUAANcFACAAAAAAAAGuBQAAAJQFAgVEAACuDgAgRQAAug4AIKsFAACvDgAgrAUAALkOACCxBQAA6AEAIAtEAADaDQAwRQAA3g0AMKsFAADbDQAwrAUAANwNADCtBQAA3Q0AIK4FAACNCgAwrwUAAI0KADCwBQAAjQoAMLEFAACNCgAwsgUAAN8NADCzBQAAkAoAMAtEAADODQAwRQAA0w0AMKsFAADPDQAwrAUAANANADCtBQAA0Q0AIK4FAADSDQAwrwUAANINADCwBQAA0g0AMLEFAADSDQAwsgUAANQNADCzBQAA1Q0AMAtEAADFDQAwRQAAyQ0AMKsFAADGDQAwrAUAAMcNADCtBQAAyA0AIK4FAADcDAAwrwUAANwMADCwBQAA3AwAMLEFAADcDAAwsgUAAMoNADCzBQAA3wwAMAtEAAC5DQAwRQAAvg0AMKsFAAC6DQAwrAUAALsNADCtBQAAvA0AIK4FAAC9DQAwrwUAAL0NADCwBQAAvQ0AMLEFAAC9DQAwsgUAAL8NADCzBQAAwA0AMAtEAACwDQAwRQAAtA0AMKsFAACxDQAwrAUAALINADCtBQAAsw0AIK4FAACgCwAwrwUAAKALADCwBQAAoAsAMLEFAACgCwAwsgUAALUNADCzBQAAowsAMAtEAACZDQAwRQAAng0AMKsFAACaDQAwrAUAAJsNADCtBQAAnA0AIK4FAACdDQAwrwUAAJ0NADCwBQAAnQ0AMLEFAACdDQAwsgUAAJ8NADCzBQAAoA0AMAtEAACNDQAwRQAAkg0AMKsFAACODQAwrAUAAI8NADCtBQAAkA0AIK4FAACRDQAwrwUAAJENADCwBQAAkQ0AMLEFAACRDQAwsgUAAJMNADCzBQAAlA0AMAtEAACBDQAwRQAAhg0AMKsFAACCDQAwrAUAAIMNADCtBQAAhA0AIK4FAACFDQAwrwUAAIUNADCwBQAAhQ0AMLEFAACFDQAwsgUAAIcNADCzBQAAiA0AMAeDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABtQQgAAAAAesEAQAAAAHsBEAAAAABAgAAAHIAIEQAAIwNACADAAAAcgAgRAAAjA0AIEUAAIsNACABPQAAuA4AMAwTAADJBwAggAQAAMgHADCBBAAAcAAQggQAAMgHADCDBAEAAAABigRAAK8GACGLBEAArwYAIa0EAQC_BgAhtQQgAMIGACG2BAEAxgcAIesEAQC_BgAh7ARAAL0HACECAAAAcgAgPQAAiw0AIAIAAACJDQAgPQAAig0AIAuABAAAiA0AMIEEAACJDQAQggQAAIgNADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIbUEIADCBgAhtgQBAMYHACHrBAEAvwYAIewEQAC9BwAhC4AEAACIDQAwgQQAAIkNABCCBAAAiA0AMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIa0EAQC_BgAhtQQgAMIGACG2BAEAxgcAIesEAQC_BgAh7ARAAL0HACEHgwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACG1BCAApwgAIesEAQCWCAAh7ARAAM0IACEHgwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACG1BCAApwgAIesEAQCWCAAh7ARAAM0IACEHgwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAbUEIAAAAAHrBAEAAAAB7ARAAAAAAQwmAACZDAAgJwAAmgwAIIMEAQAAAAGKBEAAAAABiwRAAAAAAa0EAQAAAAGuBAEAAAABtQQgAAAAAcgEEAAAAAHJBAIAAAABygRAAAAAAcsEQAAAAAECAAAAVQAgRAAAmA0AIAMAAABVACBEAACYDQAgRQAAlw0AIAE9AAC3DgAwERMAANsHACAmAADcBwAgJwAAygYAIIAEAADZBwAwgQQAAFMAEIIEAADZBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIa4EAQCuBgAhtQQgAMIGACG2BAEAqgcAIcgEEAC7BwAhyQQCANoHACHKBEAAvQcAIcsEQAC9BwAhAgAAAFUAID0AAJcNACACAAAAlQ0AID0AAJYNACAOgAQAAJQNADCBBAAAlQ0AEIIEAACUDQAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhrQQBAL8GACGuBAEArgYAIbUEIADCBgAhtgQBAKoHACHIBBAAuwcAIckEAgDaBwAhygRAAL0HACHLBEAAvQcAIQ6ABAAAlA0AMIEEAACVDQAQggQAAJQNADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIa4EAQCuBgAhtQQgAMIGACG2BAEAqgcAIcgEEAC7BwAhyQQCANoHACHKBEAAvQcAIcsEQAC9BwAhCoMEAQCWCAAhigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhrgQBAJgIACG1BCAApwgAIcgEEAC4CQAhyQQCAIYLACHKBEAAzQgAIcsEQADNCAAhDCYAAIEMACAnAACCDAAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACGuBAEAmAgAIbUEIACnCAAhyAQQALgJACHJBAIAhgsAIcoEQADNCAAhywRAAM0IACEMJgAAmQwAICcAAJoMACCDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABrgQBAAAAAbUEIAAAAAHIBBAAAAAByQQCAAAAAcoEQAAAAAHLBEAAAAABCh4AAK8NACCDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABtQQgAAAAAcgEEAAAAAGbBQEAAAABnAVAAAAAAZ0FAQAAAAECAAAASgAgRAAArg0AIAMAAABKACBEAACuDQAgRQAAow0AIAE9AAC2DgAwDxMAANsHACAeAADJBgAggAQAAOIHADCBBAAASAAQggQAAOIHADCDBAEAAAABigRAAK8GACGLBEAArwYAIa0EAQC_BgAhtQQgAMIGACG2BAEAqgcAIcgEEAC7BwAhmwUBAL8GACGcBUAAvQcAIZ0FAQCuBgAhAgAAAEoAID0AAKMNACACAAAAoQ0AID0AAKINACANgAQAAKANADCBBAAAoQ0AEIIEAACgDQAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhrQQBAL8GACG1BCAAwgYAIbYEAQCqBwAhyAQQALsHACGbBQEAvwYAIZwFQAC9BwAhnQUBAK4GACENgAQAAKANADCBBAAAoQ0AEIIEAACgDQAwgwQBAKoHACGKBEAArwYAIYsEQACvBgAhrQQBAL8GACG1BCAAwgYAIbYEAQCqBwAhyAQQALsHACGbBQEAvwYAIZwFQAC9BwAhnQUBAK4GACEJgwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACG1BCAApwgAIcgEEAC4CQAhmwUBAJYIACGcBUAAzQgAIZ0FAQCYCAAhCh4AAKQNACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIbUEIACnCAAhyAQQALgJACGbBQEAlggAIZwFQADNCAAhnQUBAJgIACELRAAApQ0AMEUAAKkNADCrBQAApg0AMKwFAACnDQAwrQUAAKgNACCuBQAAxQgAMK8FAADFCAAwsAUAAMUIADCxBQAAxQgAMLIFAACqDQAwswUAAMgIADAOBgAA0wgAIB0AAKwJACCDBAEAAAABigRAAAAAAYsEQAAAAAGmBAEAAAABugQBAAAAAb8EQAAAAAHBBAAAAJkFAscEEAAAAAHtBAEAAAABlwUBAAAAAZkFQAAAAAGaBQEAAAABAgAAAE4AIEQAAK0NACADAAAATgAgRAAArQ0AIEUAAKwNACABPQAAtQ4AMAIAAABOACA9AACsDQAgAgAAAMkIACA9AACrDQAgDIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIaYEAQCWCAAhugQBAJgIACG_BEAAmQgAIcEEAADMCJkFIscEEADLCAAh7QQBAJgIACGXBQEAmAgAIZkFQADNCAAhmgUBAJgIACEOBgAA0AgAIB0AAKoJACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGmBAEAlggAIboEAQCYCAAhvwRAAJkIACHBBAAAzAiZBSLHBBAAywgAIe0EAQCYCAAhlwUBAJgIACGZBUAAzQgAIZoFAQCYCAAhDgYAANMIACAdAACsCQAggwQBAAAAAYoEQAAAAAGLBEAAAAABpgQBAAAAAboEAQAAAAG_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_gQBAAAAAf8EQAAAAAGABUAAAAABAgAAACsAIEQAANkNACADAAAAKwAgRAAA2Q0AIEUAANgNACABPQAAsQ4AMBATAADbBwAgFAAA9AcAIIAEAADyBwAwgQQAACkAEIIEAADyBwAwgwQBAAAAAYoEQACvBgAhiwRAAK8GACGiBCAAwgYAIbYEAQCqBwAh-wQAAPMH-wQi_AQBAL8GACH9BAEAvwYAIf4EAQC_BgAh_wRAAL0HACGABUAAvQcAIQIAAAArACA9AADYDQAgAgAAANYNACA9AADXDQAgDoAEAADVDQAwgQQAANYNABCCBAAA1Q0AMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIaIEIADCBgAhtgQBAKoHACH7BAAA8wf7BCL8BAEAvwYAIf0EAQC_BgAh_gQBAL8GACH_BEAAvQcAIYAFQAC9BwAhDoAEAADVDQAwgQQAANYNABCCBAAA1Q0AMIMEAQCqBwAhigRAAK8GACGLBEAArwYAIaIEIADCBgAhtgQBAKoHACH7BAAA8wf7BCL8BAEAvwYAIf0EAQC_BgAh_gQBAL8GACH_BEAAvQcAIYAFQAC9BwAhCoMEAQCWCAAhigRAAJkIACGLBEAAmQgAIaIEIACnCAAh-wQAANUM-wQi_AQBAJYIACH9BAEAlggAIf4EAQCWCAAh_wRAAM0IACGABUAAzQgAIQsUAADXDAAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhogQgAKcIACH7BAAA1Qz7BCL8BAEAlggAIf0EAQCWCAAh_gQBAJYIACH_BEAAzQgAIYAFQADNCAAhCxQAAOUMACCDBAEAAAABigRAAAAAAYsEQAAAAAGiBCAAAAAB-wQAAAD7BAL8BAEAAAAB_QQBAAAAAf4EAQAAAAH_BEAAAAABgAVAAAAAARAGAADxDAAgDwAA2QoAIDYAANgKACA3AADaCgAggwQBAAAAAYoEQAAAAAGLBEAAAAABpgQBAAAAAb4EQAAAAAHBBAAAAIcFAocFQAAAAAGIBUAAAAABiQVAAAAAAYoFIAAAAAGLBSAAAAABjAUgAAAAAQIAAAAHACBEAADiDQAgAwAAAAcAIEQAAOINACBFAADhDQAgAT0AALAOADACAAAABwAgPQAA4Q0AIAIAAACRCgAgPQAA4A0AIAyDBAEAlggAIYoEQACZCAAhiwRAAJkIACGmBAEAlggAIb4EQADNCAAhwQQAAJMKhwUihwVAAJkIACGIBUAAzQgAIYkFQADNCAAhigUgAKcIACGLBSAApwgAIYwFIACnCAAhEAYAAPAMACAPAACXCgAgNgAAlgoAIDcAAJgKACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGmBAEAlggAIb4EQADNCAAhwQQAAJMKhwUihwVAAJkIACGIBUAAzQgAIYkFQADNCAAhigUgAKcIACGLBSAApwgAIYwFIACnCAAhEAYAAPEMACAPAADZCgAgNgAA2AoAIDcAANoKACCDBAEAAAABigRAAAAAAYsEQAAAAAGmBAEAAAABvgRAAAAAAcEEAAAAhwUChwVAAAAAAYgFQAAAAAGJBUAAAAABigUgAAAAAYsFIAAAAAGMBSAAAAABA0QAAK4OACCrBQAArw4AILEFAADoAQAgBEQAANoNADCrBQAA2w0AMK0FAADdDQAgsQUAAI0KADAERAAAzg0AMKsFAADPDQAwrQUAANENACCxBQAA0g0AMAREAADFDQAwqwUAAMYNADCtBQAAyA0AILEFAADcDAAwBEQAALkNADCrBQAAug0AMK0FAAC8DQAgsQUAAL0NADAERAAAsA0AMKsFAACxDQAwrQUAALMNACCxBQAAoAsAMAREAACZDQAwqwUAAJoNADCtBQAAnA0AILEFAACdDQAwBEQAAI0NADCrBQAAjg0AMK0FAACQDQAgsQUAAJENADAERAAAgQ0AMKsFAACCDQAwrQUAAIQNACCxBQAAhQ0AMAAAAAtEAADwDQAwRQAA9Q0AMKsFAADxDQAwrAUAAPINADCtBQAA8w0AIK4FAAD0DQAwrwUAAPQNADCwBQAA9A0AMLEFAAD0DQAwsgUAAPYNADCzBQAA9w0AMBIFAADkDQAgFAAA5g0AIBUAAOUNACAaAADoDQAgGwAA5w0AIB8AAOkNACAoAADqDQAgKQAA6w0AIIMEAQAAAAGKBEAAAAABiwRAAAAAAa0EAQAAAAHBBAAAAJQFAo4FEAAAAAGPBQIAAAABkAVAAAAAAZEFQAAAAAGSBSAAAAABAgAAACUAIEQAAPsNACADAAAAJQAgRAAA-w0AIEUAAPoNACABPQAArQ4AMBcFAADEBgAgEgAA9wcAIBQAAPQHACAVAAD4BwAgGgAA7gcAIBsAAPkHACAfAAD6BwAgKAAA-wcAICkAAPwHACCABAAA9QcAMIEEAAAjABCCBAAA9QcAMIMEAQAAAAGKBEAArwYAIYsEQACvBgAhrQQBAL8GACHBBAAA9geUBSKNBQEAqgcAIY4FEAC7BwAhjwUCANoHACGQBUAAvQcAIZEFQAC9BwAhkgUgAMIGACECAAAAJQAgPQAA-g0AIAIAAAD4DQAgPQAA-Q0AIA6ABAAA9w0AMIEEAAD4DQAQggQAAPcNADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIcEEAAD2B5QFIo0FAQCqBwAhjgUQALsHACGPBQIA2gcAIZAFQAC9BwAhkQVAAL0HACGSBSAAwgYAIQ6ABAAA9w0AMIEEAAD4DQAQggQAAPcNADCDBAEAqgcAIYoEQACvBgAhiwRAAK8GACGtBAEAvwYAIcEEAAD2B5QFIo0FAQCqBwAhjgUQALsHACGPBQIA2gcAIZAFQAC9BwAhkQVAAL0HACGSBSAAwgYAIQqDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIcEEAAD3DJQFIo4FEAC4CQAhjwUCAIYLACGQBUAAzQgAIZEFQADNCAAhkgUgAKcIACESBQAA-QwAIBQAAPsMACAVAAD6DAAgGgAA_QwAIBsAAPwMACAfAAD-DAAgKAAA_wwAICkAAIANACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIcEEAAD3DJQFIo4FEAC4CQAhjwUCAIYLACGQBUAAzQgAIZEFQADNCAAhkgUgAKcIACESBQAA5A0AIBQAAOYNACAVAADlDQAgGgAA6A0AIBsAAOcNACAfAADpDQAgKAAA6g0AICkAAOsNACCDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABwQQAAACUBQKOBRAAAAABjwUCAAAAAZAFQAAAAAGRBUAAAAABkgUgAAAAAQREAADwDQAwqwUAAPENADCtBQAA8w0AILEFAAD0DQAwAAAAAAAAAAAAAAAFRAAAqA4AIEUAAKsOACCrBQAAqQ4AIKwFAACqDgAgsQUAACUAIANEAACoDgAgqwUAAKkOACCxBQAAJQAgAAAACAYAAJwIACAPAADvCgAgEwAAjw4AIDYAAKcOACA3AAD3CgAgvgQAAJIIACCIBQAAkggAIIkFAACSCAAgAAwFAADuCgAgEgAAng4AIBQAAJ0OACAVAACfDgAgGgAAmw4AIBsAAKAOACAfAAChDgAgKAAAog4AICkAAKMOACCPBQAAkggAIJAFAACSCAAgkQUAAJIIACAHEwAAjw4AICYAAJYOACAnAAD0CgAgrgQAAJIIACDJBAAAkggAIMoEAACSCAAgywQAAJIIACAABQYAAJwIACAgAACQDgAgIgAAkQ4AIL0EAACSCAAgvwQAAJIIACADIAAAkA4AICIAAJEOACAlAACVDgAgAiEAAJMOACAiAACRDgAgAAAEEwAAjw4AIB4AAPMKACCcBQAAkggAIJ0FAACSCAAgBBMAAI8OACAZAACaDgAgGgAAmw4AIK4EAACSCAAgBhYAAJgOACAYAADyCgAgrgQAAJIIACCxBAAAkggAILIEAACSCAAgswQAAJIIACAAAAQTAACPDgAgFAAAnQ4AIP8EAACSCAAggAUAAJIIACAAAxEAAP0NACCuBAAAkggAIJUFAACSCAAgAAAAAAAGEwAAjw4AICoAAJwOACArAADxCgAg9AQAAJIIACD1BAAAkggAIPgEAACSCAAgCwYAAJwIACAHAACNDgAgCQAAjg4AIA4AAPAKACDYBAAAkggAINkEAACSCAAg2gQAAJIIACDbBAAAkggAIN4EAACSCAAg3wQAAJIIACDgBAAAkggAIAQHAACNDgAgCQAAjg4AIAsAAPYKACDfBAAAkggAIAATBQAA5A0AIBIAAOMNACAUAADmDQAgFQAA5Q0AIBoAAOgNACAbAADnDQAgKAAA6g0AICkAAOsNACCDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABwQQAAACUBQKNBQEAAAABjgUQAAAAAY8FAgAAAAGQBUAAAAABkQVAAAAAAZIFIAAAAAECAAAAJQAgRAAAqA4AIAMAAAAjACBEAACoDgAgRQAArA4AIBUAAAAjACAFAAD5DAAgEgAA-AwAIBQAAPsMACAVAAD6DAAgGgAA_QwAIBsAAPwMACAoAAD_DAAgKQAAgA0AID0AAKwOACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIcEEAAD3DJQFIo0FAQCWCAAhjgUQALgJACGPBQIAhgsAIZAFQADNCAAhkQVAAM0IACGSBSAApwgAIRMFAAD5DAAgEgAA-AwAIBQAAPsMACAVAAD6DAAgGgAA_QwAIBsAAPwMACAoAAD_DAAgKQAAgA0AIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhwQQAAPcMlAUijQUBAJYIACGOBRAAuAkAIY8FAgCGCwAhkAVAAM0IACGRBUAAzQgAIZIFIACnCAAhCoMEAQAAAAGKBEAAAAABiwRAAAAAAa0EAQAAAAHBBAAAAJQFAo4FEAAAAAGPBQIAAAABkAVAAAAAAZEFQAAAAAGSBSAAAAABCYMEAQAAAAGGBAAAAIYEAooEQAAAAAGLBEAAAAABrQQBAAAAAa4EAQAAAAG1BCAAAAABlAUBAAAAAZUFAQAAAAECAAAA6AEAIEQAAK4OACAMgwQBAAAAAYoEQAAAAAGLBEAAAAABpgQBAAAAAb4EQAAAAAHBBAAAAIcFAocFQAAAAAGIBUAAAAABiQVAAAAAAYoFIAAAAAGLBSAAAAABjAUgAAAAAQqDBAEAAAABigRAAAAAAYsEQAAAAAGiBCAAAAAB-wQAAAD7BAL8BAEAAAAB_QQBAAAAAf4EAQAAAAH_BEAAAAABgAVAAAAAAQqDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABwQQAAAD6BAL0BAEAAAAB9QQBAAAAAfYEQAAAAAH3BEAAAAAB-AQBAAAAAQeDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABrgQBAAAAAbQEAgAAAAG1BCAAAAABCYMEAQAAAAGKBEAAAAABiwRAAAAAAawEAQAAAAGtBAEAAAABrgQBAAAAAbUEIAAAAAHtBAEAAAAB7wQAAADvBAIMgwQBAAAAAYoEQAAAAAGLBEAAAAABpgQBAAAAAboEAQAAAAG_BEAAAAABwQQAAACZBQLHBBAAAAAB7QQBAAAAAZcFAQAAAAGZBUAAAAABmgUBAAAAAQmDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABtQQgAAAAAcgEEAAAAAGbBQEAAAABnAVAAAAAAZ0FAQAAAAEKgwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAa4EAQAAAAG1BCAAAAAByAQQAAAAAckEAgAAAAHKBEAAAAABywRAAAAAAQeDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABtQQgAAAAAesEAQAAAAHsBEAAAAABAwAAAOsBACBEAACuDgAgRQAAuw4AIAsAAADrAQAgPQAAuw4AIIMEAQCWCAAhhgQAAJcIhgQiigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhrgQBAJgIACG1BCAApwgAIZQFAQCWCAAhlQUBAJgIACEJgwQBAJYIACGGBAAAlwiGBCKKBEAAmQgAIYsEQACZCAAhrQQBAJYIACGuBAEAmAgAIbUEIACnCAAhlAUBAJYIACGVBQEAmAgAIRcCAADgCgAgDwAA4goAIBAAAOMKACAtAADkCgAgLgAA5QoAIC8AAOYKACAwAADnCgAgMQAA6AoAIDIAAOkKACAzAADqCgAgNAAA6woAIDUAAOwKACCDBAEAAAABigRAAAAAAYsEQAAAAAGZBAEAAAABmgQBAAAAAZsEAQAAAAGcBAEAAAABngQAAACeBAKgBAAAAKAEAqEEAQAAAAGiBCAAAAABAgAAANcFACBEAAC8DgAgAwAAAFAAIEQAALwOACBFAADADgAgGQAAAFAAIAIAAKgIACAPAACqCAAgEAAAqwgAIC0AAKwIACAuAACtCAAgLwAArggAIDAAAK8IACAxAACwCAAgMgAAsQgAIDMAALIIACA0AACzCAAgNQAAtAgAID0AAMAOACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGZBAEAlggAIZoEAQCWCAAhmwQBAJYIACGcBAEAmAgAIZ4EAAClCJ4EIqAEAACmCKAEIqEEAQCYCAAhogQgAKcIACEXAgAAqAgAIA8AAKoIACAQAACrCAAgLQAArAgAIC4AAK0IACAvAACuCAAgMAAArwgAIDEAALAIACAyAACxCAAgMwAAsggAIDQAALMIACA1AAC0CAAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhmQQBAJYIACGaBAEAlggAIZsEAQCWCAAhnAQBAJgIACGeBAAApQieBCKgBAAApgigBCKhBAEAmAgAIaIEIACnCAAhEQYAAPEMACAPAADZCgAgEwAA1woAIDcAANoKACCDBAEAAAABigRAAAAAAYsEQAAAAAGmBAEAAAABtgQBAAAAAb4EQAAAAAHBBAAAAIcFAocFQAAAAAGIBUAAAAABiQVAAAAAAYoFIAAAAAGLBSAAAAABjAUgAAAAAQIAAAAHACBEAADBDgAgAwAAAAUAIEQAAMEOACBFAADFDgAgEwAAAAUAIAYAAPAMACAPAACXCgAgEwAAlQoAIDcAAJgKACA9AADFDgAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhpgQBAJYIACG2BAEAlggAIb4EQADNCAAhwQQAAJMKhwUihwVAAJkIACGIBUAAzQgAIYkFQADNCAAhigUgAKcIACGLBSAApwgAIYwFIACnCAAhEQYAAPAMACAPAACXCgAgEwAAlQoAIDcAAJgKACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGmBAEAlggAIbYEAQCWCAAhvgRAAM0IACHBBAAAkwqHBSKHBUAAmQgAIYgFQADNCAAhiQVAAM0IACGKBSAApwgAIYsFIACnCAAhjAUgAKcIACETBQAA5A0AIBIAAOMNACAUAADmDQAgGgAA6A0AIBsAAOcNACAfAADpDQAgKAAA6g0AICkAAOsNACCDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABwQQAAACUBQKNBQEAAAABjgUQAAAAAY8FAgAAAAGQBUAAAAABkQVAAAAAAZIFIAAAAAECAAAAJQAgRAAAxg4AIAqDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABtgQBAAAAAcEEAAAA-gQC9QQBAAAAAfYEQAAAAAH3BEAAAAAB-AQBAAAAAQMAAAAjACBEAADGDgAgRQAAyw4AIBUAAAAjACAFAAD5DAAgEgAA-AwAIBQAAPsMACAaAAD9DAAgGwAA_AwAIB8AAP4MACAoAAD_DAAgKQAAgA0AID0AAMsOACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIcEEAAD3DJQFIo0FAQCWCAAhjgUQALgJACGPBQIAhgsAIZAFQADNCAAhkQVAAM0IACGSBSAApwgAIRMFAAD5DAAgEgAA-AwAIBQAAPsMACAaAAD9DAAgGwAA_AwAIB8AAP4MACAoAAD_DAAgKQAAgA0AIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhwQQAAPcMlAUijQUBAJYIACGOBRAAuAkAIY8FAgCGCwAhkAVAAM0IACGRBUAAzQgAIZIFIACnCAAhDBMAAOQMACCDBAEAAAABigRAAAAAAYsEQAAAAAGiBCAAAAABtgQBAAAAAfsEAAAA-wQC_AQBAAAAAf0EAQAAAAH-BAEAAAAB_wRAAAAAAYAFQAAAAAECAAAAKwAgRAAAzA4AIBMFAADkDQAgEgAA4w0AIBUAAOUNACAaAADoDQAgGwAA5w0AIB8AAOkNACAoAADqDQAgKQAA6w0AIIMEAQAAAAGKBEAAAAABiwRAAAAAAa0EAQAAAAHBBAAAAJQFAo0FAQAAAAGOBRAAAAABjwUCAAAAAZAFQAAAAAGRBUAAAAABkgUgAAAAAQIAAAAlACBEAADODgAgBYMEAQAAAAGmBAEAAAABwQQAAADyBALyBEAAAAAB8wQBAAAAAQMAAAApACBEAADMDgAgRQAA0w4AIA4AAAApACATAADWDAAgPQAA0w4AIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIaIEIACnCAAhtgQBAJYIACH7BAAA1Qz7BCL8BAEAlggAIf0EAQCWCAAh_gQBAJYIACH_BEAAzQgAIYAFQADNCAAhDBMAANYMACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGiBCAApwgAIbYEAQCWCAAh-wQAANUM-wQi_AQBAJYIACH9BAEAlggAIf4EAQCWCAAh_wRAAM0IACGABUAAzQgAIQMAAAAjACBEAADODgAgRQAA1g4AIBUAAAAjACAFAAD5DAAgEgAA-AwAIBUAAPoMACAaAAD9DAAgGwAA_AwAIB8AAP4MACAoAAD_DAAgKQAAgA0AID0AANYOACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIcEEAAD3DJQFIo0FAQCWCAAhjgUQALgJACGPBQIAhgsAIZAFQADNCAAhkQVAAM0IACGSBSAApwgAIRMFAAD5DAAgEgAA-AwAIBUAAPoMACAaAAD9DAAgGwAA_AwAIB8AAP4MACAoAAD_DAAgKQAAgA0AIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhwQQAAPcMlAUijQUBAJYIACGOBRAAuAkAIY8FAgCGCwAhkAVAAM0IACGRBUAAzQgAIZIFIACnCAAhFwIAAOAKACAFAADhCgAgDwAA4goAIBAAAOMKACAuAADlCgAgLwAA5goAIDAAAOcKACAxAADoCgAgMgAA6QoAIDMAAOoKACA0AADrCgAgNQAA7AoAIIMEAQAAAAGKBEAAAAABiwRAAAAAAZkEAQAAAAGaBAEAAAABmwQBAAAAAZwEAQAAAAGeBAAAAJ4EAqAEAAAAoAQCoQQBAAAAAaIEIAAAAAECAAAA1wUAIEQAANcOACADAAAAUAAgRAAA1w4AIEUAANsOACAZAAAAUAAgAgAAqAgAIAUAAKkIACAPAACqCAAgEAAAqwgAIC4AAK0IACAvAACuCAAgMAAArwgAIDEAALAIACAyAACxCAAgMwAAsggAIDQAALMIACA1AAC0CAAgPQAA2w4AIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIZkEAQCWCAAhmgQBAJYIACGbBAEAlggAIZwEAQCYCAAhngQAAKUIngQioAQAAKYIoAQioQQBAJgIACGiBCAApwgAIRcCAACoCAAgBQAAqQgAIA8AAKoIACAQAACrCAAgLgAArQgAIC8AAK4IACAwAACvCAAgMQAAsAgAIDIAALEIACAzAACyCAAgNAAAswgAIDUAALQIACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGZBAEAlggAIZoEAQCWCAAhmwQBAJYIACGcBAEAmAgAIZ4EAAClCJ4EIqAEAACmCKAEIqEEAQCYCAAhogQgAKcIACEKEwAAtwsAIBkAALgLACCDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABrgQBAAAAAbQEAgAAAAG1BCAAAAABtgQBAAAAAQIAAAA1ACBEAADcDgAgAwAAADMAIEQAANwOACBFAADgDgAgDAAAADMAIBMAAJkLACAZAACaCwAgPQAA4A4AIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhrgQBAJgIACG0BAIAtwkAIbUEIACnCAAhtgQBAJYIACEKEwAAmQsAIBkAAJoLACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIa4EAQCYCAAhtAQCALcJACG1BCAApwgAIbYEAQCWCAAhEwUAAOQNACASAADjDQAgFAAA5g0AIBUAAOUNACAaAADoDQAgGwAA5w0AIB8AAOkNACAoAADqDQAggwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAcEEAAAAlAUCjQUBAAAAAY4FEAAAAAGPBQIAAAABkAVAAAAAAZEFQAAAAAGSBSAAAAABAgAAACUAIEQAAOEOACADAAAAIwAgRAAA4Q4AIEUAAOUOACAVAAAAIwAgBQAA-QwAIBIAAPgMACAUAAD7DAAgFQAA-gwAIBoAAP0MACAbAAD8DAAgHwAA_gwAICgAAP8MACA9AADlDgAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACHBBAAA9wyUBSKNBQEAlggAIY4FEAC4CQAhjwUCAIYLACGQBUAAzQgAIZEFQADNCAAhkgUgAKcIACETBQAA-QwAIBIAAPgMACAUAAD7DAAgFQAA-gwAIBoAAP0MACAbAAD8DAAgHwAA_gwAICgAAP8MACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIcEEAAD3DJQFIo0FAQCWCAAhjgUQALgJACGPBQIAhgsAIZAFQADNCAAhkQVAAM0IACGSBSAApwgAIRcCAADgCgAgBQAA4QoAIA8AAOIKACAQAADjCgAgLQAA5AoAIC4AAOUKACAvAADmCgAgMAAA5woAIDIAAOkKACAzAADqCgAgNAAA6woAIDUAAOwKACCDBAEAAAABigRAAAAAAYsEQAAAAAGZBAEAAAABmgQBAAAAAZsEAQAAAAGcBAEAAAABngQAAACeBAKgBAAAAKAEAqEEAQAAAAGiBCAAAAABAgAAANcFACBEAADmDgAgAwAAAFAAIEQAAOYOACBFAADqDgAgGQAAAFAAIAIAAKgIACAFAACpCAAgDwAAqggAIBAAAKsIACAtAACsCAAgLgAArQgAIC8AAK4IACAwAACvCAAgMgAAsQgAIDMAALIIACA0AACzCAAgNQAAtAgAID0AAOoOACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGZBAEAlggAIZoEAQCWCAAhmwQBAJYIACGcBAEAmAgAIZ4EAAClCJ4EIqAEAACmCKAEIqEEAQCYCAAhogQgAKcIACEXAgAAqAgAIAUAAKkIACAPAACqCAAgEAAAqwgAIC0AAKwIACAuAACtCAAgLwAArggAIDAAAK8IACAyAACxCAAgMwAAsggAIDQAALMIACA1AAC0CAAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhmQQBAJYIACGaBAEAlggAIZsEAQCWCAAhnAQBAJgIACGeBAAApQieBCKgBAAApgigBCKhBAEAmAgAIaIEIACnCAAhEwUAAOQNACASAADjDQAgFAAA5g0AIBUAAOUNACAaAADoDQAgGwAA5w0AIB8AAOkNACApAADrDQAggwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAcEEAAAAlAUCjQUBAAAAAY4FEAAAAAGPBQIAAAABkAVAAAAAAZEFQAAAAAGSBSAAAAABAgAAACUAIEQAAOsOACAHgwQBAAAAAYoEQAAAAAGLBEAAAAABtAQCAAAAAcQEAQAAAAHGBAAAAMYEAscEEAAAAAEIgwQBAAAAAYoEQAAAAAGLBEAAAAABpgQBAAAAAb0EEAAAAAG-BEAAAAABvwRAAAAAAcEEAAAAwQQCAwAAACMAIEQAAOsOACBFAADxDgAgFQAAACMAIAUAAPkMACASAAD4DAAgFAAA-wwAIBUAAPoMACAaAAD9DAAgGwAA_AwAIB8AAP4MACApAACADQAgPQAA8Q4AIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhwQQAAPcMlAUijQUBAJYIACGOBRAAuAkAIY8FAgCGCwAhkAVAAM0IACGRBUAAzQgAIZIFIACnCAAhEwUAAPkMACASAAD4DAAgFAAA-wwAIBUAAPoMACAaAAD9DAAgGwAA_AwAIB8AAP4MACApAACADQAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACHBBAAA9wyUBSKNBQEAlggAIY4FEAC4CQAhjwUCAIYLACGQBUAAzQgAIZEFQADNCAAhkgUgAKcIACENEwAAmAwAICcAAJoMACCDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABrgQBAAAAAbUEIAAAAAG2BAEAAAAByAQQAAAAAckEAgAAAAHKBEAAAAABywRAAAAAAQIAAABVACBEAADyDgAgBIMEAQAAAAG0BAIAAAABwgQBAAAAAcMEIAAAAAEHgwQBAAAAAYoEQAAAAAGLBEAAAAABtwQBAAAAAbkEAQAAAAG6BAEAAAABuwQQAAAAAQMAAABTACBEAADyDgAgRQAA-A4AIA8AAABTACATAACADAAgJwAAggwAID0AAPgOACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIa4EAQCYCAAhtQQgAKcIACG2BAEAlggAIcgEEAC4CQAhyQQCAIYLACHKBEAAzQgAIcsEQADNCAAhDRMAAIAMACAnAACCDAAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACGuBAEAmAgAIbUEIACnCAAhtgQBAJYIACHIBBAAuAkAIckEAgCGCwAhygRAAM0IACHLBEAAzQgAIQogAAD4CwAgIgAA-gsAIIMEAQAAAAGKBEAAAAABiwRAAAAAAbQEAgAAAAG8BAEAAAABxAQBAAAAAcYEAAAAxgQCxwQQAAAAAQIAAABZACBEAAD5DgAgB4MEAQAAAAGKBEAAAAABiwRAAAAAAbcEAQAAAAG4BAEAAAABugQBAAAAAbsEEAAAAAEDAAAAVwAgRAAA-Q4AIEUAAP4OACAMAAAAVwAgIAAA4AsAICIAAOILACA9AAD-DgAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhtAQCALcJACG8BAEAlggAIcQEAQCWCAAhxgQAAN8LxgQixwQQALgJACEKIAAA4AsAICIAAOILACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACG0BAIAtwkAIbwEAQCWCAAhxAQBAJYIACHGBAAA3wvGBCLHBBAAuAkAIRcCAADgCgAgBQAA4QoAIA8AAOIKACAQAADjCgAgLQAA5AoAIC4AAOUKACAvAADmCgAgMQAA6AoAIDIAAOkKACAzAADqCgAgNAAA6woAIDUAAOwKACCDBAEAAAABigRAAAAAAYsEQAAAAAGZBAEAAAABmgQBAAAAAZsEAQAAAAGcBAEAAAABngQAAACeBAKgBAAAAKAEAqEEAQAAAAGiBCAAAAABAgAAANcFACBEAAD_DgAgAwAAAFAAIEQAAP8OACBFAACDDwAgGQAAAFAAIAIAAKgIACAFAACpCAAgDwAAqggAIBAAAKsIACAtAACsCAAgLgAArQgAIC8AAK4IACAxAACwCAAgMgAAsQgAIDMAALIIACA0AACzCAAgNQAAtAgAID0AAIMPACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGZBAEAlggAIZoEAQCWCAAhmwQBAJYIACGcBAEAmAgAIZ4EAAClCJ4EIqAEAACmCKAEIqEEAQCYCAAhogQgAKcIACEXAgAAqAgAIAUAAKkIACAPAACqCAAgEAAAqwgAIC0AAKwIACAuAACtCAAgLwAArggAIDEAALAIACAyAACxCAAgMwAAsggAIDQAALMIACA1AAC0CAAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhmQQBAJYIACGaBAEAlggAIZsEAQCWCAAhnAQBAJgIACGeBAAApQieBCKgBAAApgigBCKhBAEAmAgAIaIEIACnCAAhCwYAAMcLACAgAACgCQAggwQBAAAAAYoEQAAAAAGLBEAAAAABpgQBAAAAAbwEAQAAAAG9BBAAAAABvgRAAAAAAb8EQAAAAAHBBAAAAMEEAgIAAABsACBEAACEDwAgAwAAAGoAIEQAAIQPACBFAACIDwAgDQAAAGoAIAYAAMYLACAgAACNCQAgPQAAiA8AIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIaYEAQCWCAAhvAQBAJYIACG9BBAAywgAIb4EQACZCAAhvwRAAM0IACHBBAAAiwnBBCILBgAAxgsAICAAAI0JACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGmBAEAlggAIbwEAQCWCAAhvQQQAMsIACG-BEAAmQgAIb8EQADNCAAhwQQAAIsJwQQiEwUAAOQNACASAADjDQAgFAAA5g0AIBUAAOUNACAaAADoDQAgHwAA6Q0AICgAAOoNACApAADrDQAggwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAcEEAAAAlAUCjQUBAAAAAY4FEAAAAAGPBQIAAAABkAVAAAAAAZEFQAAAAAGSBSAAAAABAgAAACUAIEQAAIkPACALgwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAa4EAQAAAAGwBAAAALAEArEEAQAAAAGyBAEAAAABswQCAAAAAbQEAgAAAAG1BCAAAAABEwUAAOQNACASAADjDQAgFAAA5g0AIBUAAOUNACAbAADnDQAgHwAA6Q0AICgAAOoNACApAADrDQAggwQBAAAAAYoEQAAAAAGLBEAAAAABrQQBAAAAAcEEAAAAlAUCjQUBAAAAAY4FEAAAAAGPBQIAAAABkAVAAAAAAZEFQAAAAAGSBSAAAAABAgAAACUAIEQAAIwPACADAAAAIwAgRAAAjA8AIEUAAJAPACAVAAAAIwAgBQAA-QwAIBIAAPgMACAUAAD7DAAgFQAA-gwAIBsAAPwMACAfAAD-DAAgKAAA_wwAICkAAIANACA9AACQDwAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACHBBAAA9wyUBSKNBQEAlggAIY4FEAC4CQAhjwUCAIYLACGQBUAAzQgAIZEFQADNCAAhkgUgAKcIACETBQAA-QwAIBIAAPgMACAUAAD7DAAgFQAA-gwAIBsAAPwMACAfAAD-DAAgKAAA_wwAICkAAIANACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIcEEAAD3DJQFIo0FAQCWCAAhjgUQALgJACGPBQIAhgsAIZAFQADNCAAhkQVAAM0IACGSBSAApwgAIQmDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABrgQBAAAAAbUEIAAAAAG2BAEAAAAB7QQBAAAAAe8EAAAA7wQCAwAAACMAIEQAAIkPACBFAACUDwAgFQAAACMAIAUAAPkMACASAAD4DAAgFAAA-wwAIBUAAPoMACAaAAD9DAAgHwAA_gwAICgAAP8MACApAACADQAgPQAAlA8AIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIa0EAQCWCAAhwQQAAPcMlAUijQUBAJYIACGOBRAAuAkAIY8FAgCGCwAhkAVAAM0IACGRBUAAzQgAIZIFIACnCAAhEwUAAPkMACASAAD4DAAgFAAA-wwAIBUAAPoMACAaAAD9DAAgHwAA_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-AwAIBQAAPsMACAVAAD6DAAgGgAA_QwAIBsAAPwMACAfAAD-DAAgKAAA_wwAICkAAIANACA9AAC9DwAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACHBBAAA9wyUBSKNBQEAlggAIY4FEAC4CQAhjwUCAIYLACGQBUAAzQgAIZEFQADNCAAhkgUgAKcIACETEgAA-AwAIBQAAPsMACAVAAD6DAAgGgAA_QwAIBsAAPwMACAfAAD-DAAgKAAA_wwAICkAAIANACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIcEEAAD3DJQFIo0FAQCWCAAhjgUQALgJACGPBQIAhgsAIZAFQADNCAAhkQVAAM0IACGSBSAApwgAIQyDBAEAAAABigRAAAAAAYsEQAAAAAG2BAEAAAABvgRAAAAAAcEEAAAAhwUChwVAAAAAAYgFQAAAAAGJBUAAAAABigUgAAAAAYsFIAAAAAGMBSAAAAABEQYAAPEMACATAADXCgAgNgAA2AoAIDcAANoKACCDBAEAAAABigRAAAAAAYsEQAAAAAGmBAEAAAABtgQBAAAAAb4EQAAAAAHBBAAAAIcFAocFQAAAAAGIBUAAAAABiQVAAAAAAYoFIAAAAAGLBSAAAAABjAUgAAAAAQIAAAAHACBEAAC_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_BEAAAAABwQQAAACZBQLHBBAAAAAB7QQBAAAAAZYFAQAAAAGXBQEAAAABmQVAAAAAAZoFAQAAAAENEwAAmAwAICYAAJkMACCDBAEAAAABigRAAAAAAYsEQAAAAAGtBAEAAAABrgQBAAAAAbUEIAAAAAG2BAEAAAAByAQQAAAAAckEAgAAAAHKBEAAAAABywRAAAAAAQIAAABVACBEAADpDwAgBiEAANgLACCDBAEAAAABtAQCAAAAAbgEAQAAAAHCBAEAAAABwwQgAAAAAQIAAABdACBEAADrDwAgCiAAAPgLACAlAAD5CwAggwQBAAAAAYoEQAAAAAGLBEAAAAABtAQCAAAAAbwEAQAAAAHEBAEAAAABxgQAAADGBALHBBAAAAABAgAAAFkAIEQAAO0PACADAAAAWwAgRAAA6w8AIEUAAPEPACAIAAAAWwAgIQAAzQsAID0AAPEPACCDBAEAlggAIbQEAgC3CQAhuAQBAJYIACHCBAEAlggAIcMEIACnCAAhBiEAAM0LACCDBAEAlggAIbQEAgC3CQAhuAQBAJYIACHCBAEAlggAIcMEIACnCAAhAwAAAFcAIEQAAO0PACBFAAD0DwAgDAAAAFcAICAAAOALACAlAADhCwAgPQAA9A8AIIMEAQCWCAAhigRAAJkIACGLBEAAmQgAIbQEAgC3CQAhvAQBAJYIACHEBAEAlggAIcYEAADfC8YEIscEEAC4CQAhCiAAAOALACAlAADhCwAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhtAQCALcJACG8BAEAlggAIcQEAQCWCAAhxgQAAN8LxgQixwQQALgJACEHgwQBAAAAAYoEQAAAAAGLBEAAAAABuAQBAAAAAbkEAQAAAAG6BAEAAAABuwQQAAAAAQMAAABTACBEAADpDwAgRQAA-A8AIA8AAABTACATAACADAAgJgAAgQwAID0AAPgPACCDBAEAlggAIYoEQACZCAAhiwRAAJkIACGtBAEAlggAIa4EAQCYCAAhtQQgAKcIACG2BAEAlggAIcgEEAC4CQAhyQQCAIYLACHKBEAAzQgAIcsEQADNCAAhDRMAAIAMACAmAACBDAAggwQBAJYIACGKBEAAmQgAIYsEQACZCAAhrQQBAJYIACGuBAEAmAgAIbUEIACnCAAhtgQBAJYIACHIBBAAuAkAIckEAgCGCwAhygRAAM0IACHLBEAAzQgAIQiDBAEAAAABigRAAAAAAYsEQAAAAAG8BAEAAAABvQQQAAAAAb4EQAAAAAG_BEAAAAABwQQAAADBBAIHgwQBAAAAAYoEQAAAAAGtBAEAAAAB5gQBAAAAAegEAAAA6AQC6QQBAAAAAeoEQAAAAAEOBwAA7AwAIAkAANQKACCDBAEAAAABigRAAAAAAYsEQAAAAAHBBAAAAIYFAtMEAQAAAAHUBBAAAAAB1QQBAAAAAd8EQAAAAAGBBUAAAAABggVAAAAAAYMFQAAAAAGEBUAAAAABAgAAAJ4BACBEAAD7DwAgAwAAAJwBACBEAAD7DwAgRQAA_w8AIBAAAACcAQAgBwAA6wwAIAkAALsKACA9AAD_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_AAEBAAMBAQADDAWQAQAPkQEAEJIBAC2TAQAulAEAL5UBADCWAQAxlwEAMpgBADOZAQA0mgEANZsBAAMPowEANqIBADekAQAAAgcAAg0AAwIHAAINAAMDDAAwSgAxSwAyAAAAAwwAMEoAMUsAMgETAA4BEwAOBQwAN0oAOksAO1wAOF0AOQAAAAAABQwAN0oAOksAO1wAOF0AOQMGAAMcABkd2gEDAwYAAxwAGR3gAQMFDABASgBDSwBEXABBXQBCAAAAAAAFDABASgBDSwBEXABBXQBCAAADDABJSgBKSwBLAAAAAwwASUoASksASwESAA8BEgAPBQwAUEoAU0sAVFwAUV0AUgAAAAAABQwAUEoAU0sAVFwAUV0AUgIGAAMTAA4CBgADEwAOAwwAWUoAWksAWwAAAAMMAFlKAFpLAFsBBwACAQcAAgUMAGBKAGNLAGRcAGFdAGIAAAAAAAUMAGBKAGNLAGRcAGFdAGIBEwAOARMADgMMAGlKAGpLAGsAAAADDABpSgBqSwBrAhMADirjAhECEwAOKukCEQMMAHBKAHFLAHIAAAADDABwSgBxSwByAgYAAywADQIGAAMsAA0DDAB3SgB4SwB5AAAAAwwAd0oAeEsAeQITAA4WkQMTAhMADhaXAxMDDAB-SgB_SwCAAQAAAAMMAH5KAH9LAIABAROpAw4BE68DDgMMAIUBSgCGAUsAhwEAAAADDACFAUoAhgFLAIcBAQEAAwEBAAMDDACMAUoAjQFLAI4BAAAAAwwAjAFKAI0BSwCOAQIBAAMKAAcCAQADCgAHAwwAkwFKAJQBSwCVAQAAAAMMAJMBSgCUAUsAlQECBgADBwACAgYAAwcAAgUMAJoBSgCdAUsAngFcAJsBXQCcAQAAAAAABQwAmgFKAJ0BSwCeAVwAmwFdAJwBAggABQ0AAwIIAAUNAAMDDACjAUoApAFLAKUBAAAAAwwAowFKAKQBSwClAQIIAAUKAAcCCAAFCgAHBQwAqgFKAK0BSwCuAVwAqwFdAKwBAAAAAAAFDACqAUoArQFLAK4BXACrAV0ArAEBEwAOARMADgUMALMBSgC2AUsAtwFcALQBXQC1AQAAAAAABQwAswFKALYBSwC3AVwAtAFdALUBASAAHAEgABwFDAC8AUoAvwFLAMABXAC9AV0AvgEAAAAAAAUMALwBSgC_AUsAwAFcAL0BXQC-AQEhAB0BIQAdBQwAxQFKAMgBSwDJAVwAxgFdAMcBAAAAAAAFDADFAUoAyAFLAMkBXADGAV0AxwECBgADIAAcAgYAAyAAHAUMAM4BSgDRAUsA0gFcAM8BXQDQAQAAAAAABQwAzgFKANEBSwDSAVwAzwFdANABAyEAHSMAICSHBR4DIQAdIwAgJI0FHgUMANcBSgDaAUsA2wFcANgBXQDZAQAAAAAABQwA1wFKANoBSwDbAVwA2AFdANkBARMADgETAA4FDADgAUoA4wFLAOQBXADhAV0A4gEAAAAAAAUMAOABSgDjAUsA5AFcAOEBXQDiAQEWABMBFgATBQwA6QFKAOwBSwDtAVwA6gFdAOsBAAAAAAAFDADpAUoA7AFLAO0BXADqAV0A6wECBgADFwAUAgYAAxcAFAUMAPIBSgD1AUsA9gFcAPMBXQD0AQAAAAAABQwA8gFKAPUBSwD2AVwA8wFdAPQBAAADDAD7AUoA_AFLAP0BAAAAAwwA-wFKAPwBSwD9AQEBAAMBAQADAwwAggJKAIMCSwCEAgAAAAMMAIICSgCDAksAhAIBAQADAQEAAwMMAIkCSgCKAksAiwIAAAADDACJAkoAigJLAIsCOAIBOaUBATqmAQE7pwEBPKgBAT6qAQE_rAEsQK0BLUGvAQFCsQEsQ7IBLkazAQFHtAEBSLUBLEy4AS9NuQEzTroBGU-7ARlQvAEZUb0BGVK-ARlTwAEZVMIBLFXDATRWxQEZV8cBLFjIATVZyQEZWsoBGVvLASxezgE2X88BPGDQARph0QEaYtIBGmPTARpk1AEaZdYBGmbYASxn2QE9aNwBGmneASxq3wE-a-EBGmziARpt4wEsbuYBP2_nAUVw6QEPceoBD3LtAQ9z7gEPdO8BD3XxAQ928wEsd_QBRnj2AQ95-AEsevkBR3v6AQ98-wEPffwBLH7_AUh_gAJMgAGBAg6BAYICDoIBgwIOgwGEAg6EAYUCDoUBhwIOhgGJAiyHAYoCTYgBjAIOiQGOAiyKAY8CTosBkAIOjAGRAg6NAZICLI4BlQJPjwGWAlWQAZcCApEBmAICkgGZAgKTAZoCApQBmwIClQGdAgKWAZ8CLJcBoAJWmAGiAgKZAaQCLJoBpQJXmwGmAgKcAacCAp0BqAIsngGrAlifAawCXKABrQIHoQGuAgeiAa8CB6MBsAIHpAGxAgelAbMCB6YBtQIspwG2Al2oAbgCB6kBugIsqgG7Al6rAbwCB6wBvQIHrQG-AiyuAcECX68BwgJlsAHDAhGxAcQCEbIBxQIRswHGAhG0AccCEbUByQIRtgHLAiy3AcwCZrgBzgIRuQHQAiy6AdECZ7sB0gIRvAHTAhG9AdQCLL4B1wJovwHYAmzAAdkCDcEB2gINwgHbAg3DAdwCDcQB3QINxQHfAg3GAeECLMcB4gJtyAHlAg3JAecCLMoB6AJuywHqAg3MAesCDc0B7AIszgHvAm_PAfACc9AB8QIM0QHyAgzSAfMCDNMB9AIM1AH1AgzVAfcCDNYB-QIs1wH6AnTYAfwCDNkB_gIs2gH_AnXbAYADDNwBgQMM3QGCAyzeAYUDdt8BhgN64AGHAxfhAYgDF-IBiQMX4wGKAxfkAYsDF-UBjQMX5gGPAyznAZADe-gBkwMX6QGVAyzqAZYDfOsBmAMX7AGZAxftAZoDLO4BnQN97wGeA4EB8AGfAyXxAaADJfIBoQMl8wGiAyX0AaMDJfUBpQMl9gGnAyz3AagDggH4AasDJfkBrQMs-gGuA4MB-wGwAyX8AbEDJf0BsgMs_gG1A4QB_wG2A4gBgAK3AyiBArgDKIICuQMogwK6AyiEArsDKIUCvQMohgK_AyyHAsADiQGIAsIDKIkCxAMsigLFA4oBiwLGAyiMAscDKI0CyAMsjgLLA4sBjwLMA48BkALNAwiRAs4DCJICzwMIkwLQAwiUAtEDCJUC0wMIlgLVAyyXAtYDkAGYAtgDCJkC2gMsmgLbA5EBmwLcAwicAt0DCJ0C3gMsngLhA5IBnwLiA5YBoALjAwWhAuQDBaIC5QMFowLmAwWkAucDBaUC6QMFpgLrAyynAuwDlwGoAu4DBakC8AMsqgLxA5gBqwLyAwWsAvMDBa0C9AMsrgL3A5kBrwL4A58BsAL5AwqxAvoDCrIC-wMKswL8Awq0Av0DCrUC_wMKtgKBBCy3AoIEoAG4AoQECrkChgQsugKHBKEBuwKIBAq8AokECr0CigQsvgKNBKIBvwKOBKYBwAKPBAbBApAEBsICkQQGwwKSBAbEApMEBsUClQQGxgKXBCzHApgEpwHIApoEBskCnAQsygKdBKgBywKeBAbMAp8EBs0CoAQszgKjBKkBzwKkBK8B0AKlBBzRAqYEHNICpwQc0wKoBBzUAqkEHNUCqwQc1gKtBCzXAq4EsAHYArAEHNkCsgQs2gKzBLEB2wK0BBzcArUEHN0CtgQs3gK5BLIB3wK6BLgB4AK7BB3hArwEHeICvQQd4wK-BB3kAr8EHeUCwQQd5gLDBCznAsQEuQHoAsYEHekCyAQs6gLJBLoB6wLKBB3sAssEHe0CzAQs7gLPBLsB7wLQBMEB8ALRBB7xAtIEHvIC0wQe8wLUBB70AtUEHvUC1wQe9gLZBCz3AtoEwgH4AtwEHvkC3gQs-gLfBMMB-wLgBB78AuEEHv0C4gQs_gLlBMQB_wLmBMoBgAPnBCCBA-gEIIID6QQggwPqBCCEA-sEIIUD7QQghgPvBCyHA_AEywGIA_IEIIkD9AQsigP1BMwBiwP2BCCMA_cEII0D-AQsjgP7BM0BjwP8BNMBkAP9BB-RA_4EH5ID_wQfkwOABR-UA4EFH5UDgwUflgOFBSyXA4YF1AGYA4kFH5kDiwUsmgOMBdUBmwOOBR-cA48FH50DkAUsngOTBdYBnwOUBdwBoAOVBROhA5YFE6IDlwUTowOYBROkA5kFE6UDmwUTpgOdBSynA54F3QGoA6AFE6kDogUsqgOjBd4BqwOkBROsA6UFE60DpgUsrgOpBd8BrwOqBeUBsAOrBRSxA6wFFLIDrQUUswOuBRS0A68FFLUDsQUUtgOzBSy3A7QF5gG4A7YFFLkDuAUsugO5BecBuwO6BRS8A7sFFL0DvAUsvgO_BegBvwPABe4BwAPBBRXBA8IFFcIDwwUVwwPEBRXEA8UFFcUDxwUVxgPJBSzHA8oF7wHIA8wFFckDzgUsygPPBfABywPQBRXMA9EFFc0D0gUszgPVBfEBzwPWBfcB0APYBQPRA9kFA9ID2wUD0wPcBQPUA90FA9UD3wUD1gPhBSzXA-IF-AHYA-QFA9kD5gUs2gPnBfkB2wPoBQPcA-kFA90D6gUs3gPtBfoB3wPuBf4B4APvBSnhA_AFKeID8QUp4wPyBSnkA_MFKeUD9QUp5gP3BSznA_gF_wHoA_oFKekD_AUs6gP9BYAC6wP-BSnsA_8FKe0DgAYs7gODBoEC7wOEBoUC8AOGBgTxA4cGBPIDiQYE8wOKBgT0A4sGBPUDjQYE9gOPBiz3A5AGhgL4A5IGBPkDlAYs-gOVBocC-wOWBgT8A5cGBP0DmAYs_gObBogC_wOcBowC"
};
async function decodeBase64AsWasm(wasmBase64) {
  const { Buffer: Buffer2 } = await import("buffer");
  const wasmArray = Buffer2.from(wasmBase64, "base64");
  return new WebAssembly.Module(wasmArray);
}
config2.compilerWasm = {
  getRuntime: async () => await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.mjs"),
  getQueryCompilerWasmModule: async () => {
    const { wasm } = await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.wasm-base64.mjs");
    return await decodeBase64AsWasm(wasm);
  },
  importName: "./query_compiler_fast_bg.js"
};
function getPrismaClientClass() {
  return runtime.getPrismaClient(config2);
}

// src/generated/prisma/internal/prismaNamespace.ts
var prismaNamespace_exports = {};
__export(prismaNamespace_exports, {
  AccessAuditLogScalarFieldEnum: () => AccessAuditLogScalarFieldEnum,
  AnyNull: () => AnyNull2,
  AssignmentScalarFieldEnum: () => AssignmentScalarFieldEnum,
  AssignmentSubmissionScalarFieldEnum: () => AssignmentSubmissionScalarFieldEnum,
  AttendanceScalarFieldEnum: () => AttendanceScalarFieldEnum,
  BatchScalarFieldEnum: () => BatchScalarFieldEnum,
  BatchScheduleScalarFieldEnum: () => BatchScheduleScalarFieldEnum,
  ChapterScalarFieldEnum: () => ChapterScalarFieldEnum,
  ClassSessionScalarFieldEnum: () => ClassSessionScalarFieldEnum,
  CourseScalarFieldEnum: () => CourseScalarFieldEnum,
  DbNull: () => DbNull2,
  Decimal: () => Decimal2,
  EnrollmentScalarFieldEnum: () => EnrollmentScalarFieldEnum,
  JsonNull: () => JsonNull2,
  LessonProgressScalarFieldEnum: () => LessonProgressScalarFieldEnum,
  LessonScalarFieldEnum: () => LessonScalarFieldEnum,
  MaterialScalarFieldEnum: () => MaterialScalarFieldEnum,
  ModelName: () => ModelName,
  MonthlyInvoiceScalarFieldEnum: () => MonthlyInvoiceScalarFieldEnum,
  NoticeScalarFieldEnum: () => NoticeScalarFieldEnum,
  NotificationScalarFieldEnum: () => NotificationScalarFieldEnum,
  NullTypes: () => NullTypes2,
  NullsOrder: () => NullsOrder,
  PaymentAllocationScalarFieldEnum: () => PaymentAllocationScalarFieldEnum,
  PaymentReminderScalarFieldEnum: () => PaymentReminderScalarFieldEnum,
  PaymentScalarFieldEnum: () => PaymentScalarFieldEnum,
  PaymentVerificationScalarFieldEnum: () => PaymentVerificationScalarFieldEnum,
  PrismaClientInitializationError: () => PrismaClientInitializationError2,
  PrismaClientKnownRequestError: () => PrismaClientKnownRequestError2,
  PrismaClientRustPanicError: () => PrismaClientRustPanicError2,
  PrismaClientUnknownRequestError: () => PrismaClientUnknownRequestError2,
  PrismaClientValidationError: () => PrismaClientValidationError2,
  QueryMode: () => QueryMode,
  QuizAnswerScalarFieldEnum: () => QuizAnswerScalarFieldEnum,
  QuizAttemptScalarFieldEnum: () => QuizAttemptScalarFieldEnum,
  QuizOptionScalarFieldEnum: () => QuizOptionScalarFieldEnum,
  QuizQuestionScalarFieldEnum: () => QuizQuestionScalarFieldEnum,
  QuizScalarFieldEnum: () => QuizScalarFieldEnum,
  RefreshSessionScalarFieldEnum: () => RefreshSessionScalarFieldEnum,
  SortOrder: () => SortOrder,
  Sql: () => Sql2,
  StudentProfileScalarFieldEnum: () => StudentProfileScalarFieldEnum,
  TransactionIsolationLevel: () => TransactionIsolationLevel,
  UserScalarFieldEnum: () => UserScalarFieldEnum,
  defineExtension: () => defineExtension,
  empty: () => empty2,
  getExtensionContext: () => getExtensionContext,
  join: () => join2,
  prismaVersion: () => prismaVersion,
  raw: () => raw2,
  sql: () => sql
});
import * as runtime2 from "@prisma/client/runtime/client";
var PrismaClientKnownRequestError2 = runtime2.PrismaClientKnownRequestError;
var PrismaClientUnknownRequestError2 = runtime2.PrismaClientUnknownRequestError;
var PrismaClientRustPanicError2 = runtime2.PrismaClientRustPanicError;
var PrismaClientInitializationError2 = runtime2.PrismaClientInitializationError;
var PrismaClientValidationError2 = runtime2.PrismaClientValidationError;
var sql = runtime2.sqltag;
var empty2 = runtime2.empty;
var join2 = runtime2.join;
var raw2 = runtime2.raw;
var Sql2 = runtime2.Sql;
var Decimal2 = runtime2.Decimal;
var getExtensionContext = runtime2.Extensions.getExtensionContext;
var prismaVersion = {
  client: "7.10.1",
  engine: "d1b3f377ca835d73fd50954a5e22128b9ebdd6b8"
};
var NullTypes2 = {
  DbNull: runtime2.NullTypes.DbNull,
  JsonNull: runtime2.NullTypes.JsonNull,
  AnyNull: runtime2.NullTypes.AnyNull
};
var DbNull2 = runtime2.DbNull;
var JsonNull2 = runtime2.JsonNull;
var AnyNull2 = runtime2.AnyNull;
var ModelName = {
  AccessAuditLog: "AccessAuditLog",
  Assignment: "Assignment",
  AssignmentSubmission: "AssignmentSubmission",
  Course: "Course",
  Batch: "Batch",
  Enrollment: "Enrollment",
  MonthlyInvoice: "MonthlyInvoice",
  BatchSchedule: "BatchSchedule",
  ClassSession: "ClassSession",
  Attendance: "Attendance",
  Material: "Material",
  Notice: "Notice",
  Notification: "Notification",
  PaymentReminder: "PaymentReminder",
  Payment: "Payment",
  PaymentVerification: "PaymentVerification",
  PaymentAllocation: "PaymentAllocation",
  Quiz: "Quiz",
  QuizQuestion: "QuizQuestion",
  QuizOption: "QuizOption",
  QuizAttempt: "QuizAttempt",
  QuizAnswer: "QuizAnswer",
  Chapter: "Chapter",
  Lesson: "Lesson",
  LessonProgress: "LessonProgress",
  User: "User",
  RefreshSession: "RefreshSession",
  StudentProfile: "StudentProfile"
};
var TransactionIsolationLevel = runtime2.makeStrictEnum({
  ReadUncommitted: "ReadUncommitted",
  ReadCommitted: "ReadCommitted",
  RepeatableRead: "RepeatableRead",
  Serializable: "Serializable"
});
var AccessAuditLogScalarFieldEnum = {
  id: "id",
  enrollmentId: "enrollmentId",
  adminId: "adminId",
  accessType: "accessType",
  action: "action",
  reason: "reason",
  createdAt: "createdAt"
};
var AssignmentScalarFieldEnum = {
  id: "id",
  batchId: "batchId",
  title: "title",
  instructions: "instructions",
  totalMarks: "totalMarks",
  dueAt: "dueAt",
  attachmentUrl: "attachmentUrl",
  isPublished: "isPublished",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var AssignmentSubmissionScalarFieldEnum = {
  id: "id",
  assignmentId: "assignmentId",
  studentId: "studentId",
  answerText: "answerText",
  fileUrl: "fileUrl",
  marks: "marks",
  feedback: "feedback",
  status: "status",
  submittedAt: "submittedAt",
  reviewedAt: "reviewedAt",
  reviewedBy: "reviewedBy",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var CourseScalarFieldEnum = {
  id: "id",
  title: "title",
  slug: "slug",
  classLevel: "classLevel",
  description: "description",
  thumbnailUrl: "thumbnailUrl",
  isPublished: "isPublished",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var BatchScalarFieldEnum = {
  id: "id",
  courseId: "courseId",
  title: "title",
  monthlyFee: "monthlyFee",
  capacity: "capacity",
  startDate: "startDate",
  endDate: "endDate",
  enrollmentOpen: "enrollmentOpen",
  status: "status",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var EnrollmentScalarFieldEnum = {
  id: "id",
  studentId: "studentId",
  batchId: "batchId",
  status: "status",
  enrolledAt: "enrolledAt",
  startedAt: "startedAt",
  endedAt: "endedAt",
  recordedAccessUntil: "recordedAccessUntil",
  liveAccessEnabled: "liveAccessEnabled",
  materialAccessEnabled: "materialAccessEnabled",
  assignmentAccessEnabled: "assignmentAccessEnabled",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var MonthlyInvoiceScalarFieldEnum = {
  id: "id",
  enrollmentId: "enrollmentId",
  billingMonth: "billingMonth",
  periodStart: "periodStart",
  periodEnd: "periodEnd",
  amount: "amount",
  currency: "currency",
  dueDate: "dueDate",
  status: "status",
  paidAt: "paidAt",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var BatchScheduleScalarFieldEnum = {
  id: "id",
  batchId: "batchId",
  dayOfWeek: "dayOfWeek",
  startTime: "startTime",
  endTime: "endTime",
  timezone: "timezone",
  effectiveFrom: "effectiveFrom",
  effectiveUntil: "effectiveUntil",
  isActive: "isActive",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var ClassSessionScalarFieldEnum = {
  id: "id",
  batchId: "batchId",
  scheduleId: "scheduleId",
  title: "title",
  topic: "topic",
  startsAt: "startsAt",
  endsAt: "endsAt",
  meetUrl: "meetUrl",
  status: "status",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var AttendanceScalarFieldEnum = {
  id: "id",
  sessionId: "sessionId",
  studentId: "studentId",
  status: "status",
  markedAt: "markedAt",
  markedBy: "markedBy"
};
var MaterialScalarFieldEnum = {
  id: "id",
  batchId: "batchId",
  chapterId: "chapterId",
  title: "title",
  description: "description",
  fileUrl: "fileUrl",
  fileType: "fileType",
  isPublished: "isPublished",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var NoticeScalarFieldEnum = {
  id: "id",
  batchId: "batchId",
  title: "title",
  content: "content",
  publishedAt: "publishedAt",
  isPublished: "isPublished",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var NotificationScalarFieldEnum = {
  id: "id",
  userId: "userId",
  title: "title",
  message: "message",
  type: "type",
  relatedEntityId: "relatedEntityId",
  readAt: "readAt",
  createdAt: "createdAt"
};
var PaymentReminderScalarFieldEnum = {
  id: "id",
  invoiceId: "invoiceId",
  userId: "userId",
  scheduledAt: "scheduledAt",
  sentAt: "sentAt",
  channel: "channel",
  status: "status",
  createdAt: "createdAt"
};
var PaymentScalarFieldEnum = {
  id: "id",
  studentId: "studentId",
  enrollmentId: "enrollmentId",
  amount: "amount",
  currency: "currency",
  provider: "provider",
  transactionId: "transactionId",
  senderNumber: "senderNumber",
  gatewayTransactionId: "gatewayTransactionId",
  idempotencyKey: "idempotencyKey",
  status: "status",
  paymentMethod: "paymentMethod",
  paidAt: "paidAt",
  validatedAt: "validatedAt",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var PaymentVerificationScalarFieldEnum = {
  id: "id",
  paymentId: "paymentId",
  adminId: "adminId",
  decision: "decision",
  reason: "reason",
  createdAt: "createdAt"
};
var PaymentAllocationScalarFieldEnum = {
  id: "id",
  paymentId: "paymentId",
  invoiceId: "invoiceId",
  allocatedAmount: "allocatedAmount",
  createdAt: "createdAt"
};
var QuizScalarFieldEnum = {
  id: "id",
  batchId: "batchId",
  title: "title",
  description: "description",
  totalMarks: "totalMarks",
  durationMinutes: "durationMinutes",
  startAt: "startAt",
  endAt: "endAt",
  isPublished: "isPublished",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var QuizQuestionScalarFieldEnum = {
  id: "id",
  quizId: "quizId",
  questionText: "questionText",
  questionType: "questionType",
  marks: "marks",
  sortOrder: "sortOrder",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var QuizOptionScalarFieldEnum = {
  id: "id",
  questionId: "questionId",
  optionText: "optionText",
  isCorrect: "isCorrect",
  sortOrder: "sortOrder"
};
var QuizAttemptScalarFieldEnum = {
  id: "id",
  quizId: "quizId",
  studentId: "studentId",
  score: "score",
  startedAt: "startedAt",
  submittedAt: "submittedAt",
  status: "status",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var QuizAnswerScalarFieldEnum = {
  id: "id",
  attemptId: "attemptId",
  questionId: "questionId",
  selectedOptionId: "selectedOptionId",
  answerText: "answerText",
  awardedMarks: "awardedMarks",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var ChapterScalarFieldEnum = {
  id: "id",
  batchId: "batchId",
  title: "title",
  description: "description",
  sortOrder: "sortOrder",
  isPublished: "isPublished",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var LessonScalarFieldEnum = {
  id: "id",
  chapterId: "chapterId",
  title: "title",
  description: "description",
  videoProvider: "videoProvider",
  videoId: "videoId",
  videoUrl: "videoUrl",
  durationSeconds: "durationSeconds",
  sortOrder: "sortOrder",
  isPublished: "isPublished",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var LessonProgressScalarFieldEnum = {
  id: "id",
  studentId: "studentId",
  lessonId: "lessonId",
  watchedSeconds: "watchedSeconds",
  completionPercentage: "completionPercentage",
  isCompleted: "isCompleted",
  lastWatchedAt: "lastWatchedAt",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var UserScalarFieldEnum = {
  id: "id",
  fullName: "fullName",
  email: "email",
  passwordHash: "passwordHash",
  phone: "phone",
  role: "role",
  authProvider: "authProvider",
  googleId: "googleId",
  isActive: "isActive",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var RefreshSessionScalarFieldEnum = {
  id: "id",
  tokenHash: "tokenHash",
  userId: "userId",
  expiresAt: "expiresAt",
  createdAt: "createdAt"
};
var StudentProfileScalarFieldEnum = {
  id: "id",
  userId: "userId",
  classLevel: "classLevel",
  schoolName: "schoolName",
  guardianName: "guardianName",
  guardianPhone: "guardianPhone",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var SortOrder = {
  asc: "asc",
  desc: "desc"
};
var QueryMode = {
  default: "default",
  insensitive: "insensitive"
};
var NullsOrder = {
  first: "first",
  last: "last"
};
var defineExtension = runtime2.Extensions.defineExtension;

// src/generated/prisma/enums.ts
var UserRole = {
  ADMIN: "ADMIN",
  STUDENT: "STUDENT"
};
var AuthProvider = {
  CREDENTIAL: "CREDENTIAL",
  GOOGLE: "GOOGLE"
};
var EnrollmentStatus = {
  PENDING: "PENDING",
  ACTIVE: "ACTIVE",
  COMPLETED: "COMPLETED",
  CANCELLED: "CANCELLED",
  SUSPENDED: "SUSPENDED"
};

// src/generated/prisma/client.ts
globalThis["__dirname"] = path2.dirname(fileURLToPath(import.meta.url));
var PrismaClient = getPrismaClientClass();

// src/app/utils/httpError.ts
var HttpError = class extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
    this.name = "HttpError";
  }
  statusCode;
};

// src/app/middleware/globalErrorHandler.ts
var globalErrorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  let statusCode = httpStatus.INTERNAL_SERVER_ERROR;
  let message = "Internal Server Error";
  if (error instanceof HttpError) {
    statusCode = error.statusCode;
    message = error.message;
  } else if (error instanceof prismaNamespace_exports.PrismaClientValidationError) {
    statusCode = httpStatus.BAD_REQUEST;
    message = "Invalid database operation.";
  } else if (error instanceof prismaNamespace_exports.PrismaClientKnownRequestError) {
    if (error.code === "P2002") {
      statusCode = httpStatus.CONFLICT;
      message = "A record with the provided unique value already exists.";
    } else if (error.code === "P2034") {
      statusCode = httpStatus.CONFLICT;
      message = "This payment request conflicted with another update. Please retry.";
    } else if (error.code === "P2003") {
      statusCode = httpStatus.BAD_REQUEST;
      message = "A related record does not exist.";
    } else if (error.code === "P2025") {
      statusCode = httpStatus.NOT_FOUND;
      message = "The requested record was not found.";
    }
  } else if (error instanceof prismaNamespace_exports.PrismaClientInitializationError || error instanceof prismaNamespace_exports.PrismaClientUnknownRequestError) {
    statusCode = httpStatus.SERVICE_UNAVAILABLE;
    message = "The database is temporarily unavailable.";
  } else if (error instanceof Error) {
    console.error(error);
  } else {
    console.error("An unknown error occurred:", error);
  }
  res.status(statusCode).json({
    success: false,
    statusCode,
    message
  });
};

// src/app/middleware/notFoundPage.ts
var notFound = (req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: "Route not found",
    path: req.originalUrl
  });
};

// src/app/modules/auth/auth.route.ts
import { Router } from "express";

// src/app/middleware/auth.ts
import httpStatus2 from "http-status";

// src/app/lib/prisma.ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
var connectionString = `${process.env.DATABASE_URL}`;
var adapter = new PrismaPg({ connectionString });
var prisma = new PrismaClient({ adapter });

// src/app/utils/jwt.ts
import jwt from "jsonwebtoken";
var createToken = (payload, secret, expiresIn) => {
  return jwt.sign(payload, secret, { expiresIn });
};
var verifyToken = (accessToken, secret) => {
  try {
    const verifiedToken = jwt.verify(accessToken, secret);
    if (typeof verifiedToken === "string") {
      return {
        success: false,
        error: "Invalid token"
      };
    }
    return {
      success: true,
      data: verifiedToken
    };
  } catch {
    return {
      success: false,
      error: "Invalid token"
    };
  }
};
var jwtUtils = {
  createToken,
  verifyToken
};

// src/app/utils/catchAsync.ts
var catchAsync = (handler) => {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
};

// src/app/middleware/auth.ts
var auth = (...requiredRoles) => {
  return catchAsync(async (req, res, next) => {
    const authorization = req.headers.authorization;
    const token = req.cookies?.accessToken ?? (authorization?.startsWith("Bearer ") ? authorization.slice("Bearer ".length) : authorization);
    if (!token) {
      throw new HttpError(
        httpStatus2.UNAUTHORIZED,
        "Access denied. No token provided."
      );
    }
    if (!config_default.jwtSecret) {
      throw new Error("JWT_SECRET is not configured.");
    }
    const verifiedToken = jwtUtils.verifyToken(token, config_default.jwtSecret);
    if (!verifiedToken.success) {
      throw new HttpError(httpStatus2.UNAUTHORIZED, verifiedToken.error);
    }
    const payload = verifiedToken.data;
    if (typeof payload !== "object" || payload === null || typeof payload.id !== "string" || !payload.id || payload.tokenType !== "access") {
      throw new HttpError(httpStatus2.UNAUTHORIZED, "Invalid token.");
    }
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        isActive: true
      }
    });
    if (!user) {
      throw new HttpError(httpStatus2.UNAUTHORIZED, "User not found.");
    }
    if (!user.isActive) {
      throw new HttpError(httpStatus2.FORBIDDEN, "User is inactive.");
    }
    if (requiredRoles.length && !requiredRoles.includes(user.role)) {
      throw new HttpError(
        httpStatus2.FORBIDDEN,
        "Forbidden. You don't have permission to access this resource."
      );
    }
    req.user = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      role: user.role
    };
    next();
  });
};

// src/app/middleware/validateRequest.ts
import httpStatus3 from "http-status";
var validateRequest = (schema, source = "body") => {
  return (req, _res, next) => {
    const requestData = source === "body" ? req.body : source === "cookies" ? req.cookies : source === "params" ? req.params : req.query;
    const result = schema.safeParse(requestData);
    if (!result.success) {
      const message = result.error.issues.map((issue) => `${issue.path.join(".") || "request"}: ${issue.message}`).join("; ");
      next(new HttpError(httpStatus3.BAD_REQUEST, message));
      return;
    }
    if (source === "body") {
      req.body = result.data;
    } else if (source === "cookies") {
      req.cookies = result.data;
    } else if (source === "params") {
      Object.assign(req.params, result.data);
    }
    next();
  };
};

// src/app/modules/auth/auth.controller.ts
import httpStatus5 from "http-status";

// src/app/utils/sendResponse.ts
var sendResponse = (res, data) => {
  res.status(data.statusCode).json({
    success: data.success,
    statusCode: data.statusCode,
    message: data.message,
    data: data.data,
    meta: data.meta || void 0
  });
};

// src/app/modules/auth/auth.service.ts
import bcrypt from "bcryptjs";
import { createHash, randomBytes, randomInt } from "crypto";
import ejs from "ejs";
import httpStatus4 from "http-status";

// src/app/lib/googleAuth.ts
import { OAuth2Client } from "google-auth-library";
var googleClient = new OAuth2Client({
  client_id: config_default.google_client_id
});

// src/app/lib/nodemailer.ts
import nodemailer from "nodemailer";
var transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: config_default.smtp_user,
    pass: config_default.smtp_password
  }
});

// src/app/lib/redis.ts
import { createClient } from "redis";
var redisClient = createClient({
  username: config_default.redis_user,
  password: config_default.redis_password,
  socket: {
    host: config_default.redis_host,
    port: Number(config_default.redis_port)
  }
});

// src/app/modules/auth/auth.service.ts
import path3 from "path";
var PASSWORD_SALT_ROUNDS = 12;
var ACCESS_TOKEN_TTL = "1d";
var REFRESH_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1e3;
var REGISTRATION_OTP_TTL_SECONDS = 5 * 60;
var PASSWORD_RESET_OTP_TTL_SECONDS = 5 * 60;
var publicUserSelect = {
  id: true,
  fullName: true,
  email: true,
  phone: true,
  role: true,
  createdAt: true
};
function getJwtSecret() {
  if (!config_default.jwtSecret) {
    throw new Error("JWT_SECRET is not configured.");
  }
  return config_default.jwtSecret;
}
function createAuthResult(user, jwtSecret, refreshToken) {
  return {
    user,
    accessToken: jwtUtils.createToken(
      { id: user.id, tokenType: "access" },
      jwtSecret,
      ACCESS_TOKEN_TTL
    ),
    refreshToken
  };
}
function createRefreshToken() {
  return randomBytes(32).toString("hex");
}
function hashRefreshToken(refreshToken) {
  return createHash("sha256").update(refreshToken).digest("hex");
}
function getRefreshTokenExpiry() {
  return new Date(Date.now() + REFRESH_TOKEN_TTL_MS);
}
function getRegistrationKeys(email) {
  return {
    otpKey: `user-registration-otp:${email}`,
    dataKey: `user-registration-data:${email}`
  };
}
function getPasswordResetKey(email) {
  return `password-reset-otp:${email}`;
}
async function sendWelcomeEmail(user) {
  const templatePath = path3.join(
    process.cwd(),
    "src/app/templates/welcome-user.ejs"
  );
  const html = await ejs.renderFile(templatePath, {
    fullName: user.fullName
  });
  await transporter.sendMail({
    from: config_default.email_sender,
    to: user.email,
    subject: "Welcome to Math Solution",
    html
  });
}
async function register(input) {
  const email = input.email.trim().toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new HttpError(
      httpStatus4.CONFLICT,
      "User with this email already exists."
    );
  }
  const passwordHash = await bcrypt.hash(input.password, PASSWORD_SALT_ROUNDS);
  const otp = randomInt(1e5, 1e6).toString();
  const { otpKey, dataKey } = getRegistrationKeys(email);
  const pendingRegistration = {
    fullName: input.fullName,
    email,
    passwordHash,
    phone: input.phone
  };
  await redisClient.set(otpKey, otp, {
    expiration: { type: "EX", value: REGISTRATION_OTP_TTL_SECONDS }
  });
  await redisClient.set(dataKey, JSON.stringify(pendingRegistration), {
    expiration: { type: "EX", value: REGISTRATION_OTP_TTL_SECONDS }
  });
  const templatePath = path3.join(
    process.cwd(),
    "src/app/templates/registration-user-otp.ejs"
  );
  const html = await ejs.renderFile(templatePath, {
    fullName: input.fullName,
    email,
    otp,
    expirationMinutes: REGISTRATION_OTP_TTL_SECONDS / 60
  });
  await transporter.sendMail({
    from: config_default.email_sender,
    to: email,
    subject: "Email Verification",
    html
  });
}
async function verifyRegistration(input) {
  const email = input.email.trim().toLowerCase();
  const { otpKey, dataKey } = getRegistrationKeys(email);
  const [storedOtp, storedData] = await Promise.all([
    redisClient.get(otpKey),
    redisClient.get(dataKey)
  ]);
  if (!storedOtp || !storedData || storedOtp !== input.otp) {
    throw new HttpError(
      httpStatus4.UNAUTHORIZED,
      "The verification code is invalid or has expired."
    );
  }
  const pendingRegistration = JSON.parse(storedData);
  if (typeof pendingRegistration.fullName !== "string" || pendingRegistration.email !== email || typeof pendingRegistration.passwordHash !== "string") {
    throw new HttpError(
      httpStatus4.INTERNAL_SERVER_ERROR,
      "Pending registration data is invalid."
    );
  }
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    await redisClient.del([otpKey, dataKey]);
    throw new HttpError(
      httpStatus4.CONFLICT,
      "User with this email already exists."
    );
  }
  const user = await prisma.user.create({
    data: {
      fullName: pendingRegistration.fullName,
      email,
      passwordHash: pendingRegistration.passwordHash,
      phone: pendingRegistration.phone,
      role: UserRole.STUDENT
    },
    select: publicUserSelect
  });
  await redisClient.del([otpKey, dataKey]);
  await sendWelcomeEmail(user);
}
async function login(input) {
  const jwtSecret = getJwtSecret();
  const user = await prisma.user.findUnique({
    where: { email: input.email },
    select: {
      ...publicUserSelect,
      passwordHash: true,
      isActive: true
    }
  });
  if (!user || !await bcrypt.compare(input.password, user.passwordHash)) {
    throw new HttpError(httpStatus4.UNAUTHORIZED, "Invalid email or password.");
  }
  if (!user.isActive) {
    throw new HttpError(httpStatus4.FORBIDDEN, "User is inactive.");
  }
  const refreshToken = createRefreshToken();
  await prisma.refreshSession.create({
    data: {
      tokenHash: hashRefreshToken(refreshToken),
      userId: user.id,
      expiresAt: getRefreshTokenExpiry()
    }
  });
  const safeUser = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt
  };
  return createAuthResult(safeUser, jwtSecret, refreshToken);
}
async function googleLogin(input) {
  const jwtSecret = getJwtSecret();
  if (!config_default.google_client_id) {
    throw new Error("GOOGLE_CLIENT_ID is not configured.");
  }
  let googlePayload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: input.idToken,
      audience: config_default.google_client_id
    });
    googlePayload = ticket.getPayload();
  } catch {
    throw new HttpError(
      httpStatus4.UNAUTHORIZED,
      "Invalid or expired Google ID token."
    );
  }
  if (!googlePayload?.email || googlePayload.email_verified !== true) {
    throw new HttpError(
      httpStatus4.UNAUTHORIZED,
      "A Google account with a verified email is required."
    );
  }
  const email = googlePayload.email.trim().toLowerCase();
  const fullName = googlePayload.name?.trim() || email.slice(0, email.indexOf("@"));
  const existingUser = await prisma.user.findUnique({
    where: { email },
    select: { id: true }
  });
  const isNewUser = existingUser === null;
  const passwordHash = await bcrypt.hash(
    randomBytes(32).toString("hex"),
    PASSWORD_SALT_ROUNDS
  );
  const user = await prisma.user.upsert({
    where: { email },
    create: {
      fullName,
      email,
      passwordHash,
      role: UserRole.STUDENT,
      authProvider: AuthProvider.GOOGLE,
      googleId: googlePayload.sub
    },
    update: {},
    select: {
      ...publicUserSelect,
      isActive: true,
      authProvider: true,
      googleId: true
    }
  });
  if (user.role !== UserRole.STUDENT) {
    throw new HttpError(
      httpStatus4.FORBIDDEN,
      "Google login is only available for student accounts."
    );
  }
  if (!user.isActive) {
    throw new HttpError(httpStatus4.FORBIDDEN, "User is inactive.");
  }
  if (user.authProvider === AuthProvider.GOOGLE && user.googleId !== googlePayload.sub || user.googleId && user.googleId !== googlePayload.sub) {
    throw new HttpError(
      httpStatus4.CONFLICT,
      "This email is already linked to a different Google account."
    );
  }
  if (!user.googleId) {
    await prisma.user.update({
      where: { id: user.id },
      data: { googleId: googlePayload.sub }
    });
  }
  const safeUser = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt
  };
  const refreshToken = createRefreshToken();
  await prisma.refreshSession.create({
    data: {
      tokenHash: hashRefreshToken(refreshToken),
      userId: user.id,
      expiresAt: getRefreshTokenExpiry()
    }
  });
  if (isNewUser) {
    await sendWelcomeEmail(user);
  }
  return createAuthResult(safeUser, jwtSecret, refreshToken);
}
async function forgotPassword(input) {
  const email = input.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      email: true,
      fullName: true,
      isActive: true,
      authProvider: true
    }
  });
  if (!user || !user.isActive || user.authProvider === AuthProvider.GOOGLE) {
    return;
  }
  const otp = randomInt(1e5, 1e6).toString();
  const key = getPasswordResetKey(user.email);
  await redisClient.set(key, otp, {
    expiration: { type: "EX", value: PASSWORD_RESET_OTP_TTL_SECONDS }
  });
  const templatePath = path3.join(
    process.cwd(),
    "src/app/templates/forgot-password-otp.ejs"
  );
  const html = await ejs.renderFile(templatePath, {
    fullName: user.fullName,
    otp,
    expirationMinutes: PASSWORD_RESET_OTP_TTL_SECONDS / 60
  });
  await transporter.sendMail({
    from: config_default.email_sender,
    to: user.email,
    subject: "Password Reset",
    html
  });
}
async function resetPassword(input) {
  const email = input.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      fullName: true,
      isActive: true,
      authProvider: true
    }
  });
  if (!user || !user.isActive) {
    throw new HttpError(
      httpStatus4.BAD_REQUEST,
      "The password reset code is invalid or has expired."
    );
  }
  if (user.authProvider === AuthProvider.GOOGLE) {
    throw new HttpError(
      httpStatus4.BAD_REQUEST,
      "Google accounts cannot reset their password."
    );
  }
  const key = getPasswordResetKey(user.email);
  const storedOtp = await redisClient.get(key);
  if (!storedOtp || storedOtp !== input.otp) {
    throw new HttpError(
      httpStatus4.BAD_REQUEST,
      "The password reset code is invalid or has expired."
    );
  }
  const passwordHash = await bcrypt.hash(
    input.newPassword,
    PASSWORD_SALT_ROUNDS
  );
  await prisma.$transaction([
    prisma.user.update({
      where: { id: user.id },
      data: { passwordHash }
    }),
    prisma.refreshSession.deleteMany({ where: { userId: user.id } })
  ]);
  await redisClient.del(key);
  const templatePath = path3.join(
    process.cwd(),
    "src/app/templates/reset-password-success.ejs"
  );
  const html = await ejs.renderFile(templatePath, {
    fullName: user.fullName
  });
  await transporter.sendMail({
    from: config_default.email_sender,
    to: user.email,
    subject: "Password Changed",
    html
  });
}
async function setPassword(userId, input) {
  const passwordHash = await bcrypt.hash(
    input.newPassword,
    PASSWORD_SALT_ROUNDS
  );
  const updated = await prisma.user.updateMany({
    where: { id: userId, authProvider: AuthProvider.GOOGLE },
    data: {
      passwordHash,
      authProvider: AuthProvider.CREDENTIAL
    }
  });
  if (updated.count === 0) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true }
    });
    if (!user) {
      throw new HttpError(httpStatus4.NOT_FOUND, "User not found.");
    }
    throw new HttpError(
      httpStatus4.CONFLICT,
      "A password is already set for this account."
    );
  }
}
async function refreshTokens(refreshToken) {
  const jwtSecret = getJwtSecret();
  const tokenHash = hashRefreshToken(refreshToken);
  const now = /* @__PURE__ */ new Date();
  const session = await prisma.refreshSession.findUnique({
    where: { tokenHash },
    include: {
      user: {
        select: {
          ...publicUserSelect,
          isActive: true
        }
      }
    }
  });
  if (!session) {
    throw new HttpError(httpStatus4.UNAUTHORIZED, "Invalid refresh token.");
  }
  if (session.expiresAt <= now) {
    await prisma.refreshSession.deleteMany({ where: { id: session.id } });
    throw new HttpError(httpStatus4.UNAUTHORIZED, "Refresh token has expired.");
  }
  if (!session.user.isActive) {
    await prisma.refreshSession.deleteMany({ where: { id: session.id } });
    throw new HttpError(httpStatus4.FORBIDDEN, "User is inactive.");
  }
  const nextRefreshToken = createRefreshToken();
  await prisma.$transaction(async (tx) => {
    const deleted = await tx.refreshSession.deleteMany({
      where: {
        id: session.id,
        tokenHash,
        expiresAt: { gt: now }
      }
    });
    if (deleted.count !== 1) {
      throw new HttpError(
        httpStatus4.UNAUTHORIZED,
        "Refresh token was already used."
      );
    }
    await tx.refreshSession.create({
      data: {
        tokenHash: hashRefreshToken(nextRefreshToken),
        userId: session.userId,
        expiresAt: getRefreshTokenExpiry()
      }
    });
  });
  const user = {
    id: session.user.id,
    fullName: session.user.fullName,
    email: session.user.email,
    phone: session.user.phone,
    role: session.user.role,
    createdAt: session.user.createdAt
  };
  return createAuthResult(user, jwtSecret, nextRefreshToken);
}
async function revokeRefreshToken(refreshToken) {
  await prisma.refreshSession.deleteMany({
    where: { tokenHash: hashRefreshToken(refreshToken) }
  });
}

// src/app/modules/auth/auth.controller.ts
var cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/"
};
var ACCESS_TOKEN_MAX_AGE = 15 * 60 * 1e3;
var REFRESH_TOKEN_MAX_AGE = 7 * 24 * 60 * 60 * 1e3;
function sendAuthenticatedResponse(res, statusCode, message, result) {
  res.cookie("accessToken", result.accessToken, {
    ...cookieOptions,
    maxAge: ACCESS_TOKEN_MAX_AGE
  });
  res.cookie("refreshToken", result.refreshToken, {
    ...cookieOptions,
    maxAge: REFRESH_TOKEN_MAX_AGE
  });
  sendResponse(res, {
    success: true,
    statusCode,
    message,
    data: {
      accessToken: result.accessToken,
      refreshToken: result.refreshToken
    }
  });
}
var register2 = catchAsync(async (req, res) => {
  const input = req.body;
  await register(input);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus5.ACCEPTED,
    message: "Verification code sent to your email.",
    data: null
  });
});
var verifyRegistration2 = catchAsync(async (req, res) => {
  const input = req.body;
  await verifyRegistration(input);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus5.CREATED,
    message: "Account created successfully. Please log in to continue.",
    data: null
  });
});
var login2 = catchAsync(async (req, res) => {
  const input = req.body;
  const result = await login(input);
  sendAuthenticatedResponse(
    res,
    httpStatus5.OK,
    "Logged in successfully.",
    result
  );
});
var googleLogin2 = catchAsync(async (req, res) => {
  const input = req.body;
  const result = await googleLogin(input);
  sendAuthenticatedResponse(
    res,
    httpStatus5.OK,
    "Logged in with Google successfully.",
    result
  );
});
var forgotPassword2 = catchAsync(async (req, res) => {
  const input = req.body;
  await forgotPassword(input);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus5.ACCEPTED,
    message: "If the account can reset its password, a code will be emailed.",
    data: null
  });
});
var resetPassword2 = catchAsync(async (req, res) => {
  const input = req.body;
  await resetPassword(input);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus5.OK,
    message: "Password reset successfully.",
    data: null
  });
});
var setPassword2 = catchAsync(async (req, res) => {
  if (!req.user) {
    throw new HttpError(httpStatus5.UNAUTHORIZED, "Authentication required.");
  }
  await setPassword(
    req.user.id,
    req.body
  );
  sendResponse(res, {
    success: true,
    statusCode: httpStatus5.OK,
    message: "Password set successfully. You can now use Google or password login.",
    data: null
  });
});
var logout = catchAsync(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (typeof refreshToken === "string") {
    await revokeRefreshToken(refreshToken);
  }
  res.clearCookie("accessToken", cookieOptions);
  res.clearCookie("refreshToken", cookieOptions);
  sendResponse(res, {
    success: true,
    statusCode: httpStatus5.OK,
    message: "Logged out successfully.",
    data: null
  });
});
var refreshTokens2 = catchAsync(async (req, res) => {
  const refreshToken = req.cookies.refreshToken;
  const result = await refreshTokens(refreshToken);
  sendAuthenticatedResponse(
    res,
    httpStatus5.OK,
    "Tokens refreshed successfully.",
    result
  );
});
var getCurrentUser = catchAsync(async (req, res) => {
  if (!req.user) {
    throw new HttpError(httpStatus5.UNAUTHORIZED, "Authentication required.");
  }
  sendResponse(res, {
    success: true,
    statusCode: httpStatus5.OK,
    message: "Current user retrieved successfully.",
    data: { user: req.user }
  });
});
var authController = {
  register: register2,
  verifyRegistration: verifyRegistration2,
  login: login2,
  googleLogin: googleLogin2,
  forgotPassword: forgotPassword2,
  resetPassword: resetPassword2,
  setPassword: setPassword2,
  logout,
  getCurrentUser,
  refreshTokens: refreshTokens2
};

// src/app/modules/auth/auth.validation.ts
import { z } from "zod";
var emailSchema = z.string().trim().max(254).email("A valid email is required.").transform((email) => email.toLowerCase());
var passwordSchema = z.string().min(8, "Password must be at least 8 characters.").refine(
  (password) => Buffer.byteLength(password, "utf8") <= 72,
  "Password must be no more than 72 bytes."
);
var verificationCodeSchema = z.string().regex(/^\d{6}$/, "A six-digit verification code is required.");
var registerValidationSchema = z.object({
  fullName: z.string().trim().min(2, "Full name must be between 2 and 100 characters.").max(100, "Full name must be between 2 and 100 characters."),
  email: emailSchema,
  password: passwordSchema,
  phone: z.string().trim().max(32, "Phone must be no more than 32 characters.").optional().transform((phone) => phone || void 0)
});
var verifyRegistrationValidationSchema = z.object({
  email: emailSchema,
  otp: verificationCodeSchema
});
var loginValidationSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Invalid email or password.").refine(
    (password) => Buffer.byteLength(password, "utf8") <= 72,
    "Invalid email or password."
  )
});
var googleLoginValidationSchema = z.object({
  idToken: z.string().trim().min(1, "A valid Google ID token is required.").max(8192, "A valid Google ID token is required.")
});
var forgotPasswordValidationSchema = z.object({
  email: emailSchema
});
var resetPasswordValidationSchema = z.object({
  email: emailSchema,
  otp: verificationCodeSchema,
  newPassword: passwordSchema
});
var setPasswordValidationSchema = z.object({
  newPassword: passwordSchema
});
var refreshTokenValidationSchema = z.object({
  refreshToken: z.string().regex(/^[a-f0-9]{64}$/i, "A valid refresh token is required.")
});

// src/app/modules/auth/auth.route.ts
var router = Router();
router.post(
  "/register",
  validateRequest(registerValidationSchema),
  authController.register
);
router.post(
  "/verify-registration",
  validateRequest(verifyRegistrationValidationSchema),
  authController.verifyRegistration
);
router.post(
  "/login",
  validateRequest(loginValidationSchema),
  authController.login
);
router.post(
  "/google-login",
  validateRequest(googleLoginValidationSchema),
  authController.googleLogin
);
router.post(
  "/forgot-password",
  validateRequest(forgotPasswordValidationSchema),
  authController.forgotPassword
);
router.post(
  "/reset-password",
  validateRequest(resetPasswordValidationSchema),
  authController.resetPassword
);
router.post(
  "/set-password",
  auth(),
  validateRequest(setPasswordValidationSchema),
  authController.setPassword
);
router.post(
  "/refresh",
  validateRequest(refreshTokenValidationSchema, "cookies"),
  authController.refreshTokens
);
router.post("/logout", authController.logout);
router.get("/me", auth(), authController.getCurrentUser);
var auth_route_default = router;

// src/app/modules/enrollment/enrollment.route.ts
import { Router as Router2 } from "express";

// src/app/modules/enrollment/enrollment.controller.ts
import httpStatus7 from "http-status";

// src/app/modules/enrollment/enrollment.service.ts
import httpStatus6 from "http-status";
var createEnrollment = async (studentId, batchId) => {
  const [profile, batch, existingEnrollment] = await Promise.all([
    prisma.studentProfile.findUnique({
      where: { userId: studentId },
      select: { classLevel: true }
    }),
    prisma.batch.findUnique({
      where: { id: batchId },
      select: {
        status: true,
        enrollmentOpen: true,
        capacity: true,
        endDate: true,
        course: { select: { classLevel: true, isPublished: true } }
      }
    }),
    prisma.enrollment.findUnique({
      where: { studentId_batchId: { studentId, batchId } },
      select: { id: true }
    })
  ]);
  if (!profile) {
    throw new HttpError(
      httpStatus6.BAD_REQUEST,
      "Complete your student profile before enrolling."
    );
  }
  if (!batch || batch.status !== "ACTIVE" || !batch.enrollmentOpen || batch.endDate !== null && batch.endDate <= /* @__PURE__ */ new Date() || !batch.course.isPublished || batch.course.classLevel !== profile.classLevel) {
    throw new HttpError(
      httpStatus6.BAD_REQUEST,
      "This batch is not available for your selected class."
    );
  }
  if (existingEnrollment) {
    throw new HttpError(
      httpStatus6.CONFLICT,
      "You already have an enrollment for this batch."
    );
  }
  if (batch.capacity !== null) {
    const enrolledCount = await prisma.enrollment.count({
      where: {
        batchId,
        status: { in: ["PENDING", "ACTIVE"] }
      }
    });
    if (enrolledCount >= batch.capacity) {
      throw new HttpError(httpStatus6.CONFLICT, "This batch is full.");
    }
  }
  return prisma.enrollment.create({
    data: { batchId, studentId, status: "PENDING" }
  });
};
var listEnrollmentsForStudent = (studentId) => prisma.enrollment.findMany({
  where: { studentId },
  include: { batch: { include: { course: true } } }
});
var listEnrollments = () => prisma.enrollment.findMany({
  include: {
    student: {
      select: { id: true, fullName: true, email: true, phone: true }
    },
    batch: { include: { course: true } }
  }
});
var updateEnrollment = (id, adminId, data) => prisma.$transaction(async (tx) => {
  const enrollment = await tx.enrollment.findUnique({
    where: { id },
    select: {
      status: true,
      recordedAccessUntil: true,
      liveAccessEnabled: true,
      materialAccessEnabled: true,
      assignmentAccessEnabled: true
    }
  });
  if (!enrollment) {
    throw new HttpError(httpStatus6.NOT_FOUND, "Enrollment not found.");
  }
  const { reason, ...updateData } = data;
  const updatedEnrollment = await tx.enrollment.update({
    where: { id },
    data: updateData
  });
  const auditEntries = [];
  const logAccess = (accessType, action) => {
    auditEntries.push({
      enrollmentId: id,
      adminId,
      accessType,
      action,
      reason
    });
  };
  if (data.liveAccessEnabled !== void 0 && data.liveAccessEnabled !== enrollment.liveAccessEnabled) {
    logAccess("LIVE", data.liveAccessEnabled ? "GRANTED" : "REVOKED");
  }
  if (data.materialAccessEnabled !== void 0 && data.materialAccessEnabled !== enrollment.materialAccessEnabled) {
    logAccess(
      "MATERIAL",
      data.materialAccessEnabled ? "GRANTED" : "REVOKED"
    );
  }
  if (data.assignmentAccessEnabled !== void 0 && data.assignmentAccessEnabled !== enrollment.assignmentAccessEnabled) {
    logAccess(
      "ASSIGNMENT",
      data.assignmentAccessEnabled ? "GRANTED" : "REVOKED"
    );
  }
  if (data.recordedAccessUntil !== void 0) {
    const oldValue = enrollment.recordedAccessUntil?.getTime() ?? null;
    const newValue = data.recordedAccessUntil instanceof Date ? data.recordedAccessUntil.getTime() : data.recordedAccessUntil ?? null;
    if (newValue !== oldValue) {
      logAccess(
        "RECORDED",
        newValue === null || newValue > Date.now() ? "GRANTED" : "REVOKED"
      );
    }
  }
  if (data.status !== void 0 && data.status !== enrollment.status) {
    const action = data.status === "SUSPENDED" ? "SUSPENDED" : data.status === "CANCELLED" ? "REVOKED" : ["ACTIVE", "COMPLETED"].includes(data.status) && !["ACTIVE", "COMPLETED"].includes(enrollment.status) ? enrollment.status === "SUSPENDED" ? "RESTORED" : "GRANTED" : void 0;
    if (action) {
      for (const accessType of [
        "RECORDED",
        "LIVE",
        "MATERIAL",
        "ASSIGNMENT"
      ]) {
        logAccess(accessType, action);
      }
    }
  }
  if (auditEntries.length) {
    await tx.accessAuditLog.createMany({ data: auditEntries });
  }
  return updatedEnrollment;
});

// src/app/modules/enrollment/enrollment.controller.ts
var respond = (message, action, statusCode = httpStatus7.OK) => catchAsync(async (req, res) => {
  const data = await action(req);
  sendResponse(res, { success: true, statusCode, message, data });
});
var param = (req, name) => {
  const value = req.params[name];
  return typeof value === "string" ? value : "";
};
var requireUser = (req) => {
  if (!req.user) {
    throw new HttpError(
      httpStatus7.UNAUTHORIZED,
      "Authentication required."
    );
  }
  return req.user;
};
var createEnrollment2 = respond(
  "Enrollment created successfully.",
  (req) => createEnrollment(requireUser(req).id, req.body.batchId),
  httpStatus7.CREATED
);
var listMyEnrollments = respond(
  "Enrollments retrieved successfully.",
  (req) => listEnrollmentsForStudent(requireUser(req).id)
);
var listEnrollments2 = respond(
  "Enrollments retrieved successfully.",
  () => listEnrollments()
);
var updateEnrollment2 = respond(
  "Enrollment updated successfully.",
  (req) => updateEnrollment(
    param(req, "id"),
    requireUser(req).id,
    req.body
  )
);
var enrollmentController = {
  createEnrollment: createEnrollment2,
  listMyEnrollments,
  listEnrollments: listEnrollments2,
  updateEnrollment: updateEnrollment2
};

// src/app/modules/enrollment/enrollment.validation.ts
import { z as z2 } from "zod";
var uuidSchema = z2.uuid();
var enrollmentIdParamsSchema = z2.object({
  id: uuidSchema
});
var createEnrollmentValidationSchema = z2.object({
  batchId: uuidSchema
});
var dateTimeSchema = z2.iso.datetime().transform((value) => new Date(value));
var nullableDateTimeSchema = dateTimeSchema.nullable().optional();
var updateEnrollmentValidationSchema = z2.object({
  status: z2.enum(["PENDING", "ACTIVE", "COMPLETED", "CANCELLED", "SUSPENDED"]).optional(),
  enrolledAt: dateTimeSchema.optional(),
  startedAt: nullableDateTimeSchema,
  endedAt: nullableDateTimeSchema,
  recordedAccessUntil: nullableDateTimeSchema,
  liveAccessEnabled: z2.boolean().optional(),
  materialAccessEnabled: z2.boolean().optional(),
  assignmentAccessEnabled: z2.boolean().optional(),
  reason: z2.string().trim().min(1).max(1e3).optional()
}).refine((data) => Object.keys(data).some((key) => key !== "reason"), {
  message: "At least one field must be provided."
}).refine(
  (data) => !("status" in data || "recordedAccessUntil" in data || "liveAccessEnabled" in data || "materialAccessEnabled" in data || "assignmentAccessEnabled" in data) || Boolean(data.reason),
  {
    message: "A reason is required when changing enrollment access.",
    path: ["reason"]
  }
);

// src/app/modules/enrollment/enrollment.route.ts
var router2 = Router2();
var adminOnly = auth(UserRole.ADMIN);
var studentOnly = auth(UserRole.STUDENT);
router2.post(
  "/enrollments",
  studentOnly,
  validateRequest(createEnrollmentValidationSchema),
  enrollmentController.createEnrollment
);
router2.get("/enrollments/me", studentOnly, enrollmentController.listMyEnrollments);
router2.get("/enrollments", adminOnly, enrollmentController.listEnrollments);
router2.patch(
  "/enrollments/:id",
  adminOnly,
  validateRequest(enrollmentIdParamsSchema, "params"),
  validateRequest(updateEnrollmentValidationSchema),
  enrollmentController.updateEnrollment
);
var enrollment_route_default = router2;

// src/app/modules/courses/courses.route.ts
import { Router as Router3 } from "express";

// src/app/modules/courses/courses.controller.ts
import httpStatus8 from "http-status";

// src/app/modules/courses/courses.service.ts
var listCourses = async (userId, userRole, classLevel, includeUnpublished = false) => {
  const isAdmin = userRole === UserRole.ADMIN;
  const studentProfile = isAdmin ? null : await prisma.studentProfile.findUnique({
    where: { userId },
    select: { classLevel: true }
  });
  if (!isAdmin && !studentProfile) return [];
  return prisma.course.findMany({
    where: {
      isPublished: isAdmin && includeUnpublished ? void 0 : true,
      classLevel: isAdmin ? classLevel : studentProfile?.classLevel
    },
    include: {
      batches: isAdmin ? true : {
        where: {
          status: "ACTIVE",
          enrollmentOpen: true,
          OR: [{ endDate: null }, { endDate: { gte: /* @__PURE__ */ new Date() } }]
        }
      }
    }
  });
};
var createCourse = (data) => prisma.course.create({ data });
var getCourse = async (slug, userId, userRole) => {
  const isAdmin = userRole === UserRole.ADMIN;
  const studentProfile = isAdmin ? null : await prisma.studentProfile.findUnique({
    where: { userId },
    select: { classLevel: true }
  });
  if (!isAdmin && !studentProfile) return null;
  return prisma.course.findFirst({
    where: {
      slug,
      isPublished: isAdmin ? void 0 : true,
      classLevel: isAdmin ? void 0 : studentProfile?.classLevel
    },
    include: {
      batches: isAdmin ? true : {
        where: {
          status: "ACTIVE",
          enrollmentOpen: true,
          OR: [{ endDate: null }, { endDate: { gte: /* @__PURE__ */ new Date() } }]
        }
      }
    }
  });
};
var updateCourse = (id, data) => prisma.course.update({ where: { id }, data });
var deleteCourse = (id) => prisma.course.delete({ where: { id } });
var listBatches = async (courseId, userId, userRole) => {
  const isAdmin = userRole === UserRole.ADMIN;
  const studentProfile = isAdmin ? null : await prisma.studentProfile.findUnique({
    where: { userId },
    select: { classLevel: true }
  });
  if (!isAdmin && !studentProfile) return [];
  const classLevel = studentProfile?.classLevel;
  return prisma.batch.findMany({
    where: {
      courseId,
      ...isAdmin ? {} : {
        status: "ACTIVE",
        enrollmentOpen: true,
        OR: [{ endDate: null }, { endDate: { gte: /* @__PURE__ */ new Date() } }],
        course: {
          is: {
            isPublished: true,
            classLevel
          }
        }
      }
    },
    include: { course: true }
  });
};
var createBatch = (data) => prisma.batch.create({ data });
var getBatch = async (id, userId, userRole) => {
  const isAdmin = userRole === UserRole.ADMIN;
  if (isAdmin) {
    return prisma.batch.findUnique({
      where: { id },
      include: { course: true, schedules: true, chapters: true }
    });
  }
  const now = /* @__PURE__ */ new Date();
  const studentProfile = await prisma.studentProfile.findUnique({
    where: { userId },
    select: { classLevel: true }
  });
  const visibilityConditions = [
    ...studentProfile ? [
      {
        status: "ACTIVE",
        enrollmentOpen: true,
        course: {
          is: {
            isPublished: true,
            classLevel: studentProfile.classLevel
          }
        }
      }
    ] : [],
    {
      enrollments: {
        some: {
          studentId: userId,
          status: {
            in: [EnrollmentStatus.ACTIVE, EnrollmentStatus.COMPLETED]
          },
          OR: [
            { recordedAccessUntil: null },
            { recordedAccessUntil: { gt: now } }
          ]
        }
      }
    }
  ];
  return prisma.batch.findFirst({
    where: {
      id,
      AND: [
        { OR: [{ endDate: null }, { endDate: { gte: now } }] },
        { OR: visibilityConditions }
      ]
    },
    include: {
      course: true,
      schedules: true
    }
  });
};
var updateBatch = (id, data) => prisma.batch.update({ where: { id }, data });
var deleteBatch = (id) => prisma.batch.delete({ where: { id } });

// src/app/modules/courses/courses.controller.ts
var respond2 = (message, action, statusCode = httpStatus8.OK) => catchAsync(async (req, res) => {
  const data = await action(req);
  sendResponse(res, { success: true, statusCode, message, data });
});
var param2 = (req, name) => {
  const value = req.params[name];
  return typeof value === "string" ? value : "";
};
var requireUser2 = (req) => {
  if (!req.user) {
    throw new HttpError(
      httpStatus8.UNAUTHORIZED,
      "Authentication required."
    );
  }
  return req.user;
};
var listCourses2 = respond2("Courses retrieved successfully.", (req) => {
  const user = requireUser2(req);
  return listCourses(
    user.id,
    user.role,
    typeof req.query.classLevel === "string" ? req.query.classLevel : void 0,
    req.query.all === "true"
  );
});
var createCourse2 = respond2(
  "Course created successfully.",
  (req) => createCourse(req.body),
  httpStatus8.CREATED
);
var getCourse2 = respond2("Course retrieved successfully.", async (req) => {
  const user = requireUser2(req);
  const course = await getCourse(
    param2(req, "slug"),
    user.id,
    user.role
  );
  if (!course) throw new HttpError(httpStatus8.NOT_FOUND, "Course not found.");
  return course;
});
var updateCourse2 = respond2(
  "Course updated successfully.",
  (req) => updateCourse(param2(req, "id"), req.body)
);
var deleteCourse2 = respond2(
  "Course deleted successfully.",
  (req) => deleteCourse(param2(req, "id"))
);
var listBatches2 = respond2("Batches retrieved successfully.", (req) => {
  const user = requireUser2(req);
  return listBatches(
    typeof req.query.courseId === "string" ? req.query.courseId : void 0,
    user.id,
    user.role
  );
});
var createBatch2 = respond2(
  "Batch created successfully.",
  (req) => createBatch(req.body),
  httpStatus8.CREATED
);
var getBatch2 = respond2("Batch retrieved successfully.", (req) => {
  const user = requireUser2(req);
  return getBatch(param2(req, "id"), user.id, user.role);
});
var updateBatch2 = respond2(
  "Batch updated successfully.",
  (req) => updateBatch(param2(req, "id"), req.body)
);
var deleteBatch2 = respond2(
  "Batch deleted successfully.",
  (req) => deleteBatch(param2(req, "id"))
);
var coursesController = {
  listCourses: listCourses2,
  createCourse: createCourse2,
  getCourse: getCourse2,
  updateCourse: updateCourse2,
  deleteCourse: deleteCourse2,
  listBatches: listBatches2,
  createBatch: createBatch2,
  getBatch: getBatch2,
  updateBatch: updateBatch2,
  deleteBatch: deleteBatch2
};

// src/app/modules/courses/courses.validation.ts
import { z as z3 } from "zod";
var uuidSchema2 = z3.uuid();
var courseIdParamsSchema = z3.object({
  id: uuidSchema2
});
var courseSlugParamsSchema = z3.object({
  slug: z3.string().trim().min(1).max(255)
});
var batchIdParamsSchema = z3.object({
  id: uuidSchema2
});
var listCoursesQuerySchema = z3.object({
  classLevel: z3.enum(["CLASS_6", "CLASS_7", "CLASS_8", "CLASS_9", "CLASS_10"]).optional(),
  all: z3.enum(["true", "false"]).optional()
});
var listBatchesQuerySchema = z3.object({
  courseId: uuidSchema2.optional()
});
var createCourseValidationSchema = z3.object({
  title: z3.string().trim().min(1).max(255),
  slug: z3.string().trim().min(1).max(255),
  classLevel: z3.enum(["CLASS_6", "CLASS_7", "CLASS_8", "CLASS_9", "CLASS_10"]),
  description: z3.string().trim().nullable().optional(),
  thumbnailUrl: z3.string().url().nullable().optional(),
  isPublished: z3.boolean().optional()
});
var updateCourseValidationSchema = z3.object({
  title: z3.string().trim().min(1).max(255).optional(),
  slug: z3.string().trim().min(1).max(255).optional(),
  classLevel: z3.enum(["CLASS_6", "CLASS_7", "CLASS_8", "CLASS_9", "CLASS_10"]).optional(),
  description: z3.string().trim().nullable().optional(),
  thumbnailUrl: z3.string().url().nullable().optional(),
  isPublished: z3.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided."
});
var dateTimeSchema2 = z3.iso.datetime().transform((value) => new Date(value)).nullable().optional();
var batchFields = {
  title: z3.string().trim().min(1).max(255),
  monthlyFee: z3.number().positive().max(9999999999e-2),
  capacity: z3.number().int().positive().nullable().optional(),
  startDate: dateTimeSchema2,
  endDate: dateTimeSchema2,
  enrollmentOpen: z3.boolean().optional(),
  status: z3.enum(["DRAFT", "ACTIVE", "INACTIVE", "COMPLETED"]).optional()
};
var createBatchValidationSchema = z3.object({
  courseId: uuidSchema2,
  ...batchFields
}).refine(
  (batch) => !batch.startDate || !batch.endDate || batch.endDate >= batch.startDate,
  {
    message: "Batch end date must be on or after its start date.",
    path: ["endDate"]
  }
);
var updateBatchValidationSchema = z3.object({
  courseId: uuidSchema2.optional(),
  title: z3.string().trim().min(1).max(255).optional(),
  monthlyFee: z3.number().positive().max(9999999999e-2).optional(),
  capacity: z3.number().int().positive().nullable().optional(),
  startDate: dateTimeSchema2,
  endDate: dateTimeSchema2,
  enrollmentOpen: z3.boolean().optional(),
  status: z3.enum(["DRAFT", "ACTIVE", "INACTIVE", "COMPLETED"]).optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided."
}).refine(
  (batch) => batch.startDate === void 0 || batch.endDate === void 0 || batch.startDate === null || batch.endDate === null || batch.endDate >= batch.startDate,
  {
    message: "Batch end date must be on or after its start date.",
    path: ["endDate"]
  }
);

// src/app/modules/courses/courses.route.ts
var router3 = Router3();
var adminOnly2 = auth(UserRole.ADMIN);
router3.get(
  "/courses",
  auth(),
  validateRequest(listCoursesQuerySchema, "query"),
  coursesController.listCourses
);
router3.post(
  "/courses",
  adminOnly2,
  validateRequest(createCourseValidationSchema),
  coursesController.createCourse
);
router3.get(
  "/courses/:slug",
  auth(),
  validateRequest(courseSlugParamsSchema, "params"),
  coursesController.getCourse
);
router3.patch(
  "/courses/:id",
  adminOnly2,
  validateRequest(courseIdParamsSchema, "params"),
  validateRequest(updateCourseValidationSchema),
  coursesController.updateCourse
);
router3.delete(
  "/courses/:id",
  adminOnly2,
  validateRequest(courseIdParamsSchema, "params"),
  coursesController.deleteCourse
);
router3.get(
  "/batches",
  auth(),
  validateRequest(listBatchesQuerySchema, "query"),
  coursesController.listBatches
);
router3.post(
  "/batches",
  adminOnly2,
  validateRequest(createBatchValidationSchema),
  coursesController.createBatch
);
router3.get(
  "/batches/:id",
  auth(),
  validateRequest(batchIdParamsSchema, "params"),
  coursesController.getBatch
);
router3.patch(
  "/batches/:id",
  adminOnly2,
  validateRequest(batchIdParamsSchema, "params"),
  validateRequest(updateBatchValidationSchema),
  coursesController.updateBatch
);
router3.delete(
  "/batches/:id",
  adminOnly2,
  validateRequest(batchIdParamsSchema, "params"),
  coursesController.deleteBatch
);
var courses_route_default = router3;

// src/app/modules/users/users.route.ts
import { Router as Router4 } from "express";

// src/app/modules/users/users.controller.ts
import httpStatus9 from "http-status";

// src/app/modules/users/users.service.ts
var getStudentProfile = (userId) => prisma.studentProfile.findUnique({ where: { userId } });
var upsertStudentProfile = (userId, input) => prisma.studentProfile.upsert({
  where: { userId },
  create: {
    userId,
    classLevel: input.classLevel,
    schoolName: input.schoolName,
    guardianName: input.guardianName,
    guardianPhone: input.guardianPhone
  },
  update: {
    classLevel: input.classLevel,
    schoolName: input.schoolName,
    guardianName: input.guardianName,
    guardianPhone: input.guardianPhone
  }
});

// src/app/modules/users/users.controller.ts
var requireUserId = (req) => {
  if (!req.user) {
    throw new HttpError(
      httpStatus9.UNAUTHORIZED,
      "Authentication required."
    );
  }
  return req.user.id;
};
var getMyStudentProfile = catchAsync(async (req, res) => {
  const profile = await getStudentProfile(requireUserId(req));
  sendResponse(res, {
    success: true,
    statusCode: httpStatus9.OK,
    message: "Student profile retrieved successfully.",
    data: profile
  });
});
var upsertMyStudentProfile = catchAsync(
  async (req, res) => {
    const profile = await upsertStudentProfile(
      requireUserId(req),
      req.body
    );
    sendResponse(res, {
      success: true,
      statusCode: httpStatus9.OK,
      message: "Student profile saved successfully.",
      data: profile
    });
  }
);
var usersController = {
  getMyStudentProfile,
  upsertMyStudentProfile
};

// src/app/modules/users/users.validation.ts
import { z as z4 } from "zod";
var studentProfileValidationSchema = z4.object({
  classLevel: z4.enum(["CLASS_6", "CLASS_7", "CLASS_8", "CLASS_9", "CLASS_10"]),
  schoolName: z4.string().trim().min(1).max(255).nullable().optional(),
  guardianName: z4.string().trim().min(1).max(100).nullable().optional(),
  guardianPhone: z4.string().trim().min(1).max(32).nullable().optional()
});

// src/app/modules/users/users.route.ts
var router4 = Router4();
var studentOnly2 = auth(UserRole.STUDENT);
router4.get("/profile/me", studentOnly2, usersController.getMyStudentProfile);
router4.put(
  "/profile/me",
  studentOnly2,
  validateRequest(studentProfileValidationSchema),
  usersController.upsertMyStudentProfile
);
var users_route_default = router4;

// src/app/modules/payments/payments.route.ts
import { Router as Router5 } from "express";

// src/app/modules/payments/payments.controller.ts
import httpStatus11 from "http-status";

// src/app/modules/payments/payments.service.ts
import httpStatus10 from "http-status";
var getPaymentInstructions = () => ({
  provider: "BKASH",
  praNumber: config_default.bkashPraNumber || null,
  qrCodeUrl: config_default.bkashQrCodeUrl || null,
  configured: Boolean(config_default.bkashPraNumber)
});
var paymentInclude = {
  allocations: {
    include: {
      invoice: {
        select: { id: true, billingMonth: true, amount: true, status: true }
      }
    }
  },
  verifications: {
    include: { admin: { select: { id: true, fullName: true } } },
    orderBy: { createdAt: "desc" }
  }
};
var adminPaymentInclude = {
  ...paymentInclude,
  student: { select: { id: true, fullName: true, email: true, phone: true } },
  enrollment: {
    select: {
      id: true,
      batch: {
        select: { id: true, title: true, course: { select: { title: true } } }
      }
    }
  }
};
var createInvoiceForEnrollment = async (data, studentId) => {
  const enrollment = await prisma.enrollment.findFirst({
    where: {
      id: data.enrollmentId,
      ...studentId ? { studentId } : {},
      status: { in: ["PENDING", "ACTIVE"] }
    },
    select: {
      id: true,
      batch: { select: { monthlyFee: true } }
    }
  });
  if (!enrollment) {
    throw new HttpError(
      studentId ? httpStatus10.NOT_FOUND : httpStatus10.BAD_REQUEST,
      studentId ? "Enrollment not found." : "A pending or active enrollment is required."
    );
  }
  const [year, month] = data.billingMonth.split("-").map(Number);
  const billingMonth = new Date(Date.UTC(year, month - 1, 1));
  const periodStart = billingMonth;
  const periodEnd = new Date(Date.UTC(year, month, 0));
  const dueDate = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));
  return prisma.monthlyInvoice.create({
    data: {
      enrollmentId: enrollment.id,
      billingMonth,
      periodStart,
      periodEnd,
      dueDate,
      amount: enrollment.batch.monthlyFee
    }
  });
};
var listInvoices = (enrollmentId, studentId) => prisma.monthlyInvoice.findMany({
  where: { enrollmentId, enrollment: { studentId } },
  include: {
    allocations: {
      include: {
        payment: {
          select: { id: true, status: true, transactionId: true }
        }
      }
    }
  },
  orderBy: { billingMonth: "desc" }
});
var createInvoice = (studentId, data) => createInvoiceForEnrollment(data, studentId);
var createInvoiceAsAdmin = (data) => createInvoiceForEnrollment(data);
var updateInvoice = async (id, data) => {
  const invoice = await prisma.monthlyInvoice.findUnique({
    where: { id },
    select: { status: true }
  });
  if (!invoice) {
    throw new HttpError(httpStatus10.NOT_FOUND, "Invoice not found.");
  }
  if (invoice.status === "PAID" || invoice.status === "CANCELLED") {
    throw new HttpError(
      httpStatus10.CONFLICT,
      "A paid or cancelled invoice cannot be updated."
    );
  }
  return prisma.monthlyInvoice.update({ where: { id }, data });
};
var listPaymentsForStudent = (studentId) => prisma.payment.findMany({
  where: { studentId },
  include: paymentInclude,
  orderBy: { createdAt: "desc" }
});
var submitPayment = async (studentId, data) => {
  if (!config_default.bkashPraNumber) {
    throw new HttpError(
      httpStatus10.SERVICE_UNAVAILABLE,
      "Payment instructions are not configured."
    );
  }
  return prisma.$transaction(
    async (tx) => {
      const invoice = await tx.monthlyInvoice.findUnique({
        where: { id: data.invoiceId },
        include: {
          enrollment: {
            select: { id: true, studentId: true, status: true }
          }
        }
      });
      if (!invoice || invoice.enrollment.studentId !== studentId) {
        throw new HttpError(httpStatus10.NOT_FOUND, "Invoice not found.");
      }
      if (!["PENDING", "PARTIALLY_PAID", "OVERDUE"].includes(invoice.status) || !["PENDING", "ACTIVE"].includes(invoice.enrollment.status)) {
        throw new HttpError(
          httpStatus10.CONFLICT,
          "This invoice cannot accept a payment."
        );
      }
      const existingPending = await tx.payment.findFirst({
        where: {
          status: "PENDING",
          allocations: { some: { invoiceId: invoice.id } }
        },
        select: { id: true }
      });
      if (existingPending) {
        throw new HttpError(
          httpStatus10.CONFLICT,
          "A payment for this invoice is already awaiting verification."
        );
      }
      const paid = await tx.paymentAllocation.aggregate({
        where: { invoiceId: invoice.id, payment: { status: "SUCCESS" } },
        _sum: { allocatedAmount: true }
      });
      const remainingAmount = invoice.amount.minus(
        paid._sum.allocatedAmount ?? new prismaNamespace_exports.Decimal(0)
      );
      if (remainingAmount.lte(0)) {
        throw new HttpError(httpStatus10.CONFLICT, "This invoice is already paid.");
      }
      return tx.payment.create({
        data: {
          studentId,
          enrollmentId: invoice.enrollment.id,
          amount: remainingAmount,
          currency: invoice.currency,
          provider: "BKASH",
          paymentMethod: "MOBILE_BANKING",
          status: "PENDING",
          senderNumber: data.senderNumber,
          transactionId: data.transactionId.toUpperCase(),
          allocations: {
            create: {
              invoiceId: invoice.id,
              allocatedAmount: remainingAmount
            }
          }
        },
        include: paymentInclude
      });
    },
    { isolationLevel: prismaNamespace_exports.TransactionIsolationLevel.Serializable }
  );
};
var listPendingPayments = () => prisma.payment.findMany({
  where: { status: "PENDING" },
  include: adminPaymentInclude,
  orderBy: { createdAt: "asc" }
});
var listPaymentVerificationHistory = () => prisma.payment.findMany({
  where: { verifications: { some: {} } },
  include: adminPaymentInclude,
  orderBy: { validatedAt: "desc" }
});
var decidePayment = async (paymentId, adminId, data) => prisma.$transaction(
  async (tx) => {
    const payment = await tx.payment.findUnique({
      where: { id: paymentId },
      include: { allocations: { include: { invoice: true } } }
    });
    if (!payment) {
      throw new HttpError(httpStatus10.NOT_FOUND, "Payment not found.");
    }
    if (payment.status !== "PENDING") {
      throw new HttpError(
        httpStatus10.CONFLICT,
        "This payment has already been reviewed."
      );
    }
    if (payment.allocations.length !== 1) {
      throw new HttpError(
        httpStatus10.CONFLICT,
        "Payment must be linked to exactly one invoice."
      );
    }
    const now = /* @__PURE__ */ new Date();
    const status = data.decision === "APPROVED" ? "SUCCESS" : "FAILED";
    const changed = await tx.payment.updateMany({
      where: { id: paymentId, status: "PENDING" },
      data: {
        status,
        validatedAt: now,
        paidAt: data.decision === "APPROVED" ? now : null
      }
    });
    if (changed.count !== 1) {
      throw new HttpError(
        httpStatus10.CONFLICT,
        "This payment has already been reviewed."
      );
    }
    await tx.paymentVerification.create({
      data: {
        paymentId,
        adminId,
        decision: data.decision,
        reason: data.reason
      }
    });
    const allocation = payment.allocations[0];
    if (data.decision === "REJECTED") {
      return tx.payment.findUniqueOrThrow({
        where: { id: paymentId },
        include: adminPaymentInclude
      });
    } else {
      const invoice = allocation.invoice;
      const paid = await tx.paymentAllocation.aggregate({
        where: { invoiceId: invoice.id, payment: { status: "SUCCESS" } },
        _sum: { allocatedAmount: true }
      });
      const invoicePaid = (paid._sum.allocatedAmount ?? new prismaNamespace_exports.Decimal(0)).gte(invoice.amount);
      await tx.monthlyInvoice.update({
        where: { id: invoice.id },
        data: {
          status: invoicePaid ? "PAID" : "PARTIALLY_PAID",
          paidAt: invoicePaid ? now : null
        }
      });
      if (invoicePaid) {
        const enrollment = await tx.enrollment.findUnique({
          where: { id: payment.enrollmentId },
          select: { status: true, startedAt: true }
        });
        if (enrollment?.status === "PENDING") {
          await tx.enrollment.update({
            where: { id: payment.enrollmentId },
            data: {
              status: "ACTIVE",
              startedAt: enrollment.startedAt ?? now
            }
          });
          await tx.accessAuditLog.createMany({
            data: ["RECORDED", "LIVE", "MATERIAL", "ASSIGNMENT"].map((accessType) => ({
              enrollmentId: payment.enrollmentId,
              adminId,
              accessType,
              action: "GRANTED",
              reason: "Enrollment activated after verified invoice payment."
            }))
          });
        }
      }
    }
    return tx.payment.findUniqueOrThrow({
      where: { id: paymentId },
      include: adminPaymentInclude
    });
  },
  { isolationLevel: prismaNamespace_exports.TransactionIsolationLevel.Serializable }
);

// src/app/modules/payments/payments.controller.ts
var respond3 = (message, action, statusCode = httpStatus11.OK) => catchAsync(async (req, res) => {
  const data = await action(req);
  sendResponse(res, { success: true, statusCode, message, data });
});
var param3 = (req, name) => {
  const value = req.params[name];
  return typeof value === "string" ? value : "";
};
var requireUserId2 = (req) => {
  if (!req.user) {
    throw new HttpError(httpStatus11.UNAUTHORIZED, "Authentication required.");
  }
  return req.user.id;
};
var listInvoices2 = respond3(
  "Invoices retrieved successfully.",
  (req) => listInvoices(
    param3(req, "enrollmentId"),
    requireUserId2(req)
  )
);
var getPaymentInstructions2 = respond3(
  "Payment instructions retrieved successfully.",
  () => Promise.resolve(getPaymentInstructions())
);
var createStudentInvoice = respond3(
  "Invoice created successfully.",
  (req) => createInvoice(requireUserId2(req), {
    ...req.body,
    enrollmentId: param3(req, "enrollmentId")
  }),
  httpStatus11.CREATED
);
var createAdminInvoice = respond3(
  "Invoice created successfully.",
  (req) => createInvoiceAsAdmin(req.body),
  httpStatus11.CREATED
);
var updateInvoice2 = respond3(
  "Invoice updated successfully.",
  (req) => updateInvoice(
    param3(req, "id"),
    req.body
  )
);
var listMyPayments = respond3(
  "Payments retrieved successfully.",
  (req) => listPaymentsForStudent(requireUserId2(req))
);
var submitPayment2 = respond3(
  "Payment submitted for verification.",
  (req) => submitPayment(
    requireUserId2(req),
    req.body
  ),
  httpStatus11.CREATED
);
var listPendingPayments2 = respond3(
  "Pending payments retrieved successfully.",
  () => listPendingPayments()
);
var listPaymentVerificationHistory2 = respond3(
  "Payment verification history retrieved successfully.",
  () => listPaymentVerificationHistory()
);
var decidePayment2 = respond3(
  "Payment review saved successfully.",
  (req) => decidePayment(
    param3(req, "id"),
    requireUserId2(req),
    req.body
  )
);
var paymentsController = {
  listInvoices: listInvoices2,
  getPaymentInstructions: getPaymentInstructions2,
  createStudentInvoice,
  createAdminInvoice,
  updateInvoice: updateInvoice2,
  listMyPayments,
  submitPayment: submitPayment2,
  listPendingPayments: listPendingPayments2,
  listPaymentVerificationHistory: listPaymentVerificationHistory2,
  decidePayment: decidePayment2
};

// src/app/modules/payments/payments.validation.ts
import { z as z5 } from "zod";
var uuidSchema3 = z5.uuid();
var enrollmentIdParamsSchema2 = z5.object({
  enrollmentId: uuidSchema3
});
var invoiceIdParamsSchema = z5.object({
  id: uuidSchema3
});
var paymentIdParamsSchema = z5.object({
  id: uuidSchema3
});
var billingMonthSchema = z5.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use YYYY-MM for the billing month.");
var createInvoiceValidationSchema = z5.object({
  enrollmentId: uuidSchema3,
  billingMonth: billingMonthSchema
});
var createEnrollmentInvoiceValidationSchema = z5.object({
  billingMonth: billingMonthSchema
});
var updateInvoiceValidationSchema = z5.object({
  dueDate: z5.iso.datetime().transform((value) => new Date(value))
});
var submitPaymentValidationSchema = z5.object({
  invoiceId: uuidSchema3,
  senderNumber: z5.string().trim().regex(/^01[3-9]\d{8}$/, "Enter a valid Bangladeshi mobile number."),
  transactionId: z5.string().trim().min(5).max(64).regex(/^[A-Za-z0-9]+$/, "TrxID must contain only letters and numbers.")
});
var paymentDecisionValidationSchema = z5.object({
  decision: z5.enum(["APPROVED", "REJECTED"]),
  reason: z5.string().trim().min(1).max(1e3).optional()
}).refine(
  (data) => data.decision !== "REJECTED" || Boolean(data.reason),
  {
    message: "A reason is required when rejecting a payment.",
    path: ["reason"]
  }
);

// src/app/modules/payments/payments.route.ts
var router5 = Router5();
var adminOnly3 = auth(UserRole.ADMIN);
var studentOnly3 = auth(UserRole.STUDENT);
router5.get(
  "/enrollments/:enrollmentId/invoices",
  studentOnly3,
  validateRequest(enrollmentIdParamsSchema2, "params"),
  paymentsController.listInvoices
);
router5.post(
  "/enrollments/:enrollmentId/invoices",
  studentOnly3,
  validateRequest(enrollmentIdParamsSchema2, "params"),
  validateRequest(createEnrollmentInvoiceValidationSchema),
  paymentsController.createStudentInvoice
);
router5.post(
  "/invoices",
  adminOnly3,
  validateRequest(createInvoiceValidationSchema),
  paymentsController.createAdminInvoice
);
router5.patch(
  "/invoices/:id",
  adminOnly3,
  validateRequest(invoiceIdParamsSchema, "params"),
  validateRequest(updateInvoiceValidationSchema),
  paymentsController.updateInvoice
);
router5.get(
  "/payments/instructions",
  studentOnly3,
  paymentsController.getPaymentInstructions
);
router5.get("/payments/me", studentOnly3, paymentsController.listMyPayments);
router5.post(
  "/payments",
  studentOnly3,
  validateRequest(submitPaymentValidationSchema),
  paymentsController.submitPayment
);
router5.get(
  "/payments/admin/pending",
  adminOnly3,
  paymentsController.listPendingPayments
);
router5.get(
  "/payments/admin/history",
  adminOnly3,
  paymentsController.listPaymentVerificationHistory
);
router5.patch(
  "/payments/admin/:id/decision",
  adminOnly3,
  validateRequest(paymentIdParamsSchema, "params"),
  validateRequest(paymentDecisionValidationSchema),
  paymentsController.decidePayment
);
var payments_route_default = router5;

// src/app/modules/assignments/assignments.route.ts
import { Router as Router6 } from "express";

// src/app/modules/assignments/assignments.controller.ts
import httpStatus13 from "http-status";

// src/app/modules/assignments/assignments.service.ts
import httpStatus12 from "http-status";
var listAssignments = (userId, userRole, batchId, includeUnpublished = false) => {
  const isAdmin = userRole === UserRole.ADMIN;
  return prisma.assignment.findMany({
    where: {
      batchId,
      isPublished: isAdmin && includeUnpublished ? void 0 : true,
      ...isAdmin ? {} : {
        batch: {
          is: {
            enrollments: {
              some: {
                studentId: userId,
                status: "ACTIVE",
                assignmentAccessEnabled: true
              }
            }
          }
        }
      }
    },
    include: { batch: { include: { course: true } } },
    orderBy: { createdAt: "desc" }
  });
};
var createAssignment = (data, batchId) => prisma.assignment.create({
  data: { ...data, ...batchId ? { batchId } : {} }
});
var getAssignment = async (id, userId, userRole) => {
  const isAdmin = userRole === UserRole.ADMIN;
  if (isAdmin) {
    return prisma.assignment.findUnique({
      where: { id },
      include: {
        batch: { include: { course: true } },
        submissions: {
          include: {
            student: {
              select: { id: true, fullName: true, email: true, phone: true }
            },
            reviewer: { select: { id: true, fullName: true } }
          }
        }
      }
    });
  }
  return prisma.assignment.findFirst({
    where: {
      id,
      isPublished: true,
      batch: {
        is: {
          enrollments: {
            some: {
              studentId: userId,
              status: "ACTIVE",
              assignmentAccessEnabled: true
            }
          }
        }
      }
    },
    include: { batch: { include: { course: true } } }
  });
};
var updateAssignment = (id, data) => prisma.assignment.update({ where: { id }, data });
var deleteAssignment = (id) => prisma.assignment.delete({ where: { id } });
var listSubmissionsForAssignment = (assignmentId) => prisma.assignmentSubmission.findMany({
  where: { assignmentId },
  include: {
    student: {
      select: { id: true, fullName: true, email: true, phone: true }
    },
    reviewer: { select: { id: true, fullName: true } }
  },
  orderBy: { submittedAt: "desc" }
});
var submitAssignment = async (studentId, assignmentId, data) => {
  const assignment = await prisma.assignment.findFirst({
    where: { id: assignmentId, isPublished: true },
    select: { batchId: true }
  });
  if (!assignment) {
    throw new HttpError(httpStatus12.NOT_FOUND, "Published assignment not found.");
  }
  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId,
      batchId: assignment.batchId,
      status: "ACTIVE",
      assignmentAccessEnabled: true
    },
    select: { id: true }
  });
  if (!enrollment) {
    throw new HttpError(
      httpStatus12.FORBIDDEN,
      "Active assignment access is required for this batch."
    );
  }
  return prisma.assignmentSubmission.upsert({
    where: {
      assignmentId_studentId: { assignmentId, studentId }
    },
    create: {
      ...data,
      assignmentId,
      studentId
    },
    update: {
      answerText: data.answerText,
      fileUrl: data.fileUrl,
      status: "SUBMITTED",
      submittedAt: /* @__PURE__ */ new Date(),
      marks: null,
      feedback: null,
      reviewedAt: null,
      reviewedBy: null
    }
  });
};
var listSubmissionsForStudent = (studentId) => prisma.assignmentSubmission.findMany({
  where: { studentId },
  include: {
    assignment: true,
    reviewer: { select: { id: true, fullName: true } }
  },
  orderBy: { submittedAt: "desc" }
});
var reviewSubmission = async (reviewerId, id, data) => {
  const submission = await prisma.assignmentSubmission.findUnique({
    where: { id },
    select: { assignment: { select: { totalMarks: true } } }
  });
  if (!submission) {
    throw new HttpError(httpStatus12.NOT_FOUND, "Submission not found.");
  }
  if (data.marks !== void 0 && data.marks !== null && Number(data.marks) > Number(submission.assignment.totalMarks)) {
    throw new HttpError(
      httpStatus12.BAD_REQUEST,
      "Awarded marks cannot exceed the assignment's total marks."
    );
  }
  return prisma.assignmentSubmission.update({
    where: { id },
    data: {
      ...data,
      reviewedBy: reviewerId,
      reviewedAt: /* @__PURE__ */ new Date(),
      status: "REVIEWED"
    }
  });
};

// src/app/modules/assignments/assignments.controller.ts
var respond4 = (message, action, statusCode = httpStatus13.OK) => catchAsync(async (req, res) => {
  const data = await action(req);
  sendResponse(res, { success: true, statusCode, message, data });
});
var param4 = (req, name) => {
  const value = req.params[name];
  return typeof value === "string" ? value : "";
};
var requireUser3 = (req) => {
  if (!req.user) {
    throw new HttpError(
      httpStatus13.UNAUTHORIZED,
      "Authentication required."
    );
  }
  return req.user;
};
var listAssignments2 = respond4("Assignments retrieved successfully.", (req) => {
  const user = requireUser3(req);
  return listAssignments(
    user.id,
    user.role,
    typeof req.params.batchId === "string" ? req.params.batchId : typeof req.query.batchId === "string" ? req.query.batchId : void 0,
    req.query.all === "true"
  );
});
var createAssignment2 = respond4(
  "Assignment created successfully.",
  (req) => createAssignment(
    req.body,
    typeof req.params.batchId === "string" ? req.params.batchId : void 0
  ),
  httpStatus13.CREATED
);
var getAssignment2 = respond4("Assignment retrieved successfully.", async (req) => {
  const user = requireUser3(req);
  const assignment = await getAssignment(
    param4(req, "id"),
    user.id,
    user.role
  );
  if (!assignment) {
    throw new HttpError(httpStatus13.NOT_FOUND, "Assignment not found.");
  }
  return assignment;
});
var updateAssignment2 = respond4(
  "Assignment updated successfully.",
  (req) => updateAssignment(
    param4(req, "id"),
    req.body
  )
);
var deleteAssignment2 = respond4(
  "Assignment deleted successfully.",
  (req) => deleteAssignment(param4(req, "id"))
);
var listSubmissionsForAssignment2 = respond4(
  "Assignment submissions retrieved successfully.",
  (req) => listSubmissionsForAssignment(
    param4(req, "assignmentId")
  )
);
var submitAssignment2 = respond4(
  "Assignment submitted successfully.",
  (req) => submitAssignment(
    requireUser3(req).id,
    param4(req, "assignmentId"),
    req.body
  ),
  httpStatus13.CREATED
);
var listMySubmissions = respond4(
  "My submissions retrieved successfully.",
  (req) => listSubmissionsForStudent(requireUser3(req).id)
);
var reviewSubmission2 = respond4(
  "Submission reviewed successfully.",
  (req) => reviewSubmission(
    requireUser3(req).id,
    param4(req, "id"),
    req.body
  )
);
var assignmentsController = {
  listAssignments: listAssignments2,
  createAssignment: createAssignment2,
  getAssignment: getAssignment2,
  updateAssignment: updateAssignment2,
  deleteAssignment: deleteAssignment2,
  listSubmissionsForAssignment: listSubmissionsForAssignment2,
  submitAssignment: submitAssignment2,
  listMySubmissions,
  reviewSubmission: reviewSubmission2
};

// src/app/modules/assignments/assignments.validation.ts
import { z as z6 } from "zod";
var uuidSchema4 = z6.uuid();
var assignmentIdParamsSchema = z6.object({
  id: uuidSchema4
});
var assignmentSubmissionsParamsSchema = z6.object({
  assignmentId: uuidSchema4
});
var batchIdParamsSchema2 = z6.object({
  batchId: uuidSchema4
});
var listAssignmentsQuerySchema = z6.object({
  batchId: uuidSchema4.optional(),
  all: z6.enum(["true", "false"]).optional()
});
var dateTimeSchema3 = z6.iso.datetime().transform((value) => new Date(value)).nullable().optional();
var createAssignmentValidationSchema = z6.object({
  batchId: uuidSchema4,
  title: z6.string().trim().min(1).max(255),
  instructions: z6.string().trim().min(1),
  totalMarks: z6.number().positive().max(999999.99),
  dueAt: dateTimeSchema3,
  attachmentUrl: z6.string().url().nullable().optional(),
  isPublished: z6.boolean().optional()
});
var createBatchAssignmentValidationSchema = z6.object({
  title: z6.string().trim().min(1).max(255),
  instructions: z6.string().trim().min(1),
  totalMarks: z6.number().positive().max(999999.99),
  dueAt: dateTimeSchema3,
  attachmentUrl: z6.string().url().nullable().optional(),
  isPublished: z6.boolean().optional()
});
var updateAssignmentValidationSchema = z6.object({
  batchId: uuidSchema4.optional(),
  title: z6.string().trim().min(1).max(255).optional(),
  instructions: z6.string().trim().min(1).optional(),
  totalMarks: z6.number().positive().max(999999.99).optional(),
  dueAt: dateTimeSchema3,
  attachmentUrl: z6.string().url().nullable().optional(),
  isPublished: z6.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided."
});
var submitAssignmentValidationSchema = z6.object({
  answerText: z6.string().trim().nullable().optional(),
  fileUrl: z6.string().url().nullable().optional()
}).refine(
  (data) => Boolean(data.answerText?.trim() || data.fileUrl),
  "An answer or file is required."
);
var reviewSubmissionValidationSchema = z6.object({
  marks: z6.number().min(0).max(999999.99).nullable().optional(),
  feedback: z6.string().nullable().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided."
});

// src/app/modules/assignments/assignments.route.ts
var router6 = Router6();
var adminOnly4 = auth(UserRole.ADMIN);
var authenticated = auth();
var studentOnly4 = auth(UserRole.STUDENT);
router6.get(
  "/batches/:batchId/assignments",
  authenticated,
  validateRequest(batchIdParamsSchema2, "params"),
  assignmentsController.listAssignments
);
router6.post(
  "/batches/:batchId/assignments",
  adminOnly4,
  validateRequest(batchIdParamsSchema2, "params"),
  validateRequest(createBatchAssignmentValidationSchema),
  assignmentsController.createAssignment
);
router6.get(
  "/assignments",
  authenticated,
  validateRequest(listAssignmentsQuerySchema, "query"),
  assignmentsController.listAssignments
);
router6.post(
  "/assignments",
  adminOnly4,
  validateRequest(createAssignmentValidationSchema),
  assignmentsController.createAssignment
);
router6.get(
  "/assignments/:id",
  authenticated,
  validateRequest(assignmentIdParamsSchema, "params"),
  assignmentsController.getAssignment
);
router6.patch(
  "/assignments/:id",
  adminOnly4,
  validateRequest(assignmentIdParamsSchema, "params"),
  validateRequest(updateAssignmentValidationSchema),
  assignmentsController.updateAssignment
);
router6.delete(
  "/assignments/:id",
  adminOnly4,
  validateRequest(assignmentIdParamsSchema, "params"),
  assignmentsController.deleteAssignment
);
router6.get(
  "/assignments/:assignmentId/submissions",
  adminOnly4,
  validateRequest(assignmentSubmissionsParamsSchema, "params"),
  assignmentsController.listSubmissionsForAssignment
);
router6.post(
  "/assignments/:assignmentId/submissions",
  studentOnly4,
  validateRequest(assignmentSubmissionsParamsSchema, "params"),
  validateRequest(submitAssignmentValidationSchema),
  assignmentsController.submitAssignment
);
router6.get(
  "/submissions/me",
  studentOnly4,
  assignmentsController.listMySubmissions
);
router6.patch(
  "/submissions/:id",
  adminOnly4,
  validateRequest(assignmentIdParamsSchema, "params"),
  validateRequest(reviewSubmissionValidationSchema),
  assignmentsController.reviewSubmission
);
var assignments_route_default = router6;

// src/app/modules/access-audit-logs/access-audit-logs.route.ts
import { Router as Router7 } from "express";

// src/app/modules/access-audit-logs/access-audit-logs.controller.ts
import httpStatus14 from "http-status";

// src/app/modules/access-audit-logs/access-audit-logs.service.ts
var createAccessAuditLog = (data) => prisma.accessAuditLog.create({
  data
});
var listAccessAuditLogs = (enrollmentId) => prisma.accessAuditLog.findMany({
  where: { enrollmentId },
  orderBy: { createdAt: "desc" }
});

// src/app/modules/access-audit-logs/access-audit-logs.controller.ts
var requireAdminId = (req) => {
  if (!req.user) {
    throw new HttpError(
      httpStatus14.UNAUTHORIZED,
      "Authentication required."
    );
  }
  return req.user.id;
};
var param5 = (req, name) => {
  const value = req.params[name];
  return typeof value === "string" ? value : "";
};
var createAccessAuditLog2 = catchAsync(
  async (req, res) => {
    const data = await createAccessAuditLog({
      ...req.body,
      adminId: requireAdminId(req)
    });
    sendResponse(res, {
      success: true,
      statusCode: httpStatus14.CREATED,
      message: "Access audit log created successfully.",
      data
    });
  }
);
var listAccessAuditLogs2 = catchAsync(
  async (req, res) => {
    const data = await listAccessAuditLogs(
      param5(req, "enrollmentId")
    );
    sendResponse(res, {
      success: true,
      statusCode: httpStatus14.OK,
      message: "Access audit logs retrieved successfully.",
      data
    });
  }
);
var accessAuditLogsController = {
  createAccessAuditLog: createAccessAuditLog2,
  listAccessAuditLogs: listAccessAuditLogs2
};

// src/app/modules/access-audit-logs/access-audit-logs.validation.ts
import { z as z7 } from "zod";
var createAccessAuditLogValidationSchema = z7.object({
  enrollmentId: z7.uuid("A valid enrollment ID is required."),
  accessType: z7.enum(["RECORDED", "LIVE", "MATERIAL", "ASSIGNMENT"]),
  action: z7.enum(["SUSPENDED", "RESTORED", "GRANTED", "REVOKED"]),
  reason: z7.string().trim().max(1e3).optional()
});
var listAccessAuditLogsParamsSchema = z7.object({
  enrollmentId: z7.uuid("A valid enrollment ID is required.")
});

// src/app/modules/access-audit-logs/access-audit-logs.route.ts
var router7 = Router7();
var adminOnly5 = auth(UserRole.ADMIN);
router7.post(
  "/access-logs",
  adminOnly5,
  validateRequest(createAccessAuditLogValidationSchema),
  accessAuditLogsController.createAccessAuditLog
);
router7.get(
  "/enrollments/:enrollmentId/access-logs",
  adminOnly5,
  validateRequest(listAccessAuditLogsParamsSchema, "params"),
  accessAuditLogsController.listAccessAuditLogs
);
var access_audit_logs_route_default = router7;

// src/app/modules/live-classes/live-classes.route.ts
import { Router as Router8 } from "express";

// src/app/modules/live-classes/live-classes.controller.ts
import httpStatus16 from "http-status";

// src/app/modules/live-classes/live-classes.service.ts
import httpStatus15 from "http-status";

// src/app/modules/notifications/notifications.service.ts
var notifyBatchStudents = async (client, batchId, data) => {
  const enrollments = await client.enrollment.findMany({
    where: { batchId, status: "ACTIVE" },
    select: { studentId: true },
    distinct: ["studentId"]
  });
  if (enrollments.length === 0) return;
  await client.notification.createMany({
    data: enrollments.map(({ studentId }) => ({
      ...data,
      userId: studentId
    }))
  });
};
var listNotificationsForUser = (userId) => prisma.notification.findMany({
  where: { userId },
  orderBy: { createdAt: "desc" }
});
var markNotificationRead = (id, userId) => prisma.notification.updateMany({
  where: { id, userId },
  data: { readAt: /* @__PURE__ */ new Date() }
});

// src/app/modules/live-classes/live-classes.service.ts
var listSchedules = (batchId) => prisma.batchSchedule.findMany({
  where: { batchId },
  orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }]
});
var createSchedule = (batchId, data) => prisma.$transaction(async (tx) => {
  const schedule = await tx.batchSchedule.create({
    data: { ...data, batchId }
  });
  if (schedule.isActive) {
    await notifyBatchStudents(tx, batchId, {
      title: "Class schedule updated",
      message: `${schedule.dayOfWeek}: ${schedule.startTime}-${schedule.endTime}`,
      type: "SCHEDULE_UPDATE",
      relatedEntityId: schedule.id
    });
  }
  return schedule;
});
var updateSchedule = async (id, data) => {
  const existing = await prisma.batchSchedule.findUnique({
    where: { id },
    select: {
      batchId: true,
      startTime: true,
      endTime: true,
      effectiveFrom: true,
      effectiveUntil: true
    }
  });
  if (!existing) {
    throw new HttpError(httpStatus15.NOT_FOUND, "Batch schedule not found.");
  }
  const startTime = data.startTime ?? existing.startTime;
  const endTime = data.endTime ?? existing.endTime;
  const effectiveFrom = data.effectiveFrom === void 0 ? existing.effectiveFrom : data.effectiveFrom;
  const effectiveUntil = data.effectiveUntil === void 0 ? existing.effectiveUntil : data.effectiveUntil;
  if (endTime <= startTime) {
    throw new HttpError(
      httpStatus15.BAD_REQUEST,
      "Schedule end time must be after its start time."
    );
  }
  if (effectiveFrom && effectiveUntil && effectiveUntil < effectiveFrom) {
    throw new HttpError(
      httpStatus15.BAD_REQUEST,
      "Schedule end date must be on or after its start date."
    );
  }
  return prisma.$transaction(async (tx) => {
    const schedule = await tx.batchSchedule.update({
      where: { id },
      data
    });
    await notifyBatchStudents(tx, schedule.batchId, {
      title: schedule.isActive ? "Class schedule updated" : "Class schedule deactivated",
      message: `${schedule.dayOfWeek}: ${schedule.startTime}-${schedule.endTime}`,
      type: "SCHEDULE_UPDATE",
      relatedEntityId: schedule.id
    });
    return schedule;
  });
};
var listSessions = async (batchId, userId, userRole) => {
  if (userRole !== UserRole.ADMIN) {
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        batchId,
        studentId: userId,
        status: "ACTIVE",
        liveAccessEnabled: true
      },
      select: { id: true }
    });
    if (!enrollment) {
      throw new HttpError(
        httpStatus15.FORBIDDEN,
        "Active enrollment with live-class access is required."
      );
    }
  }
  const sessions = await prisma.classSession.findMany({
    where: { batchId },
    orderBy: { startsAt: "asc" }
  });
  if (userRole === UserRole.ADMIN) return sessions;
  const now = /* @__PURE__ */ new Date();
  return sessions.map((session) => {
    const joinAvailable = session.status !== "CANCELLED" && session.status !== "COMPLETED" && Boolean(session.meetUrl) && now >= new Date(session.startsAt.getTime() - 10 * 60 * 1e3) && now <= session.endsAt;
    return {
      ...session,
      meetUrl: joinAvailable ? session.meetUrl : null,
      joinAvailable
    };
  });
};
var getJoinLink = async (sessionId, userId, userRole) => {
  const session = await prisma.classSession.findUnique({
    where: { id: sessionId },
    select: {
      batchId: true,
      startsAt: true,
      endsAt: true,
      meetUrl: true,
      status: true
    }
  });
  if (!session || session.status === "CANCELLED" || session.status === "COMPLETED") {
    throw new HttpError(httpStatus15.NOT_FOUND, "Class session not found.");
  }
  if (userRole !== UserRole.ADMIN) {
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        batchId: session.batchId,
        studentId: userId,
        status: "ACTIVE",
        liveAccessEnabled: true
      },
      select: { id: true }
    });
    if (!enrollment) {
      throw new HttpError(
        httpStatus15.FORBIDDEN,
        "Active enrollment with live-class access is required."
      );
    }
    const now = /* @__PURE__ */ new Date();
    if (now < new Date(session.startsAt.getTime() - 10 * 60 * 1e3) || now > session.endsAt) {
      throw new HttpError(
        httpStatus15.FORBIDDEN,
        "The class join window is not open."
      );
    }
  }
  if (!session.meetUrl) {
    throw new HttpError(
      httpStatus15.NOT_FOUND,
      "A meeting link is not available for this session."
    );
  }
  return { meetUrl: session.meetUrl };
};
var createSession = async (batchId, data) => {
  if (data.scheduleId) {
    const schedule = await prisma.batchSchedule.findFirst({
      where: { id: data.scheduleId, batchId },
      select: { id: true }
    });
    if (!schedule) {
      throw new HttpError(
        httpStatus15.BAD_REQUEST,
        "Schedule must belong to the selected batch."
      );
    }
  }
  return prisma.$transaction(async (tx) => {
    const session = await tx.classSession.create({
      data: { ...data, batchId }
    });
    await notifyBatchStudents(tx, batchId, {
      title: "New live class scheduled",
      message: `${session.title} starts at ${session.startsAt.toISOString()}.`,
      type: "SCHEDULE_UPDATE",
      relatedEntityId: session.id
    });
    return session;
  });
};
var updateSession = async (id, data) => {
  const session = await prisma.classSession.findUnique({
    where: { id },
    select: { batchId: true, startsAt: true, endsAt: true }
  });
  if (!session) {
    throw new HttpError(httpStatus15.NOT_FOUND, "Class session not found.");
  }
  const startsAt = data.startsAt ?? session.startsAt;
  const endsAt = data.endsAt ?? session.endsAt;
  if (endsAt <= startsAt) {
    throw new HttpError(
      httpStatus15.BAD_REQUEST,
      "Session end time must be after its start time."
    );
  }
  if (data.scheduleId) {
    const schedule = await prisma.batchSchedule.findFirst({
      where: { id: data.scheduleId, batchId: session.batchId },
      select: { id: true }
    });
    if (!schedule) {
      throw new HttpError(
        httpStatus15.BAD_REQUEST,
        "Schedule must belong to the session's batch."
      );
    }
  }
  return prisma.$transaction(async (tx) => {
    const updatedSession = await tx.classSession.update({
      where: { id },
      data
    });
    if (data.title !== void 0 || data.startsAt !== void 0 || data.endsAt !== void 0 || data.meetUrl !== void 0 || data.status !== void 0) {
      await notifyBatchStudents(tx, session.batchId, {
        title: "Live class updated",
        message: `${updatedSession.title} is scheduled for ${updatedSession.startsAt.toISOString()}.`,
        type: "SCHEDULE_UPDATE",
        relatedEntityId: updatedSession.id
      });
    }
    return updatedSession;
  });
};
var listAttendance = (sessionId) => prisma.attendance.findMany({
  where: { sessionId },
  include: {
    student: {
      select: { id: true, fullName: true, email: true, phone: true }
    }
  },
  orderBy: { markedAt: "desc" }
});
var markAttendance = (sessionId, markedBy, data) => prisma.attendance.upsert({
  where: {
    sessionId_studentId: { sessionId, studentId: data.studentId }
  },
  create: { ...data, sessionId, markedBy },
  update: { status: data.status, markedBy, markedAt: /* @__PURE__ */ new Date() }
});

// src/app/modules/live-classes/live-classes.controller.ts
var respond5 = (message, action, statusCode = httpStatus16.OK) => catchAsync(async (req, res) => {
  const data = await action(req);
  sendResponse(res, { success: true, statusCode, message, data });
});
var param6 = (req, name) => {
  const value = req.params[name];
  return typeof value === "string" ? value : "";
};
var requireUser4 = (req) => {
  if (!req.user) {
    throw new HttpError(
      httpStatus16.UNAUTHORIZED,
      "Authentication required."
    );
  }
  return req.user;
};
var listSchedules2 = respond5(
  "Schedules retrieved successfully.",
  (req) => listSchedules(param6(req, "batchId"))
);
var createSchedule2 = respond5(
  "Schedule created successfully.",
  (req) => createSchedule(
    param6(req, "batchId"),
    req.body
  ),
  httpStatus16.CREATED
);
var updateSchedule2 = respond5(
  "Schedule updated successfully.",
  (req) => updateSchedule(
    param6(req, "id"),
    req.body
  )
);
var listSessions2 = respond5("Sessions retrieved successfully.", (req) => {
  const user = requireUser4(req);
  return listSessions(
    param6(req, "batchId"),
    user.id,
    user.role
  );
});
var getJoinLink2 = respond5("Class join link retrieved successfully.", (req) => {
  const user = requireUser4(req);
  return getJoinLink(
    param6(req, "sessionId"),
    user.id,
    user.role
  );
});
var createSession2 = respond5(
  "Session created successfully.",
  (req) => createSession(
    param6(req, "batchId"),
    req.body
  ),
  httpStatus16.CREATED
);
var updateSession2 = respond5(
  "Session updated successfully.",
  (req) => updateSession(
    param6(req, "id"),
    req.body
  )
);
var listAttendance2 = respond5(
  "Attendance retrieved successfully.",
  (req) => listAttendance(param6(req, "sessionId"))
);
var markAttendance2 = respond5(
  "Attendance marked successfully.",
  (req) => markAttendance(
    param6(req, "sessionId"),
    requireUser4(req).id,
    req.body
  )
);
var liveClassesController = {
  listSchedules: listSchedules2,
  createSchedule: createSchedule2,
  updateSchedule: updateSchedule2,
  listSessions: listSessions2,
  getJoinLink: getJoinLink2,
  createSession: createSession2,
  updateSession: updateSession2,
  listAttendance: listAttendance2,
  markAttendance: markAttendance2
};

// src/app/modules/live-classes/live-classes.validation.ts
import { z as z8 } from "zod";
var uuidSchema5 = z8.uuid();
var timeSchema = z8.string().regex(
  /^(?:[01]\d|2[0-3]):[0-5]\d$/,
  "Time must use HH:mm format."
);
var dateSchema = z8.coerce.date();
var batchIdParamsSchema3 = z8.object({
  batchId: uuidSchema5
});
var scheduleIdParamsSchema = z8.object({
  id: uuidSchema5
});
var sessionIdParamsSchema = z8.object({
  id: uuidSchema5
});
var sessionAttendanceParamsSchema = z8.object({
  sessionId: uuidSchema5
});
var createScheduleValidationSchema = z8.object({
  dayOfWeek: z8.enum([
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY"
  ]),
  startTime: timeSchema,
  endTime: timeSchema,
  timezone: z8.string().trim().min(1).optional(),
  effectiveFrom: dateSchema.nullable().optional(),
  effectiveUntil: dateSchema.nullable().optional(),
  isActive: z8.boolean().optional()
}).superRefine((schedule, context) => {
  if (schedule.endTime <= schedule.startTime) {
    context.addIssue({
      code: "custom",
      message: "Schedule end time must be after its start time.",
      path: ["endTime"]
    });
  }
  if (schedule.effectiveFrom && schedule.effectiveUntil && schedule.effectiveUntil < schedule.effectiveFrom) {
    context.addIssue({
      code: "custom",
      message: "Schedule end date must be on or after its start date.",
      path: ["effectiveUntil"]
    });
  }
});
var updateScheduleValidationSchema = z8.object({
  dayOfWeek: z8.enum([
    "MONDAY",
    "TUESDAY",
    "WEDNESDAY",
    "THURSDAY",
    "FRIDAY",
    "SATURDAY",
    "SUNDAY"
  ]).optional(),
  startTime: timeSchema.optional(),
  endTime: timeSchema.optional(),
  timezone: z8.string().trim().min(1).optional(),
  effectiveFrom: dateSchema.nullable().optional(),
  effectiveUntil: dateSchema.nullable().optional(),
  isActive: z8.boolean().optional()
}).refine((schedule) => Object.keys(schedule).length > 0, {
  message: "At least one field must be provided."
}).refine(
  (schedule) => schedule.startTime === void 0 || schedule.endTime === void 0 || schedule.endTime > schedule.startTime,
  {
    message: "Schedule end time must be after its start time.",
    path: ["endTime"]
  }
).refine(
  (schedule) => schedule.effectiveFrom === void 0 || schedule.effectiveUntil === void 0 || schedule.effectiveFrom === null || schedule.effectiveUntil === null || schedule.effectiveUntil >= schedule.effectiveFrom,
  {
    message: "Schedule end date must be on or after its start date.",
    path: ["effectiveUntil"]
  }
);
var createSessionSchema = z8.object({
  scheduleId: uuidSchema5.nullable().optional(),
  title: z8.string().trim().min(1).max(255),
  topic: z8.string().trim().nullable().optional(),
  startsAt: dateSchema,
  endsAt: dateSchema,
  meetUrl: z8.string().url().nullable().optional(),
  status: z8.enum(["SCHEDULED", "LIVE", "COMPLETED", "CANCELLED"]).optional()
});
var createSessionValidationSchema = createSessionSchema.refine(
  (session) => session.endsAt > session.startsAt,
  {
    message: "Session end time must be after its start time.",
    path: ["endsAt"]
  }
);
var updateSessionValidationSchema = z8.object({
  scheduleId: uuidSchema5.nullable().optional(),
  title: z8.string().trim().min(1).max(255).optional(),
  topic: z8.string().trim().nullable().optional(),
  startsAt: dateSchema.optional(),
  endsAt: dateSchema.optional(),
  meetUrl: z8.string().url().nullable().optional(),
  status: z8.enum(["SCHEDULED", "LIVE", "COMPLETED", "CANCELLED"]).optional()
}).refine((session) => Object.keys(session).length > 0, {
  message: "At least one field must be provided."
}).refine(
  (session) => session.startsAt === void 0 || session.endsAt === void 0 || session.endsAt > session.startsAt,
  {
    message: "Session end time must be after its start time.",
    path: ["endsAt"]
  }
);
var markAttendanceValidationSchema = z8.object({
  studentId: uuidSchema5,
  status: z8.enum(["PRESENT", "ABSENT", "LATE", "EXCUSED"])
});

// src/app/modules/live-classes/live-classes.route.ts
var router8 = Router8();
var adminOnly6 = auth(UserRole.ADMIN);
router8.get(
  "/batches/:batchId/schedules",
  validateRequest(batchIdParamsSchema3, "params"),
  liveClassesController.listSchedules
);
router8.post(
  "/batches/:batchId/schedules",
  adminOnly6,
  validateRequest(batchIdParamsSchema3, "params"),
  validateRequest(createScheduleValidationSchema),
  liveClassesController.createSchedule
);
router8.patch(
  "/schedules/:id",
  adminOnly6,
  validateRequest(scheduleIdParamsSchema, "params"),
  validateRequest(updateScheduleValidationSchema),
  liveClassesController.updateSchedule
);
router8.get(
  "/batches/:batchId/sessions",
  auth(),
  validateRequest(batchIdParamsSchema3, "params"),
  liveClassesController.listSessions
);
router8.get(
  "/sessions/:sessionId/join",
  auth(),
  validateRequest(sessionAttendanceParamsSchema, "params"),
  liveClassesController.getJoinLink
);
router8.post(
  "/batches/:batchId/sessions",
  adminOnly6,
  validateRequest(batchIdParamsSchema3, "params"),
  validateRequest(createSessionValidationSchema),
  liveClassesController.createSession
);
router8.patch(
  "/sessions/:id",
  adminOnly6,
  validateRequest(sessionIdParamsSchema, "params"),
  validateRequest(updateSessionValidationSchema),
  liveClassesController.updateSession
);
router8.get(
  "/sessions/:sessionId/attendance",
  adminOnly6,
  validateRequest(sessionAttendanceParamsSchema, "params"),
  liveClassesController.listAttendance
);
router8.put(
  "/sessions/:sessionId/attendance",
  adminOnly6,
  validateRequest(sessionAttendanceParamsSchema, "params"),
  validateRequest(markAttendanceValidationSchema),
  liveClassesController.markAttendance
);
var live_classes_route_default = router8;

// src/app/modules/recorded-courses/recorded-courses.route.ts
import { Router as Router9 } from "express";

// src/app/modules/recorded-courses/recorded-courses.controller.ts
import httpStatus18 from "http-status";

// src/app/modules/recorded-courses/recorded-courses.service.ts
import httpStatus17 from "http-status";
var assertRecordedAccess = async (studentId, batchId, requireMaterials = false) => {
  const now = /* @__PURE__ */ new Date();
  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId,
      batchId,
      status: { in: ["ACTIVE", "COMPLETED"] },
      batch: {
        is: {
          OR: [{ endDate: null }, { endDate: { gt: now } }]
        }
      },
      ...requireMaterials ? { materialAccessEnabled: true } : {
        OR: [
          { recordedAccessUntil: null },
          { recordedAccessUntil: { gt: now } }
        ]
      }
    },
    select: { id: true }
  });
  if (!enrollment) {
    throw new HttpError(
      httpStatus17.FORBIDDEN,
      requireMaterials ? "Active material access is required for this batch." : "Recorded-course access is not available for this batch."
    );
  }
};
var assertLessonAccess = async (lessonId, studentId) => {
  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    select: {
      isPublished: true,
      chapter: { select: { batchId: true, isPublished: true } }
    }
  });
  if (!lesson || !lesson.isPublished || !lesson.chapter.isPublished) {
    throw new HttpError(httpStatus17.NOT_FOUND, "Published lesson not found.");
  }
  await assertRecordedAccess(studentId, lesson.chapter.batchId);
};
var listChapters = async (batchId, userId, userRole) => {
  const isAdmin = userRole === UserRole.ADMIN;
  if (!isAdmin) {
    await assertRecordedAccess(userId, batchId);
  }
  return prisma.chapter.findMany({
    where: { batchId, isPublished: isAdmin ? void 0 : true },
    orderBy: { sortOrder: "asc" },
    include: {
      lessons: {
        where: { isPublished: isAdmin ? void 0 : true },
        orderBy: { sortOrder: "asc" }
      }
    }
  });
};
var createChapter = (batchId, data) => prisma.chapter.create({ data: { ...data, batchId } });
var updateChapter = (id, data) => prisma.chapter.update({ where: { id }, data });
var deleteChapter = (id) => prisma.chapter.delete({ where: { id } });
var listLessons = async (chapterId, userId, userRole) => {
  const chapter = await prisma.chapter.findUnique({
    where: { id: chapterId },
    select: { batchId: true, isPublished: true }
  });
  if (!chapter || userRole !== UserRole.ADMIN && !chapter.isPublished) {
    throw new HttpError(httpStatus17.NOT_FOUND, "Published chapter not found.");
  }
  if (userRole !== UserRole.ADMIN) {
    await assertRecordedAccess(userId, chapter.batchId);
  }
  return prisma.lesson.findMany({
    where: {
      chapterId,
      isPublished: userRole === UserRole.ADMIN ? void 0 : true
    },
    orderBy: { sortOrder: "asc" }
  });
};
var createLesson = async (chapterId, data) => prisma.$transaction(async (tx) => {
  const chapter = await tx.chapter.findUnique({
    where: { id: chapterId },
    select: { id: true, batchId: true }
  });
  if (!chapter) {
    throw new HttpError(httpStatus17.NOT_FOUND, "Chapter not found.");
  }
  const lesson = await tx.lesson.create({ data: { ...data, chapterId } });
  if (lesson.isPublished) {
    await notifyBatchStudents(tx, chapter.batchId, {
      title: "New recorded lesson",
      message: lesson.title,
      type: "NEW_LESSON",
      relatedEntityId: lesson.id
    });
  }
  return lesson;
});
var updateLesson = async (id, data) => prisma.$transaction(async (tx) => {
  const existing = await tx.lesson.findUnique({
    where: { id },
    select: {
      isPublished: true,
      chapter: { select: { batchId: true } }
    }
  });
  if (!existing) {
    throw new HttpError(httpStatus17.NOT_FOUND, "Lesson not found.");
  }
  const lesson = await tx.lesson.update({ where: { id }, data });
  if (!existing.isPublished && lesson.isPublished) {
    await notifyBatchStudents(tx, existing.chapter.batchId, {
      title: "New recorded lesson",
      message: lesson.title,
      type: "NEW_LESSON",
      relatedEntityId: lesson.id
    });
  }
  return lesson;
});
var deleteLesson = (id) => prisma.lesson.delete({ where: { id } });
var getLessonProgress = async (studentId, lessonId) => {
  await assertLessonAccess(lessonId, studentId);
  return prisma.lessonProgress.findUnique({
    where: { studentId_lessonId: { studentId, lessonId } }
  });
};
var updateLessonProgress = async (studentId, lessonId, data) => {
  await assertLessonAccess(lessonId, studentId);
  return prisma.lessonProgress.upsert({
    where: { studentId_lessonId: { studentId, lessonId } },
    create: {
      ...data,
      studentId,
      lessonId,
      lastWatchedAt: /* @__PURE__ */ new Date()
    },
    update: { ...data, lastWatchedAt: /* @__PURE__ */ new Date() }
  });
};

// src/app/modules/recorded-courses/recorded-courses.controller.ts
var respond6 = (message, action, statusCode = httpStatus18.OK) => catchAsync(async (req, res) => {
  const data = await action(req);
  sendResponse(res, { success: true, statusCode, message, data });
});
var param7 = (req, name) => {
  const value = req.params[name];
  return typeof value === "string" ? value : "";
};
var requireUser5 = (req) => {
  if (!req.user) {
    throw new HttpError(
      httpStatus18.UNAUTHORIZED,
      "Authentication required."
    );
  }
  return req.user;
};
var listChapters2 = respond6("Chapters retrieved successfully.", (req) => {
  const user = requireUser5(req);
  return listChapters(
    param7(req, "batchId"),
    user.id,
    user.role
  );
});
var createChapter2 = respond6(
  "Chapter created successfully.",
  (req) => createChapter(
    param7(req, "batchId"),
    req.body
  ),
  httpStatus18.CREATED
);
var updateChapter2 = respond6(
  "Chapter updated successfully.",
  (req) => updateChapter(
    param7(req, "id"),
    req.body
  )
);
var deleteChapter2 = respond6(
  "Chapter deleted successfully.",
  (req) => deleteChapter(param7(req, "id"))
);
var listLessons2 = respond6("Lessons retrieved successfully.", (req) => {
  const user = requireUser5(req);
  return listLessons(
    param7(req, "chapterId"),
    user.id,
    user.role
  );
});
var createLesson2 = respond6(
  "Lesson created successfully.",
  (req) => createLesson(
    param7(req, "chapterId"),
    req.body
  ),
  httpStatus18.CREATED
);
var updateLesson2 = respond6(
  "Lesson updated successfully.",
  (req) => updateLesson(
    param7(req, "id"),
    req.body
  )
);
var deleteLesson2 = respond6(
  "Lesson deleted successfully.",
  (req) => deleteLesson(param7(req, "id"))
);
var getLessonProgress2 = respond6(
  "Lesson progress retrieved successfully.",
  (req) => getLessonProgress(
    requireUser5(req).id,
    param7(req, "lessonId")
  )
);
var updateLessonProgress2 = respond6(
  "Lesson progress updated successfully.",
  (req) => updateLessonProgress(
    requireUser5(req).id,
    param7(req, "lessonId"),
    req.body
  )
);
var recordedCoursesController = {
  listChapters: listChapters2,
  createChapter: createChapter2,
  updateChapter: updateChapter2,
  deleteChapter: deleteChapter2,
  listLessons: listLessons2,
  createLesson: createLesson2,
  updateLesson: updateLesson2,
  deleteLesson: deleteLesson2,
  getLessonProgress: getLessonProgress2,
  updateLessonProgress: updateLessonProgress2
};

// src/app/modules/recorded-courses/recorded-courses.validation.ts
import { z as z9 } from "zod";
var uuidSchema6 = z9.uuid();
var batchIdParamsSchema4 = z9.object({
  batchId: uuidSchema6
});
var chapterIdParamsSchema = z9.object({
  chapterId: uuidSchema6
});
var lessonIdParamsSchema = z9.object({
  lessonId: uuidSchema6
});
var idParamsSchema = z9.object({
  id: uuidSchema6
});
var createChapterValidationSchema = z9.object({
  title: z9.string().trim().min(1).max(255),
  description: z9.string().trim().nullable().optional(),
  sortOrder: z9.number().int().min(0).optional(),
  isPublished: z9.boolean().optional()
});
var updateChapterValidationSchema = z9.object({
  title: z9.string().trim().min(1).max(255).optional(),
  description: z9.string().trim().nullable().optional(),
  sortOrder: z9.number().int().min(0).optional(),
  isPublished: z9.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided."
});
var createLessonValidationSchema = z9.object({
  title: z9.string().trim().min(1).max(255),
  description: z9.string().trim().nullable().optional(),
  videoProvider: z9.enum(["YOUTUBE"]).optional(),
  videoId: z9.string().trim().min(1).nullable().optional(),
  videoUrl: z9.string().url().nullable().optional(),
  durationSeconds: z9.number().int().positive().nullable().optional(),
  sortOrder: z9.number().int().min(0).optional(),
  isPublished: z9.boolean().optional()
});
var updateLessonValidationSchema = z9.object({
  title: z9.string().trim().min(1).max(255).optional(),
  description: z9.string().trim().nullable().optional(),
  videoProvider: z9.enum(["YOUTUBE"]).optional(),
  videoId: z9.string().trim().min(1).nullable().optional(),
  videoUrl: z9.string().url().nullable().optional(),
  durationSeconds: z9.number().int().positive().nullable().optional(),
  sortOrder: z9.number().int().min(0).optional(),
  isPublished: z9.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided."
});
var lessonProgressValidationSchema = z9.object({
  watchedSeconds: z9.number().int().min(0),
  completionPercentage: z9.number().min(0).max(100),
  isCompleted: z9.boolean()
});

// src/app/modules/recorded-courses/recorded-courses.route.ts
var router9 = Router9();
var adminOnly7 = auth(UserRole.ADMIN);
var studentOnly5 = auth(UserRole.STUDENT);
router9.get(
  "/batches/:batchId/chapters",
  auth(),
  validateRequest(batchIdParamsSchema4, "params"),
  recordedCoursesController.listChapters
);
router9.post(
  "/batches/:batchId/chapters",
  adminOnly7,
  validateRequest(batchIdParamsSchema4, "params"),
  validateRequest(createChapterValidationSchema),
  recordedCoursesController.createChapter
);
router9.patch(
  "/chapters/:id",
  adminOnly7,
  validateRequest(idParamsSchema, "params"),
  validateRequest(updateChapterValidationSchema),
  recordedCoursesController.updateChapter
);
router9.delete(
  "/chapters/:id",
  adminOnly7,
  validateRequest(idParamsSchema, "params"),
  recordedCoursesController.deleteChapter
);
router9.get(
  "/chapters/:chapterId/lessons",
  auth(),
  validateRequest(chapterIdParamsSchema, "params"),
  recordedCoursesController.listLessons
);
router9.post(
  "/chapters/:chapterId/lessons",
  adminOnly7,
  validateRequest(chapterIdParamsSchema, "params"),
  validateRequest(createLessonValidationSchema),
  recordedCoursesController.createLesson
);
router9.patch(
  "/lessons/:id",
  adminOnly7,
  validateRequest(idParamsSchema, "params"),
  validateRequest(updateLessonValidationSchema),
  recordedCoursesController.updateLesson
);
router9.delete(
  "/lessons/:id",
  adminOnly7,
  validateRequest(idParamsSchema, "params"),
  recordedCoursesController.deleteLesson
);
router9.get(
  "/lessons/:lessonId/progress",
  studentOnly5,
  validateRequest(lessonIdParamsSchema, "params"),
  recordedCoursesController.getLessonProgress
);
router9.put(
  "/lessons/:lessonId/progress",
  studentOnly5,
  validateRequest(lessonIdParamsSchema, "params"),
  validateRequest(lessonProgressValidationSchema),
  recordedCoursesController.updateLessonProgress
);
var recorded_courses_route_default = router9;

// src/app/modules/notices/notices.route.ts
import { Router as Router10 } from "express";

// src/app/modules/notices/notices.controller.ts
import httpStatus20 from "http-status";

// src/app/modules/notices/notices.service.ts
import httpStatus19 from "http-status";
var listNotices = async (batchId, userId, userRole) => {
  const isAdmin = userRole === UserRole.ADMIN;
  if (isAdmin) {
    return prisma.notice.findMany({
      where: batchId ? { OR: [{ batchId }, { batchId: null }] } : void 0,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }]
    });
  }
  let visibleBatchIds;
  if (batchId) {
    const enrollment = await prisma.enrollment.findFirst({
      where: {
        batchId,
        studentId: userId,
        status: "ACTIVE"
      },
      select: { batchId: true }
    });
    if (!enrollment) {
      throw new HttpError(
        httpStatus19.FORBIDDEN,
        "Active enrollment is required to view batch notices."
      );
    }
    visibleBatchIds = [batchId];
  } else {
    const enrollments = await prisma.enrollment.findMany({
      where: { studentId: userId, status: "ACTIVE" },
      select: { batchId: true }
    });
    visibleBatchIds = enrollments.map(
      ({ batchId: enrolledBatchId }) => enrolledBatchId
    );
  }
  return prisma.notice.findMany({
    where: {
      isPublished: true,
      OR: [
        { batchId: null },
        ...visibleBatchIds.length ? [{ batchId: { in: visibleBatchIds } }] : []
      ]
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }]
  });
};
var createNotice = (data) => prisma.$transaction(async (tx) => {
  const notice = await tx.notice.create({ data });
  if (notice.isPublished && notice.batchId) {
    await notifyBatchStudents(tx, notice.batchId, {
      title: notice.title,
      message: notice.content,
      type: "ANNOUNCEMENT",
      relatedEntityId: notice.id
    });
  } else if (notice.isPublished) {
    const users = await tx.user.findMany({
      where: { role: "STUDENT", isActive: true },
      select: { id: true }
    });
    if (users.length) {
      await tx.notification.createMany({
        data: users.map(({ id }) => ({
          userId: id,
          title: notice.title,
          message: notice.content,
          type: "ANNOUNCEMENT",
          relatedEntityId: notice.id
        }))
      });
    }
  }
  return notice;
});
var updateNotice = (id, data) => prisma.$transaction(async (tx) => {
  const existing = await tx.notice.findUnique({
    where: { id },
    select: { isPublished: true }
  });
  if (!existing) {
    throw new HttpError(httpStatus19.NOT_FOUND, "Notice not found.");
  }
  const notice = await tx.notice.update({ where: { id }, data });
  if (!existing.isPublished && notice.isPublished) {
    if (notice.batchId) {
      await notifyBatchStudents(tx, notice.batchId, {
        title: notice.title,
        message: notice.content,
        type: "ANNOUNCEMENT",
        relatedEntityId: notice.id
      });
    } else {
      const users = await tx.user.findMany({
        where: { role: "STUDENT", isActive: true },
        select: { id: true }
      });
      if (users.length) {
        await tx.notification.createMany({
          data: users.map(({ id: id2 }) => ({
            userId: id2,
            title: notice.title,
            message: notice.content,
            type: "ANNOUNCEMENT",
            relatedEntityId: notice.id
          }))
        });
      }
    }
  }
  return notice;
});
var deleteNotice = (id) => prisma.notice.delete({ where: { id } });

// src/app/modules/notices/notices.controller.ts
var respond7 = (message, action, statusCode = httpStatus20.OK) => catchAsync(async (req, res) => {
  const data = await action(req);
  sendResponse(res, { success: true, statusCode, message, data });
});
var param8 = (req, name) => {
  const value = req.params[name];
  return typeof value === "string" ? value : "";
};
var requireUser6 = (req) => {
  if (!req.user) {
    throw new HttpError(
      httpStatus20.UNAUTHORIZED,
      "Authentication required."
    );
  }
  return req.user;
};
var listNotices2 = respond7("Notices retrieved successfully.", (req) => {
  const user = requireUser6(req);
  return listNotices(
    typeof req.params.batchId === "string" ? req.params.batchId : void 0,
    user.id,
    user.role
  );
});
var createNotice2 = respond7(
  "Notice created successfully.",
  (req) => createNotice(req.body),
  httpStatus20.CREATED
);
var updateNotice2 = respond7(
  "Notice updated successfully.",
  (req) => updateNotice(
    param8(req, "id"),
    req.body
  )
);
var deleteNotice2 = respond7(
  "Notice deleted successfully.",
  (req) => deleteNotice(param8(req, "id"))
);
var noticesController = {
  listNotices: listNotices2,
  createNotice: createNotice2,
  updateNotice: updateNotice2,
  deleteNotice: deleteNotice2
};

// src/app/modules/notices/notices.validation.ts
import { z as z10 } from "zod";
var uuidSchema7 = z10.uuid();
var publishedAtSchema = z10.coerce.date().nullable().optional();
var batchIdParamsSchema5 = z10.object({
  batchId: uuidSchema7
});
var noticeIdParamsSchema = z10.object({
  id: uuidSchema7
});
var createNoticeValidationSchema = z10.object({
  batchId: uuidSchema7.nullable().optional(),
  title: z10.string().trim().min(1).max(255),
  content: z10.string().trim().min(1),
  publishedAt: publishedAtSchema,
  isPublished: z10.boolean().optional()
});
var updateNoticeValidationSchema = z10.object({
  batchId: uuidSchema7.nullable().optional(),
  title: z10.string().trim().min(1).max(255).optional(),
  content: z10.string().trim().min(1).optional(),
  publishedAt: publishedAtSchema,
  isPublished: z10.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided."
});

// src/app/modules/notices/notices.route.ts
var router10 = Router10();
var adminOnly8 = auth(UserRole.ADMIN);
router10.get("/notices", auth(), noticesController.listNotices);
router10.get(
  "/batches/:batchId/notices",
  auth(),
  validateRequest(batchIdParamsSchema5, "params"),
  noticesController.listNotices
);
router10.post(
  "/notices",
  adminOnly8,
  validateRequest(createNoticeValidationSchema),
  noticesController.createNotice
);
router10.patch(
  "/notices/:id",
  adminOnly8,
  validateRequest(noticeIdParamsSchema, "params"),
  validateRequest(updateNoticeValidationSchema),
  noticesController.updateNotice
);
router10.delete(
  "/notices/:id",
  adminOnly8,
  validateRequest(noticeIdParamsSchema, "params"),
  noticesController.deleteNotice
);
var notices_route_default = router10;

// src/app/modules/materials/materials.route.ts
import { Router as Router11 } from "express";

// src/app/modules/materials/materials.controller.ts
import httpStatus22 from "http-status";

// src/app/modules/materials/materials.service.ts
import httpStatus21 from "http-status";
var assertMaterialAccess = async (studentId, batchId) => {
  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId,
      batchId,
      status: { in: ["ACTIVE", "COMPLETED"] },
      materialAccessEnabled: true
    },
    select: { id: true }
  });
  if (!enrollment) {
    throw new HttpError(
      httpStatus21.FORBIDDEN,
      "Active material access is required for this batch."
    );
  }
};
var listMaterials = async (batchId, userId, userRole) => {
  const isAdmin = userRole === UserRole.ADMIN;
  if (!isAdmin) {
    await assertMaterialAccess(userId, batchId);
  }
  return prisma.material.findMany({
    where: {
      batchId,
      isPublished: isAdmin ? void 0 : true,
      ...isAdmin ? {} : {
        OR: [
          { chapterId: null },
          { chapter: { is: { isPublished: true } } }
        ]
      }
    },
    orderBy: { createdAt: "desc" }
  });
};
var createMaterial = async (batchId, data) => {
  if (data.chapterId) {
    const chapter = await prisma.chapter.findFirst({
      where: { id: data.chapterId, batchId },
      select: { id: true }
    });
    if (!chapter) {
      throw new HttpError(
        httpStatus21.BAD_REQUEST,
        "Material chapter must belong to the selected batch."
      );
    }
  }
  return prisma.material.create({ data: { ...data, batchId } });
};
var updateMaterial = async (id, data) => {
  if (data.chapterId) {
    const material = await prisma.material.findUnique({
      where: { id },
      select: { batchId: true }
    });
    if (!material) {
      throw new HttpError(httpStatus21.NOT_FOUND, "Material not found.");
    }
    const chapter = await prisma.chapter.findFirst({
      where: { id: data.chapterId, batchId: material.batchId },
      select: { id: true }
    });
    if (!chapter) {
      throw new HttpError(
        httpStatus21.BAD_REQUEST,
        "Material chapter must belong to the material's batch."
      );
    }
  }
  return prisma.material.update({ where: { id }, data });
};
var deleteMaterial = (id) => prisma.material.delete({ where: { id } });

// src/app/modules/materials/materials.controller.ts
var respond8 = (message, action, statusCode = httpStatus22.OK) => catchAsync(async (req, res) => {
  const data = await action(req);
  sendResponse(res, { success: true, statusCode, message, data });
});
var param9 = (req, name) => {
  const value = req.params[name];
  return typeof value === "string" ? value : "";
};
var requireUser7 = (req) => {
  if (!req.user) {
    throw new HttpError(
      httpStatus22.UNAUTHORIZED,
      "Authentication required."
    );
  }
  return req.user;
};
var listMaterials2 = respond8("Materials retrieved successfully.", (req) => {
  const user = requireUser7(req);
  return listMaterials(
    param9(req, "batchId"),
    user.id,
    user.role
  );
});
var createMaterial2 = respond8(
  "Material created successfully.",
  (req) => createMaterial(
    param9(req, "batchId"),
    req.body
  ),
  httpStatus22.CREATED
);
var updateMaterial2 = respond8(
  "Material updated successfully.",
  (req) => updateMaterial(
    param9(req, "id"),
    req.body
  )
);
var deleteMaterial2 = respond8(
  "Material deleted successfully.",
  (req) => deleteMaterial(param9(req, "id"))
);
var materialsController = {
  listMaterials: listMaterials2,
  createMaterial: createMaterial2,
  updateMaterial: updateMaterial2,
  deleteMaterial: deleteMaterial2
};

// src/app/modules/materials/materials.validation.ts
import { z as z11 } from "zod";
var uuidSchema8 = z11.uuid();
var batchIdParamsSchema6 = z11.object({
  batchId: uuidSchema8
});
var materialIdParamsSchema = z11.object({
  id: uuidSchema8
});
var createMaterialValidationSchema = z11.object({
  chapterId: uuidSchema8.nullable().optional(),
  title: z11.string().trim().min(1).max(255),
  description: z11.string().trim().nullable().optional(),
  fileUrl: z11.string().url(),
  fileType: z11.enum(["PDF", "IMAGE", "LINK", "OTHER"]).optional(),
  isPublished: z11.boolean().optional()
});
var updateMaterialValidationSchema = z11.object({
  chapterId: uuidSchema8.nullable().optional(),
  title: z11.string().trim().min(1).max(255).optional(),
  description: z11.string().trim().nullable().optional(),
  fileUrl: z11.string().url().optional(),
  fileType: z11.enum(["PDF", "IMAGE", "LINK", "OTHER"]).optional(),
  isPublished: z11.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided."
});

// src/app/modules/materials/materials.route.ts
var router11 = Router11();
var adminOnly9 = auth(UserRole.ADMIN);
router11.get(
  "/batches/:batchId/materials",
  auth(),
  validateRequest(batchIdParamsSchema6, "params"),
  materialsController.listMaterials
);
router11.post(
  "/batches/:batchId/materials",
  adminOnly9,
  validateRequest(batchIdParamsSchema6, "params"),
  validateRequest(createMaterialValidationSchema),
  materialsController.createMaterial
);
router11.patch(
  "/materials/:id",
  adminOnly9,
  validateRequest(materialIdParamsSchema, "params"),
  validateRequest(updateMaterialValidationSchema),
  materialsController.updateMaterial
);
router11.delete(
  "/materials/:id",
  adminOnly9,
  validateRequest(materialIdParamsSchema, "params"),
  materialsController.deleteMaterial
);
var materials_route_default = router11;

// src/app/modules/notifications/notifications.route.ts
import { Router as Router12 } from "express";

// src/app/modules/notifications/notifications.controller.ts
import httpStatus23 from "http-status";
var respond9 = (message, action, statusCode = httpStatus23.OK) => catchAsync(async (req, res) => {
  const data = await action(req);
  sendResponse(res, { success: true, statusCode, message, data });
});
var param10 = (req, name) => {
  const value = req.params[name];
  return typeof value === "string" ? value : "";
};
var requireUser8 = (req) => {
  if (!req.user) {
    throw new HttpError(
      httpStatus23.UNAUTHORIZED,
      "Authentication required."
    );
  }
  return req.user;
};
var listMyNotifications = respond9(
  "Notifications retrieved successfully.",
  (req) => listNotificationsForUser(requireUser8(req).id)
);
var markNotificationRead2 = respond9(
  "Notification marked as read.",
  (req) => markNotificationRead(
    param10(req, "id"),
    requireUser8(req).id
  )
);
var notificationsController = {
  listMyNotifications,
  markNotificationRead: markNotificationRead2
};

// src/app/modules/notifications/notifications.validation.ts
import { z as z12 } from "zod";
var notificationIdParamsSchema = z12.object({
  id: z12.uuid()
});

// src/app/modules/notifications/notifications.route.ts
var router12 = Router12();
router12.get(
  "/notifications/me",
  auth(),
  notificationsController.listMyNotifications
);
router12.patch(
  "/notifications/:id/read",
  auth(),
  validateRequest(notificationIdParamsSchema, "params"),
  notificationsController.markNotificationRead
);
var notifications_route_default = router12;

// src/app/modules/quizzes/quizzes.route.ts
import { Router as Router13 } from "express";

// src/app/modules/quizzes/quizzes.controller.ts
import httpStatus25 from "http-status";

// src/app/modules/quizzes/quizzes.service.ts
import httpStatus24 from "http-status";
var listQuizzes = (batchId, userId, userRole) => {
  if (userRole === UserRole.ADMIN) {
    return prisma.quiz.findMany({
      where: { batchId },
      include: { questions: { include: { options: true } } }
    });
  }
  return prisma.quiz.findMany({
    where: {
      batchId,
      isPublished: true,
      batch: {
        is: {
          status: "ACTIVE",
          enrollments: {
            some: { studentId: userId, status: "ACTIVE" }
          }
        }
      }
    },
    include: {
      questions: {
        orderBy: { sortOrder: "asc" },
        include: {
          options: {
            select: {
              id: true,
              questionId: true,
              optionText: true,
              sortOrder: true
            }
          }
        }
      }
    }
  });
};
var createQuiz = (batchId, data) => {
  const { questions, ...quiz } = data;
  return prisma.quiz.create({
    data: {
      ...quiz,
      batchId,
      questions: questions?.length ? {
        create: questions.map((question) => ({
          ...question,
          options: question.options?.length ? { create: question.options } : void 0
        }))
      } : void 0
    }
  });
};
var updateQuiz = async (id, data) => {
  const existing = await prisma.quiz.findUnique({
    where: { id },
    select: { startAt: true, endAt: true }
  });
  if (!existing) {
    throw new HttpError(httpStatus24.NOT_FOUND, "Quiz not found.");
  }
  const startAt = data.startAt === void 0 ? existing.startAt : data.startAt;
  const endAt = data.endAt === void 0 ? existing.endAt : data.endAt;
  if (startAt && endAt && endAt <= startAt) {
    throw new HttpError(
      httpStatus24.BAD_REQUEST,
      "Quiz end time must be after its start time."
    );
  }
  return prisma.quiz.update({ where: { id }, data });
};
var startQuizAttempt = async (quizId, studentId) => {
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    select: {
      batchId: true,
      isPublished: true,
      startAt: true,
      endAt: true,
      batch: { select: { status: true } }
    }
  });
  const now = /* @__PURE__ */ new Date();
  if (!quiz || !quiz.isPublished || quiz.batch.status !== "ACTIVE" || quiz.startAt && quiz.startAt > now || quiz.endAt && quiz.endAt <= now) {
    throw new HttpError(
      httpStatus24.NOT_FOUND,
      "Quiz is not available for attempts."
    );
  }
  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId,
      batchId: quiz.batchId,
      status: "ACTIVE"
    },
    select: { id: true }
  });
  if (!enrollment) {
    throw new HttpError(
      httpStatus24.FORBIDDEN,
      "Active enrollment is required to attempt this quiz."
    );
  }
  return prisma.quizAttempt.create({ data: { quizId, studentId } });
};
var getQuizAttempt = (id) => prisma.quizAttempt.findUnique({
  where: { id },
  include: {
    quiz: { include: { questions: { include: { options: true } } } }
  }
});
var saveQuizAnswer = (attemptId, questionId, selectedOptionId, answerText, awardedMarks) => prisma.quizAnswer.upsert({
  where: { attemptId_questionId: { attemptId, questionId } },
  create: {
    attemptId,
    questionId,
    selectedOptionId,
    answerText,
    awardedMarks
  },
  update: { selectedOptionId, answerText, awardedMarks }
});
var finishQuizAttempt = (id, score) => prisma.quizAttempt.update({
  where: { id },
  data: { score, submittedAt: /* @__PURE__ */ new Date(), status: "SUBMITTED" }
});
var submitQuizAttempt = async (id, studentId, input) => {
  const attempt = await getQuizAttempt(id);
  if (!attempt || attempt.studentId !== studentId) return null;
  if (attempt.status !== "IN_PROGRESS" || attempt.quiz.endAt && attempt.quiz.endAt <= /* @__PURE__ */ new Date() || attempt.quiz.durationMinutes !== null && attempt.startedAt.getTime() + attempt.quiz.durationMinutes * 60 * 1e3 <= Date.now()) {
    throw new HttpError(
      httpStatus24.CONFLICT,
      "This quiz attempt is no longer available."
    );
  }
  let score = 0;
  for (const answer of input.answers ?? []) {
    const question = attempt.quiz.questions.find(
      (item) => item.id === answer.questionId
    );
    if (!question) {
      throw new HttpError(
        httpStatus24.BAD_REQUEST,
        "An answer references a question outside this quiz."
      );
    }
    if (answer.selectedOptionId && !question.options.some((option) => option.id === answer.selectedOptionId)) {
      throw new HttpError(
        httpStatus24.BAD_REQUEST,
        "A selected option does not belong to its question."
      );
    }
    const correct = question.options.find(
      (option) => option.isCorrect && option.id === answer.selectedOptionId
    );
    const awardedMarks = correct && question ? Number(question.marks) : 0;
    score += awardedMarks;
    await saveQuizAnswer(
      attempt.id,
      answer.questionId,
      answer.selectedOptionId,
      answer.answerText,
      awardedMarks
    );
  }
  return finishQuizAttempt(attempt.id, score);
};
var listQuizAttemptsForStudent = (studentId) => prisma.quizAttempt.findMany({
  where: { studentId },
  include: { quiz: true, answers: true }
});

// src/app/modules/quizzes/quizzes.controller.ts
var respond10 = (message, action, statusCode = httpStatus25.OK) => catchAsync(async (req, res) => {
  const data = await action(req);
  sendResponse(res, { success: true, statusCode, message, data });
});
var param11 = (req, name) => {
  const value = req.params[name];
  return typeof value === "string" ? value : "";
};
var requireUser9 = (req) => {
  if (!req.user) {
    throw new HttpError(
      httpStatus25.UNAUTHORIZED,
      "Authentication required."
    );
  }
  return req.user;
};
var listQuizzes2 = respond10("Quizzes retrieved successfully.", (req) => {
  const user = requireUser9(req);
  return listQuizzes(
    param11(req, "batchId"),
    user.id,
    user.role
  );
});
var createQuiz2 = respond10(
  "Quiz created successfully.",
  (req) => createQuiz(
    param11(req, "batchId"),
    req.body
  ),
  httpStatus25.CREATED
);
var updateQuiz2 = respond10(
  "Quiz updated successfully.",
  (req) => updateQuiz(param11(req, "id"), req.body)
);
var startQuizAttempt2 = respond10(
  "Quiz attempt started successfully.",
  (req) => startQuizAttempt(
    param11(req, "quizId"),
    requireUser9(req).id
  ),
  httpStatus25.CREATED
);
var submitQuizAttempt2 = respond10(
  "Quiz submitted successfully.",
  async (req) => {
    const attempt = await submitQuizAttempt(
      param11(req, "attemptId"),
      requireUser9(req).id,
      req.body
    );
    if (!attempt) {
      throw new HttpError(httpStatus25.NOT_FOUND, "Quiz attempt not found.");
    }
    return attempt;
  }
);
var listMyQuizAttempts = respond10(
  "Quiz attempts retrieved successfully.",
  (req) => listQuizAttemptsForStudent(requireUser9(req).id)
);
var quizzesController = {
  listQuizzes: listQuizzes2,
  createQuiz: createQuiz2,
  updateQuiz: updateQuiz2,
  startQuizAttempt: startQuizAttempt2,
  submitQuizAttempt: submitQuizAttempt2,
  listMyQuizAttempts
};

// src/app/modules/quizzes/quizzes.validation.ts
import { z as z13 } from "zod";
var uuidSchema9 = z13.uuid();
var batchIdParamsSchema7 = z13.object({
  batchId: uuidSchema9
});
var quizIdParamsSchema = z13.object({
  id: uuidSchema9
});
var quizAttemptParamsSchema = z13.object({
  quizId: uuidSchema9
});
var attemptIdParamsSchema = z13.object({
  attemptId: uuidSchema9
});
var quizQuestionSchema = z13.object({
  questionText: z13.string().trim().min(1),
  questionType: z13.enum(["MCQ", "TRUE_FALSE"]).optional(),
  marks: z13.number().positive(),
  sortOrder: z13.number().int().min(0).optional(),
  options: z13.array(
    z13.object({
      optionText: z13.string().trim().min(1),
      isCorrect: z13.boolean().optional(),
      sortOrder: z13.number().int().min(0).optional()
    })
  ).optional()
});
var quizDateSchema = z13.iso.datetime().transform((value) => new Date(value)).nullable().optional();
var createQuizValidationSchema = z13.object({
  title: z13.string().trim().min(1).max(255),
  description: z13.string().trim().nullable().optional(),
  totalMarks: z13.number().positive().max(999999.99),
  durationMinutes: z13.number().int().positive().nullable().optional(),
  startAt: quizDateSchema,
  endAt: quizDateSchema,
  isPublished: z13.boolean().optional(),
  questions: z13.array(quizQuestionSchema).optional()
}).refine((quiz) => !quiz.startAt || !quiz.endAt || quiz.endAt > quiz.startAt, {
  message: "Quiz end time must be after its start time.",
  path: ["endAt"]
});
var updateQuizValidationSchema = z13.object({
  title: z13.string().trim().min(1).max(255).optional(),
  description: z13.string().trim().nullable().optional(),
  totalMarks: z13.number().positive().max(999999.99).optional(),
  durationMinutes: z13.number().int().positive().nullable().optional(),
  startAt: quizDateSchema,
  endAt: quizDateSchema,
  isPublished: z13.boolean().optional()
}).refine((data) => Object.keys(data).length > 0, {
  message: "At least one field must be provided."
}).refine(
  (quiz) => quiz.startAt === void 0 || quiz.endAt === void 0 || quiz.startAt === null || quiz.endAt === null || quiz.endAt > quiz.startAt,
  {
    message: "Quiz end time must be after its start time.",
    path: ["endAt"]
  }
);
var submitQuizAttemptValidationSchema = z13.object({
  answers: z13.array(
    z13.object({
      questionId: uuidSchema9,
      selectedOptionId: uuidSchema9.optional(),
      answerText: z13.string().optional()
    })
  ).optional()
});

// src/app/modules/quizzes/quizzes.route.ts
var router13 = Router13();
var adminOnly10 = auth(UserRole.ADMIN);
router13.get(
  "/batches/:batchId/quizzes",
  auth(),
  validateRequest(batchIdParamsSchema7, "params"),
  quizzesController.listQuizzes
);
router13.post(
  "/batches/:batchId/quizzes",
  adminOnly10,
  validateRequest(batchIdParamsSchema7, "params"),
  validateRequest(createQuizValidationSchema),
  quizzesController.createQuiz
);
router13.patch(
  "/quizzes/:id",
  adminOnly10,
  validateRequest(quizIdParamsSchema, "params"),
  validateRequest(updateQuizValidationSchema),
  quizzesController.updateQuiz
);
router13.post(
  "/quizzes/:quizId/attempts",
  auth(UserRole.STUDENT),
  validateRequest(quizAttemptParamsSchema, "params"),
  quizzesController.startQuizAttempt
);
router13.post(
  "/quiz-attempts/:attemptId/submit",
  auth(UserRole.STUDENT),
  validateRequest(attemptIdParamsSchema, "params"),
  validateRequest(submitQuizAttemptValidationSchema),
  quizzesController.submitQuizAttempt
);
router13.get(
  "/quiz-attempts/me",
  auth(UserRole.STUDENT),
  quizzesController.listMyQuizAttempts
);
var quizzes_route_default = router13;

// src/app.ts
var app = express();
app.use(
  cors({
    origin: config_default.appUrl ?? false,
    credentials: true
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.get(
  "/",
  (_req, res) => res.status(200).json({
    message: "api is running"
  })
);
app.use("/api/auth", auth_route_default);
app.use("/api", enrollment_route_default);
app.use("/api", courses_route_default);
app.use("/api", users_route_default);
app.use("/api", payments_route_default);
app.use("/api", assignments_route_default);
app.use("/api", access_audit_logs_route_default);
app.use("/api", live_classes_route_default);
app.use("/api", recorded_courses_route_default);
app.use("/api", notices_route_default);
app.use("/api", materials_route_default);
app.use("/api", notifications_route_default);
app.use("/api", quizzes_route_default);
app.use(notFound);
app.use(globalErrorHandler);
var app_default = app;

// src/server.ts
import "dotenv/config";
var PORT = config_default.port;
async function main() {
  try {
    await prisma.$connect();
    console.log("Connected to the database successfully.");
    await redisClient.connect();
    console.log("Redis Connected Successfully.");
    await transporter.verify();
    console.log("Nodemailer Connected Successfully.");
    app_default.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.log("Error starting server:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
}
main();
