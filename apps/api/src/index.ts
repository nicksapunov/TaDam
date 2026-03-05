import mongoose from "mongoose";
import { app } from "./app.js";
import { config } from "./config.js";
import { runSeed } from "./seed.js";

async function main() {
  await mongoose.connect(config.mongodbUri);
  console.log("Connected to MongoDB");

  if (config.seedOnStartup) {
    await runSeed();
  }

  app.listen(config.port, () => {
    console.log(`API server listening on port ${config.port}`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
