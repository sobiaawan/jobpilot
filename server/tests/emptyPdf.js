const KEY = `<${"00".repeat(32)}>`;
const LOCK = `/ID [<00> <00>] /Encrypt <</Filter /Standard /V 1 /R 2 /P -4 /O ${KEY} /U ${KEY}>>`;

// A small PDF without any text, like a scanned resume. If it is locked, it needs a password.
export function createEmptyPdf({ pageCount = 1, isLocked = false } = {}) {
  const pageIds = Array.from({ length: pageCount }, (_, index) => index + 3);
  const pageList = pageIds.map((id) => `${id} 0 R`).join(" ");
  const lines = [
    "%PDF-1.4",
    "1 0 obj <</Type /Catalog /Pages 2 0 R>> endobj",
    `2 0 obj <</Type /Pages /Count ${pageCount} /Kids [${pageList}]>> endobj`,
    ...pageIds.map((id) => `${id} 0 obj <</Type /Page /Parent 2 0 R /MediaBox [0 0 9 9]>> endobj`),
    `trailer <</Root 1 0 R ${isLocked ? LOCK : ""}>>`,
  ];
  return Buffer.from(lines.join("\n"));
}
