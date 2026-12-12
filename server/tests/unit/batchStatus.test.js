import { test } from "node:test";
import assert from "node:assert/strict";
import { describeBatch, summarize } from "../../src/services/batchStatus.js";
import { addDays, parseDateOnly } from "../../src/utils/dates.js";

const today = parseDateOnly("2026-01-01");
const WINDOW = 90;

// Builds a batch that has `daysLeft` days remaining to be returned
function batchWith(daysLeft, extra = {}) {
  return {
    expiryDate: addDays(today, daysLeft + WINDOW),
    quantity: 10,
    unitCost: 5,
    status: "active",
    ...extra,
  };
}

const cases = [
  [-1, "window_missed"],
  [0, "return_now"],
  [15, "return_now"],
  [16, "upcoming"],
  [45, "upcoming"],
  [46, "safe"],
];

for (const [daysLeft, expected] of cases) {
  test(`${daysLeft} days left to return is ${expected}`, () => {
    const result = describeBatch(batchWith(daysLeft), WINDOW, today);
    assert.equal(result.currentStatus, expected);
    assert.equal(result.daysLeftToReturn, daysLeft);
  });
}

test("a batch is not expired on its expiry day, but is the day after", () => {
  const onDay = describeBatch(batchWith(-WINDOW), WINDOW, today);
  const dayAfter = describeBatch(batchWith(-WINDOW - 1), WINDOW, today);
  assert.equal(onDay.currentStatus, "window_missed");
  assert.equal(dayAfter.currentStatus, "expired");
});

test("a returned batch stays returned even after expiry", () => {
  const batch = batchWith(-200, { status: "returned" });
  assert.equal(describeBatch(batch, WINDOW, today).currentStatus, "returned");
});

test("summary counts batches and adds up their value", () => {
  const described = [batchWith(5), batchWith(10)].map((b) =>
    describeBatch(b, WINDOW, today)
  );
  assert.deepEqual(summarize(described).return_now, { count: 2, value: 100 });
  assert.deepEqual(summarize(described).safe, { count: 0, value: 0 });
});

test("partly returned stock only counts the units still in the shop", () => {
  const batch = batchWith(10, { quantity: 10, unitCost: 5, returnedQuantity: 4 });
  const result = describeBatch(batch, WINDOW, today);
  assert.equal(result.remainingQuantity, 6);
  assert.equal(result.value, 30);
  assert.equal(result.currentStatus, "return_now");
});

test("a batch with no returnedQuantity field behaves as before", () => {
  const result = describeBatch(batchWith(10), WINDOW, today);
  assert.equal(result.remainingQuantity, 10);
  assert.equal(result.value, 50);
});