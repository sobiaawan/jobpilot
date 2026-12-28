import { randomUUID } from "node:crypto";
import { afterAll, expect, test } from "@jest/globals";
import jwt from "jsonwebtoken";
import request from "supertest";
import { app } from "../src/app.js";
import { prisma } from "../src/db.js";
import { send } from "./api.js";
import { createLoggedInUser, deleteAfterTests, deleteTestUsers } from "./testUsers.js";

afterAll(deleteTestUsers);

const PASSWORD = "a-long-password";
const createEmail = () => `test-${randomUUID()}@example.com`;
const getAnswer = ({ status, body }) => [status, body];

async function register(changes) {
  const details = { name: "Sam Sample", email: createEmail(), password: PASSWORD, ...changes };
  const reply = await request(app).post("/api/auth/register").send(details);
  if (reply.body.user) deleteAfterTests(reply.body.user.id);
  return reply;
}

const login = (email, password) =>
  request(app).post("/api/auth/login").send({ email, password });

test.concurrent("a new user can log in, and the password never leaves the server", async () => {
  const email = createEmail();
  const user = { id: expect.any(String), name: "Sam Sample", email, isDemo: false };
  const registered = await register({ email });
  expect(getAnswer(registered)).toEqual([201, { token: expect.any(String), user }]);

  const loggedIn = await login(email, PASSWORD);
  expect(getAnswer(loggedIn)).toEqual([200, { token: expect.any(String), user }]);
  expect(getAnswer(await send(loggedIn.body, "get", "/api/auth/me"))).toEqual([200, { user }]);

  // The database only has a bcrypt hash with 12 rounds. Nobody can read the password from it.
  const { passwordHash } = await prisma.user.findUnique({ where: { email } });
  expect(passwordHash).toMatch(/^\$2[aby]\$12\$/);
});

test.concurrent("a wrong password and an unknown email get the same answer", async () => {
  const email = createEmail();
  await register({ email });

  const replies = [await login(email, "a-wrong-password"), await login(createEmail(), PASSWORD)];
  const refused = [401, { error: "Invalid email or password" }];
  expect(replies.map(getAnswer)).toEqual([refused, refused]);
});

test.concurrent("an email has only one account, also with capital letters and spaces", async () => {
  const email = createEmail();
  const sameEmail = `  ${email.toUpperCase()} `;
  await register({ email });

  const second = await register({ email: sameEmail, password: "another-password" });
  expect(getAnswer(second)).toEqual([409, { error: "An account with this email already exists" }]);

  // The first account is still the same
  expect((await login(sameEmail, PASSWORD)).status).toBe(200);
  expect((await login(email, "another-password")).status).toBe(401);
});

test.concurrent("a registration with wrong input says what is wrong", async () => {
  const cases = [
    [{ name: "  " }, "Name is required"],
    [{ email: "sam.example.com" }, "Enter a valid email address"],
    [{ password: "1234567" }, "Password must be at least 8 characters"],
    [{ password: "ä".repeat(37) }, "Password is too long"], // 74 bytes, but bcrypt reads only 72
  ];
  const replies = await Promise.all(cases.map(([changes]) => register(changes)));
  expect(replies.map(getAnswer)).toEqual(cases.map(([, error]) => [400, { error }]));
});

test.concurrent("a login that is fake, changed or too old is refused", async () => {
  const [user, other] = await Promise.all([createLoggedInUser(), createLoggedInUser()]);
  const [header, , signature] = user.token.split(".");
  const [, contentOfOther] = other.token.split(".");
  const options = { subject: user.id };

  const refusedTokens = [
    jwt.sign({}, "a-guessed-key", options),
    jwt.sign({}, "", { ...options, algorithm: "none" }),
    [header, contentOfOther, signature].join("."), // the user tries to become somebody else
    jwt.sign({}, process.env.JWT_SECRET, { ...options, expiresIn: -1 }),
  ];
  for (const token of refusedTokens) {
    const reply = await send({ token }, "get", "/api/auth/me");
    expect(getAnswer(reply)).toEqual([401, { error: "Please log in to continue" }]);
  }

  expect((await send(user, "get", "/api/auth/me")).status).toBe(200);
  const { iat, exp } = jwt.decode(user.token);
  expect(exp - iat).toBe(7 * 24 * 60 * 60); // a login ends after 7 days
});
