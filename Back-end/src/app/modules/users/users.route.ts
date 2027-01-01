import { RequestHandler, Router } from "express";
import multer from "multer";
import { UserRole } from "../../../generated/prisma/enums";
import { auth } from "../../middleware/auth";
import { validateRequest } from "../../middleware/validateRequest";
import { usersController } from "./users.controller";
import { studentProfileValidationSchema, userIdParamsSchema } from "./users.validation";
import { HttpError } from "../../utils/httpError";

const router = Router();
const adminOnly = auth(UserRole.ADMIN);
const studentOnly = auth(UserRole.STUDENT);
const avatarUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (["image/jpeg", "image/png", "image/webp"].includes(file.mimetype)) {
      callback(null, true);
      return;
    }
    callback(new HttpError(400, "Choose a JPG, PNG, or WebP image."));
  },
});
const parseAvatarUpload: RequestHandler = (req, res, next) => {
  avatarUpload.single("avatar")(req, res, (error) => {
    if (!error) {
      next();
      return;
    }
    if (error instanceof multer.MulterError) {
      const tooLarge = error.code === "LIMIT_FILE_SIZE";
      next(new HttpError(tooLarge ? 413 : 400, tooLarge ? "Profile photo must be 5 MB or smaller." : "Upload one profile photo at a time."));
      return;
    }
    next(error);
  });
};

router.get("/profile/me", studentOnly, usersController.getMyStudentProfile);
router.put(
  "/profile/me",
  studentOnly,
  validateRequest(studentProfileValidationSchema),
  usersController.upsertMyStudentProfile,
);
router.post(
  "/profile/avatar",
  studentOnly,
  parseAvatarUpload,
  usersController.updateMyAvatar,
);
router.delete(
  "/:id",
  adminOnly,
  validateRequest(userIdParamsSchema, "params"),
  usersController.deactivateStudent,
);

export default router;
