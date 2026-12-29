import { findWordDocuments } from "./mail-processing/utils";
import { processAnnouncementsAttachment } from "./mail-processing/announcements/process";
import { processPopeIntentionsAttachment } from "./mail-processing/pope-intentions/process";
import { processWypominkiAttachment } from "./mail-processing/wypominki/process";
import { processPlanKoledyAttachment } from "./mail-processing/plan-koledy/process";
import { processChristmasWishesAttachment } from "./mail-processing/christmas-wishes/process";

interface EmailAttachment {
  ContentType: string;
  Content: string;
  Name?: string;
}

interface EmailData {
  From?: string;
  Subject?: string;
  Attachments?: EmailAttachment[];
}

function normalizeFilename(filename: string): string {
  return filename
    .toLowerCase()
    .replace(/ł/g, "l")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export default async function userMailHandler(
  emailData: EmailData,
): Promise<void> {
  const attachments = emailData.Attachments || [];

  const wordDocuments = findWordDocuments(attachments);
  if (!wordDocuments || wordDocuments.length === 0) {
    console.log("No Word document found in attachments");
    return;
  }

  const promises = [];
  const subject = emailData.Subject || "";
  for (const doc of wordDocuments) {
    if (!doc.Name) {
      console.log("Attachment has no name, skipping");
      continue;
    }
    const filename = doc.Name.toLowerCase();
    const normalizedFilename = normalizeFilename(doc.Name);
    if (filename.includes("ogłoszenia")) {
      promises.push(processAnnouncementsAttachment(doc, subject));
      continue;
    }
    if (/intencj.*papiesk/.test(normalizedFilename)) {
      promises.push(processPopeIntentionsAttachment(doc, subject));
      continue;
    }
    if (normalizedFilename.includes("wypominki") || normalizedFilename.includes("wypominek")) {
      promises.push(processWypominkiAttachment(doc));
      continue;
    }
    // Plan kolędy - filename may change each year (e.g. "kolęda do internetu"),
    // so match any Polish form of "kolęda"/"kolędy" regardless of diacritics.
    if (normalizedFilename.includes("koled")) {
      promises.push(processPlanKoledyAttachment(doc));
      continue;
    }
    if (
      normalizedFilename.includes("zyczen") ||
      normalizedFilename.includes("swiateczn") ||
      normalizedFilename.includes("narodzen") ||
      normalizedFilename.includes("christmas")
    ) {
      promises.push(processChristmasWishesAttachment(doc));
      continue;
    }
  }
  await Promise.all(promises);
}

export { userMailHandler };
