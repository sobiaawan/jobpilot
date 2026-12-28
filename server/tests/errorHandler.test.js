import { afterAll, expect, jest, test } from "@jest/globals";
import request from "supertest";
import { app } from "../src/app.js";
import { send } from "./api.js";
import { pretendDrops } from "./pretendDrops.js";
import { createLoggedInUser, deleteTestUsers } from "./testUsers.js";

afterAll(deleteTestUsers);

test("after an unexpected error, the user never sees the details", async () => {
  const terminal = jest.spyOn(console, "error").mockImplementation(() => {});
  const user = await createLoggedInUser();
  pretendDrops.before(/^SELECT .*"Application"/);

  const { status, body } = await send(user, "get", "/api/applications");
  expect(pretendDrops.areUsed()).toBe(true);
  expect([status, body]).toEqual([500, { error: "Something went wrong. Please try again." }]);
  expect(terminal).toHaveBeenCalledWith(expect.any(Error)); // the details are only here
});

test("a request that the server can't read gets a simple answer", async () => {
  const { status, body } = await request(app)
    .post("/api/auth/login")
    .set("Content-Type", "application/json")
    .send('{ "email": ');
  expect([status, body]).toEqual([400, { error: "Invalid request" }]);
});
