import { readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const files = readdirSync(path.join(process.cwd(), "public", "comics"))
  .filter((fileName) => /^\d+\.webp$/.test(fileName))
  .sort((left, right) => Number(left.split(".")[0]) - Number(right.split(".")[0]));
const numbers = files.map((fileName) => Number(fileName.split(".")[0]));
const missing = [];

for (let number = 1; number <= Math.max(...numbers); number += 1) {
  if (!numbers.includes(number)) missing.push(number);
}

if (missing.length > 0) {
  throw new Error(`漫画ファイルが欠番です: ${missing.map((number) => `${number}.webp`).join(", ")}`);
}

writeFileSync(path.join(process.cwd(), "lib", "comic-manifest.json"), `${JSON.stringify(files, null, 2)}\n`);
