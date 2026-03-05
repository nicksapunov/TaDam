import "dotenv/config";

export const config = {
  port: parseInt(process.env.PORT ?? "3001", 10),
  mongodbUri: process.env.MONGODB_URI ?? "mongodb://localhost:27017/aphorismdb",
  corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:3000",
  seedOnStartup: process.env.SEED_ON_STARTUP === "true",
  isProduction: process.env.NODE_ENV === "production",
};
