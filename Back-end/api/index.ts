import type { Request, Response } from "express";
import app from "../src/app";
import { prisma } from "../src/app/lib/prisma";
import { redisClient } from "../src/app/lib/redis";
import { transporter } from "../src/app/lib/nodemailer";

let initialization: Promise<void> | undefined;

async function initializeServices() {
  await prisma.$connect();

  if (!redisClient.isReady) {
    await redisClient.connect();
  }

  await transporter.verify();
}

export default async function handler(req: Request, res: Response) {
  if (!initialization) {
    initialization = initializeServices().catch((error: unknown) => {
      initialization = undefined;
      throw error;
    });
  }

  try {
    await initialization;
  } catch (error) {
    console.error("Error initializing API services:", error);
    return res.status(503).json({ message: "Service temporarily unavailable" });
  }

  return app(req, res);
}
