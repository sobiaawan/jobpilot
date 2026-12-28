import { readFile } from "node:fs/promises";
import { afterAll, expect, jest, test } from "@jest/globals";
import request from "supertest";
import { app } from "../src/app.js";
import { createUserWithResume, send } from "./api.js";
import { createEmptyPdf } from "./emptyPdf.js";
import { createLoggedInUser, deleteTestUsers } from "./testUsers.js";

afterAll(deleteTestUsers);

const PATH = "/api/resume";
const MAX_BYTES = 5 * 1024 * 1024;

const getResume = async (user) => (await send(user, "get", PATH)).body.resume;

const upload = (user, file, fileName = "resume.pdf") =>
  request(app)
    .put(PATH)
    .set("Authorization", `Bearer ${user.token}`)
    .attach("resume", file, fileName);

test("a PDF is saved as text, and only its owner can see it", async () => {
  const [user, other] = await Promise.all([createLoggedInUser(), createLoggedInUser()]);
  const file = await readFile(new URL("./fixtures/wrapped-bullets.pdf", import.meta.url));

  const { status, body } = await upload(user, file, "Résumé für Sam.pdf");
  expect(status).toBe(200);
  expect(body.resume).toEqual({
    fileName: "Résumé für Sam.pdf",
    text: expect.stringContaining("Put the API in a container with Docker"),
    updatedAt: expect.any(String),
  });
  expect(await getResume(user)).toEqual(body.resume);

  expect(await getResume(other)).toBe(null);
  const withoutLogin = await Promise.all([request(app).get(PATH), request(app).put(PATH)]);
  expect(withoutLogin.map((reply) => reply.status)).toEqual([401, 401]);
});

test("a file that can't be used gets a clear message, and the old resume stays", async () => {
  jest.spyOn(console, "warn").mockImplementation(() => {});
  const user = await createUserWithResume();
  const oldResume = await getResume(user);

  const cases = [
    [Buffer.from("My resume"), 400, "This file is not a PDF"],
    [Buffer.from("%PDF-1.4"), 422, "This PDF could not be read. It may be damaged."],
    [
      createEmptyPdf({ isLocked: true }),
      422,
      "This PDF is password-protected. Please upload one without a password.",
    ],
    [
      createEmptyPdf(),
      422,
      "No text found. Scanned PDFs are pictures, so please upload a PDF with real text.",
    ],
    [createEmptyPdf({ pageCount: 21 }), 422, "This PDF is too long. The limit is 20 pages."],
    [Buffer.alloc(MAX_BYTES + 1, "%PDF-"), 413, "The file is too big. The limit is 5 MB."],
  ];
  for (const [file, expectedStatus, error] of cases) {
    const { status, body } = await upload(user, file);
    expect([status, body]).toEqual([expectedStatus, { error }]);
  }
  const withoutFile = await send(user, "put", PATH);
  expect([withoutFile.status, withoutFile.body]).toEqual([
    400,
    { error: "Please choose a PDF file" },
  ]);

  expect(await getResume(user)).toEqual(oldResume);
});
