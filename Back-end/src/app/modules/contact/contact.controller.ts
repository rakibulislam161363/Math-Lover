import { Request, Response } from "express";
import httpStatus from "http-status";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { sendContactMessage } from "./contact.service";

const submitContactMessage = catchAsync(
  async (req: Request, res: Response) => {
    await sendContactMessage(req.body);

    sendResponse(res, {
      success: true,
      statusCode: httpStatus.ACCEPTED,
      message: "Your message has been sent.",
      data: { submitted: true },
    });
  },
);

export const contactController = { submitContactMessage };
