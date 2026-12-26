import { describe, expect, test } from "@jest/globals";
import { getAppliedDateChange } from "../src/lib/appliedDate.js";

const today = "2026-12-26";
const typed = "2026-12-01";

const saved = { status: "SAVED", appliedAt: null, isAppliedAtAutomatic: false };
const filledIn = { status: "APPLIED", appliedAt: today, isAppliedAtAutomatic: true };
const typedIn = { status: "APPLIED", appliedAt: typed, isAppliedAtAutomatic: false };

const change = (current, wanted) => getAppliedDateChange(current, wanted, today);

describe("the day you applied", () => {
  test.each(["APPLIED", "INTERVIEW", "OFFER", "REJECTED"])(
    "is filled in when a saved job moves to %s",
    (status) => {
      expect(change(saved, { status })).toEqual({ appliedAt: today, isAppliedAtAutomatic: true });
    },
  );

  test("is cleared when the job goes back to Saved, if we filled it in", () => {
    const cleared = { appliedAt: null, isAppliedAtAutomatic: false };
    expect(change(filledIn, { status: "SAVED" })).toEqual(cleared);
    expect(change({ ...filledIn, status: "REJECTED" }, { status: "SAVED" })).toEqual(cleared);
  });

  test("is never cleared if the user typed it", () => {
    expect(change(typedIn, { status: "SAVED" })).toEqual({});
  });

  test("stays the same when a typed day comes back from Saved", () => {
    expect(change({ ...typedIn, status: "SAVED" }, { status: "INTERVIEW" })).toEqual({});
  });

  test("stays the same between the other statuses", () => {
    expect(change(filledIn, { status: "INTERVIEW" })).toEqual({});
    expect(change({ ...typedIn, appliedAt: null }, { status: "OFFER" })).toEqual({});
  });

  test("stays the same when only the notes change", () => {
    expect(change(filledIn, { notes: "Call on Monday" })).toEqual({});
    expect(change(saved, { notes: "Call on Monday" })).toEqual({});
  });

  test("is what the user types, also together with a new status", () => {
    const byUser = (appliedAt) => ({ appliedAt, isAppliedAtAutomatic: false });
    expect(change(saved, { status: "APPLIED", appliedAt: typed })).toEqual(byUser(typed));
    expect(change(filledIn, { status: "SAVED", appliedAt: typed })).toEqual(byUser(typed));
    expect(change(filledIn, { appliedAt: null })).toEqual(byUser(null));
  });
});
