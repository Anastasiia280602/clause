import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));

// В dev (tsx): src/agent/prompts/ → src/agent/prompts/system.md
// В build (tsc): dist/agent/prompts/ → src/agent/prompts/system.md
const promptPath = __dirname.includes("dist")
  ? resolve(__dirname, "../../../src/agent/prompts/system.md")
  : resolve(__dirname, "system.md");

export const SYSTEM_PROMPT = readFileSync(promptPath, "utf-8");
