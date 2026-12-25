import multer from "multer";
import { UserError } from "../lib/userError.js";

const MAX_FILE_MB = 5;

// Keep the file in memory only. We never save the PDF itself.
const receiveFile = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_MB * 1024 * 1024, files: 1 },
  defParamCharset: "utf8", // read file names with accents correctly
}).single("resume");

function toUserError(error) {
  if (error.code === "LIMIT_FILE_SIZE") {
    return new UserError(413, `The file is too big. The limit is ${MAX_FILE_MB} MB.`);
  }
  if (error instanceof multer.MulterError) {
    return new UserError(400, "Please upload one PDF file");
  }
  return error;
}

// Puts the uploaded file in req.file
export function uploadPdf(req, res, next) {
  receiveFile(req, res, (error) => {
    if (error) return next(toUserError(error));
    if (!req.file) return next(new UserError(400, "Please choose a PDF file"));
    next();
  });
}
