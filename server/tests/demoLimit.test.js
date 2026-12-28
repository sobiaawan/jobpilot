import { expect, test } from "@jest/globals";
import express from "express";
import request from "supertest";
import { limitNewDemos } from "../src/middleware/limitNewDemos.js";

test("one internet connection can open 10 demos in an hour, and failed tries don't count", async () => {
  const statuses = [500, 503, ...Array(10).fill(201)];
  const pretendApp = express().post("/", limitNewDemos, (req, res) =>
    res.sendStatus(statuses.shift()),
  );
  const openDemo = () => request(pretendApp).post("/");

  for (const expected of [...statuses]) {
    const { status } = await openDemo();
    expect(status).toBe(expected);
  }

  const { status, body } = await openDemo();
  expect([status, body]).toEqual([
    429,
    {
      error:
        "Too many demos were opened from your internet connection. Please try again in an hour, or create a free account.",
    },
  ]);
});
