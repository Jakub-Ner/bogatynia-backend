import { formatPlanKoledyWithAI } from "../../../ai/plan-koledy";
import { saveToBlob } from "../../../storage/blobStorage";
import { extractTextFromWordDocument } from "../utils";

interface EmailAttachment {
  ContentType: string;
  Content: string;
  Name?: string;
}

function parsePlanKoledyMetadata(): string {
  const date = new Date().toISOString().split("T")[0];
  return `---
title: "Plan Kolędy"
date: ${date}
featured: true
draft: false
---

`;
}

export async function processPlanKoledyAttachment(
  wordDocument: EmailAttachment,
): Promise<void> {
  const rawText = await extractTextFromWordDocument(wordDocument);
  console.log("Raw extracted text length:", rawText.length);

  let formattedMarkdown = await formatPlanKoledyWithAI(rawText);
  formattedMarkdown = parsePlanKoledyMetadata() + formattedMarkdown;

  const year = new Date().getFullYear();
  const title = `plan-koledy/${year}.md`;
  const blobUrl = await saveToBlob(formattedMarkdown, title);
  console.log(`Markdown saved to Vercel Blob: ${blobUrl}`);
}
