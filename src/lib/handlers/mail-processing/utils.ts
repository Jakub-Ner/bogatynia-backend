import mammoth from 'mammoth';

const ENCODING_BASE64 = "base64";

interface EmailAttachment {
  ContentType: string;
  Content: string;
  Name?: string;
}

function convertPlainTextToMarkdown(text: string): string {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .join("\n\n");
}

export async function extractTextFromWordDocument(attachment: EmailAttachment): Promise<string> {
  const content = attachment.Content;
  const buffer = Buffer.from(content, ENCODING_BASE64);

  console.log("Buffer length:", buffer.length);
  try {
    const result = await mammoth.convertToHtml({ buffer });
    return convertPlainTextToMarkdown(result.value);
  } catch (error) {
    console.error("Error extracting text from Word document:", error);
    throw error;
  }
}

export interface ExtractedWordImage {
  buffer: Buffer;
  contentType: string;
}

export interface ExtractedWordContent {
  text: string;
  image?: ExtractedWordImage;
}

export async function extractTextAndImageFromWordDocument(
  attachment: EmailAttachment,
): Promise<ExtractedWordContent> {
  const buffer = Buffer.from(attachment.Content, ENCODING_BASE64);

  console.log("Buffer length:", buffer.length);
  try {
    const images: ExtractedWordImage[] = [];

    await mammoth.convertToHtml(
      { buffer },
      {
        convertImage: mammoth.images.imgElement(async (image) => {
          const imageBuffer = Buffer.from(await image.readAsArrayBuffer());
          images.push({
            buffer: imageBuffer,
            contentType: image.contentType,
          });
          return { src: "" };
        }),
      },
    );

    const result = await mammoth.extractRawText({ buffer });
    const text = result.value.trim();

    // If the document contains multiple images, use the largest one as the main image.
    const image = images.sort((a, b) => b.buffer.length - a.buffer.length)[0];

    return { text, image };
  } catch (error) {
    console.error("Error extracting text and image from Word document:", error);
    throw error;
  }
}

export function findWordDocuments(attachments: EmailAttachment[]): EmailAttachment[] {
  const MS_WORD_CONTENT_TYPE = "application/msword";
  const DOCX_CONTENT_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  return (
    attachments.filter(
      (attachment) =>
        attachment.ContentType === MS_WORD_CONTENT_TYPE ||
        attachment.ContentType === DOCX_CONTENT_TYPE,
    )
  );
}
