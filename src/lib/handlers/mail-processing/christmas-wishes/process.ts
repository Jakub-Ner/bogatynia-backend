import { formatChristmasWishesWithAI } from "../../../ai/christmas-wishes";
import { saveToBlob } from "../../../storage/blobStorage";
import { extractTextAndImageFromWordDocument } from "../utils";

interface EmailAttachment {
  ContentType: string;
  Content: string;
  Name?: string;
}

function getImageExtension(contentType: string): string {
  const normalized = contentType.toLowerCase();
  if (normalized.includes("jpeg") || normalized.includes("jpg")) return "jpg";
  if (normalized.includes("png")) return "png";
  if (normalized.includes("gif")) return "gif";
  if (normalized.includes("webp")) return "webp";
  if (normalized.includes("svg")) return "svg";
  const subtype = normalized.split("/")[1]?.replace(/[^a-z0-9]/g, "");
  return subtype || "png";
}

function parseChristmasWishesMetadata(imageUrl?: string): string {
  const date = new Date().toISOString().split("T")[0];
  const imageLine = imageUrl ? `image: "${imageUrl}"\n` : "";
  return `---
title: "Życzenia Bożonarodzeniowe"
date: ${date}
${imageLine}draft: false
---

`;
}

export async function processChristmasWishesAttachment(
  wordDocument: EmailAttachment,
): Promise<void> {
  const { text: rawText, image } =
    await extractTextAndImageFromWordDocument(wordDocument);
  console.log("Raw extracted text length:", rawText.length);

  let formattedMarkdown = await formatChristmasWishesWithAI(rawText);

  let imageUrl: string | undefined;
  if (image) {
    const extension = getImageExtension(image.contentType);
    const imageFilename = `christmas-wishes/image.${extension}`;
    imageUrl = await saveToBlob(image.buffer, imageFilename, {
      contentType: image.contentType,
    });
    console.log(`Image saved to Vercel Blob: ${imageUrl}`);
  } else {
    console.log("No image found in Christmas wishes document");
  }

  formattedMarkdown = parseChristmasWishesMetadata(imageUrl) + formattedMarkdown;

  const title = "christmas-wishes/christmas-wishes.md";
  const blobUrl = await saveToBlob(formattedMarkdown, title);
  console.log(`Markdown saved to Vercel Blob: ${blobUrl}`);
}
