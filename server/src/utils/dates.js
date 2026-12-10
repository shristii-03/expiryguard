const MS_PER_DAY = 24 * 60 * 60 * 1000;

// Dates are stored as midnight UTC so that only the calendar day matters
export function todayDateOnly(now = new Date()) {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
}

// Returns null for anything that is not a real date in YYYY-MM-DD form
export function parseDateOnly(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const date = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(date.getTime())) return null;

  // JavaScript rolls 31 February over to March, so compare with the input
  return date.toISOString().startsWith(value) ? date : null;
}

export function addDays(date, days) {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

export function daysBetween(from, to) {
  return Math.round((to.getTime() - from.getTime()) / MS_PER_DAY);
}
