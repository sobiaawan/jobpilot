import { beforeEach, expect, jest, test } from "@jest/globals";
import { retryDatabase, retryTimes } from "../src/lib/retryDatabase.js";
import { UserError } from "../src/lib/userError.js";

retryTimes.delays = [1, 1, 1, 1];

const createError = (properties) => Object.assign(new Error("Failed"), properties);

beforeEach(() => {
  jest.restoreAllMocks();
  jest.spyOn(console, "warn").mockImplementation(() => {});
  jest.spyOn(console, "error").mockImplementation(() => {});
});

test.each([
  ["a closed connection", {}],
  ["no internet", { code: "ENOTFOUND" }],
  ["a server that can't be reached", { code: "P1001" }],
  ["a lost transaction", { code: "P2028" }],
])("tries again after %s", async (name, properties) => {
  const command = jest.fn().mockRejectedValueOnce(createError(properties)).mockResolvedValue("ok");
  await expect(retryDatabase(command)).resolves.toBe("ok");
  expect(command).toHaveBeenCalledTimes(2);
});

test("gives up after five tries, with a message for the user", async () => {
  const command = jest.fn().mockRejectedValue(createError({}));
  await expect(retryDatabase(command)).rejects.toMatchObject({ status: 503 });
  expect(command).toHaveBeenCalledTimes(5);
});

test.each([
  ["our own message", new UserError(429, "You have used your 10 checks for today.")],
  ["a command that the database refused", createError({ code: "P2003" })],
  ["a mistake in our code", createError({ name: "PrismaClientValidationError" })],
])("doesn't try again after %s", async (name, error) => {
  const command = jest.fn().mockRejectedValue(error);
  await expect(retryDatabase(command)).rejects.toBe(error);
  expect(command).toHaveBeenCalledTimes(1);
});
