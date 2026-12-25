import { PasswordException, PDFParse } from "pdf-parse";
import { UserError } from "./userError.js";

const MAX_PAGES = 20;

// Real PDF files have "%PDF-" near the start, whatever the file is called
function isPdf(fileBuffer) {
  return fileBuffer.subarray(0, 1024).includes("%PDF-");
}

async function readPages(fileBuffer) {
  const parser = new PDFParse({ data: new Uint8Array(fileBuffer) });

  try {
    // An empty pageJoiner stops the library adding "-- 1 of 2 --" lines
    return await parser.getText({ first: MAX_PAGES, pageJoiner: "" });
  } catch (error) {
    if (error instanceof PasswordException) {
      throw new UserError(
        422,
        "This PDF is password-protected. Please upload one without a password.",
      );
    }
    console.warn("Could not read a PDF:", error.message);
    throw new UserError(422, "This PDF could not be read. It may be damaged.");
  } finally {
    await parser.destroy(); // free the memory
  }
}

export async function extractPdfText(fileBuffer) {
  if (!isPdf(fileBuffer)) {
    throw new UserError(400, "This file is not a PDF");
  }

  const result = await readPages(fileBuffer);
  if (result.total > MAX_PAGES) {
    throw new UserError(422, `This PDF is too long. The limit is ${MAX_PAGES} pages.`);
  }

  // PostgreSQL cannot store the "null" character, so remove it
  const text = result.text.replaceAll("\0", "").trim();
  if (!text) {
    throw new UserError(
      422,
      "No text found. Scanned PDFs are pictures, so please upload a PDF with real text.",
    );
  }
  return text;
}
