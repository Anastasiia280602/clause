/**
 * Golden dataset test runner.
 * Requires a running server and OpenAI API key.
 *
 * Usage: tsx tests/golden/run-golden.ts
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

interface Question {
  id: string;
  question: string;
  category: string;
  answer: string;
}

interface Document {
  id: string;
  file: string;
  type: string;
  questions: Question[];
}

interface Dataset {
  version: string;
  documents: Document[];
}

interface Result {
  documentId: string;
  questionId: string;
  question: string;
  expectedAnswer: string;
  actualAnswer: string;
  category: string;
}

const BASE_URL = process.env["API_BASE_URL"] ?? "http://localhost:3001";
const GOLDEN_PATH = resolve(import.meta.dirname, "../../../golden");

async function uploadDocument(filePath: string): Promise<string> {
  const fileBuffer = readFileSync(filePath);
  const formData = new FormData();
  formData.append("file", new Blob([fileBuffer]), filePath.split("/").pop()!);

  const res = await fetch(`${BASE_URL}/api/sessions`, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    throw new Error(`Upload failed (${res.status}): ${await res.text()}`);
  }

  const data = (await res.json()) as { sessionId: string };
  return data.sessionId;
}

async function askQuestion(sessionId: string, question: string): Promise<string> {
  const res = await fetch(`${BASE_URL}/api/sessions/${sessionId}/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content: question }),
  });

  if (!res.ok) {
    throw new Error(`Message failed (${res.status}): ${await res.text()}`);
  }

  // Read SSE stream
  const text = await res.text();
  let answer = "";
  for (const line of text.split("\n")) {
    if (line.startsWith("data: ")) {
      try {
        const data = JSON.parse(line.slice(6));
        if (data.delta) answer += data.delta;
      } catch {
        // skip non-JSON lines
      }
    }
  }
  return answer;
}

async function main() {
  const datasetRaw = readFileSync(resolve(GOLDEN_PATH, "dataset.json"), "utf-8");
  const dataset: Dataset = JSON.parse(datasetRaw);

  const results: Result[] = [];

  for (const doc of dataset.documents) {
    const filePath = resolve(GOLDEN_PATH, doc.file);
    console.error(`Uploading: ${doc.id} (${doc.type})`);

    let sessionId: string;
    try {
      sessionId = await uploadDocument(filePath);
    } catch (err) {
      console.error(`  Failed to upload ${doc.id}: ${err}`);
      continue;
    }

    for (const q of doc.questions) {
      console.error(`  Question: ${q.id}`);
      try {
        const answer = await askQuestion(sessionId, q.question);
        results.push({
          documentId: doc.id,
          questionId: q.id,
          question: q.question,
          expectedAnswer: q.answer,
          actualAnswer: answer,
          category: q.category,
        });
      } catch (err) {
        console.error(`    Failed: ${err}`);
        results.push({
          documentId: doc.id,
          questionId: q.id,
          question: q.question,
          expectedAnswer: q.answer,
          actualAnswer: `ERROR: ${err}`,
          category: q.category,
        });
      }
    }
  }

  console.log(JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
