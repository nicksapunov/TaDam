import { readFileSync } from "fs";
import { join } from "path";
import { Aphorism } from "./models/aphorism.model.js";

const seedPath = join(__dirname, "../seed/aphorisms.json");
const seedData: string[] = JSON.parse(readFileSync(seedPath, "utf-8"));

export async function runSeed(): Promise<void> {
  const count = await Aphorism.countDocuments();
  if (count > 0) {
    console.log(`Database already has ${count} aphorisms, skipping seed.`);
    return;
  }

  const docs = seedData.map((text) => ({ text }));
  await Aphorism.insertMany(docs);
  console.log(`Seeded ${docs.length} aphorisms.`);
}
