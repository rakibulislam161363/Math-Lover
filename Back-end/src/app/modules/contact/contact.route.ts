import { Router } from "express";
import { validateRequest } from "../../middleware/validateRequest";
import { contactController } from "./contact.controller";
import { contactMessageValidationSchema } from "./contact.validation";

const router = Router();

router.post(
  "/contact",
  validateRequest(contactMessageValidationSchema),
  contactController.submitContactMessage,
);

export default router;
