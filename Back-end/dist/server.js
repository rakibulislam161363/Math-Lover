import {
  app_default,
  config_default,
  prisma,
  redisClient,
  transporter
} from "./chunk-5YKT3XVR.js";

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
