// Business rules only, with no database code, so they are easy to test
import { addDays, daysBetween, todayDateOnly } from "../utils/dates.js";

export const RETURN_NOW_DAYS = 15;
export const UPCOMING_DAYS = 45;

export const STATUSES = [
  "return_now",
  "upcoming",
  "window_missed",
  "expired",
  "safe",
  "returned",
];

// The first matching rule wins
function pickStatus(batch, daysToExpiry, daysLeftToReturn) {
  if (batch.status === "returned") return "returned";
  if (daysToExpiry < 0) return "expired";
  if (daysLeftToReturn < 0) return "window_missed";
  if (daysLeftToReturn <= RETURN_NOW_DAYS) return "return_now";
  if (daysLeftToReturn <= UPCOMING_DAYS) return "upcoming";
  return "safe";
}

export function describeBatch(batch, returnWindowDays, today = todayDateOnly()) {
  const lastReturnDate = addDays(batch.expiryDate, -returnWindowDays);
  const daysLeftToReturn = daysBetween(today, lastReturnDate);
  const daysToExpiry = daysBetween(today, batch.expiryDate);

  // Only the units still in the shop are at risk
  const remainingQuantity = batch.quantity - (batch.returnedQuantity || 0);

  return {
    lastReturnDate,
    daysLeftToReturn,
    remainingQuantity,
    value: Math.round(remainingQuantity * batch.unitCost * 100) / 100,
    currentStatus: pickStatus(batch, daysToExpiry, daysLeftToReturn),
  };
}

export function summarize(describedBatches) {
  const summary = Object.fromEntries(
    STATUSES.map((status) => [status, { count: 0, value: 0 }])
  );

  for (const batch of describedBatches) {
    const bucket = summary[batch.currentStatus];
    bucket.count += 1;
    bucket.value = Math.round((bucket.value + batch.value) * 100) / 100;
  }

  return summary;
}