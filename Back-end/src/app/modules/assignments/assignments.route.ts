import { RequestHandler, Router } from "express";
import multer from "multer";
import { UserRole } from "../../../generated/prisma/enums";
import { auth } from "../../middleware/auth";
import { validateRequest } from "../../middleware/validateRequest";
import { assignmentsController } from "./assignments.controller";
import { HttpError } from "../../utils/httpError";
import {
  assignmentIdParamsSchema,
  assignmentSubmissionsParamsSchema,
  batchIdParamsSchema,
  createBatchAssignmentValidationSchema,
  createAssignmentValidationSchema,
  listAssignmentsQuerySchema,
  reviewSubmissionValidationSchema,
  submitAssignmentValidationSchema,
  updateAssignmentValidationSchema,
} from "./assignments.validation";

const router = Router();
const adminOnly = auth(UserRole.ADMIN);
const authenticated = auth();
const studentOnly = auth(UserRole.STUDENT);
const assignmentFileUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    const allowed = new Set([
      "application/pdf", "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.oasis.opendocument.text", "application/rtf", "text/rtf", "text/plain", "text/csv",
      "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "application/zip", "application/x-zip-compressed",
    ]);
    if (allowed.has(file.mimetype)) callback(null, true);
    else callback(new HttpError(400, "Choose a PDF, Word, Excel, PowerPoint, text, or ZIP file."));
  },
});
const parseAssignmentUpload: RequestHandler = (req, res, next) => {
  assignmentFileUpload.single("attachment")(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError) {
      return next(new HttpError(error.code === "LIMIT_FILE_SIZE" ? 413 : 400, error.code === "LIMIT_FILE_SIZE" ? "Assignment files must be 25 MB or smaller." : "Upload one file at a time."));
    }
    return next(error);
  });
};

router.post("/assignments/attachment", adminOnly, parseAssignmentUpload, assignmentsController.uploadAssignmentAttachment);

router.get(
  "/batches/:batchId/assignments",
  authenticated,
  validateRequest(batchIdParamsSchema, "params"),
  assignmentsController.listAssignments,
);
router.post(
  "/batches/:batchId/assignments",
  adminOnly,
  validateRequest(batchIdParamsSchema, "params"),
  validateRequest(createBatchAssignmentValidationSchema),
  assignmentsController.createAssignment,
);

router.get(
  "/assignments",
  authenticated,
  validateRequest(listAssignmentsQuerySchema, "query"),
  assignmentsController.listAssignments,
);
router.post(
  "/assignments",
  adminOnly,
  validateRequest(createAssignmentValidationSchema),
  assignmentsController.createAssignment,
);
router.get(
  "/assignments/:id",
  authenticated,
  validateRequest(assignmentIdParamsSchema, "params"),
  assignmentsController.getAssignment,
);
router.patch(
  "/assignments/:id",
  adminOnly,
  validateRequest(assignmentIdParamsSchema, "params"),
  validateRequest(updateAssignmentValidationSchema),
  assignmentsController.updateAssignment,
);
router.delete(
  "/assignments/:id",
  adminOnly,
  validateRequest(assignmentIdParamsSchema, "params"),
  assignmentsController.deleteAssignment,
);

router.get(
  "/assignments/:assignmentId/submissions",
  adminOnly,
  validateRequest(assignmentSubmissionsParamsSchema, "params"),
  assignmentsController.listSubmissionsForAssignment,
);
router.post(
  "/assignments/:assignmentId/submissions",
  studentOnly,
  validateRequest(assignmentSubmissionsParamsSchema, "params"),
  validateRequest(submitAssignmentValidationSchema),
  assignmentsController.submitAssignment,
);
router.get(
  "/submissions/me",
  studentOnly,
  assignmentsController.listMySubmissions,
);
router.patch(
  "/submissions/:id",
  adminOnly,
  validateRequest(assignmentIdParamsSchema, "params"),
  validateRequest(reviewSubmissionValidationSchema),
  assignmentsController.reviewSubmission,
);

export default router;
