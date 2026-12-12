export const STATUS_LABELS = {
  return_now: "Return now",
  upcoming: "Upcoming",
  window_missed: "Window missed",
  expired: "Expired",
  safe: "Safe",
  returned: "Returned",
};

const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

export const formatMoney = (amount) => money.format(amount);

// Dates are stored at midnight UTC, so they are also displayed in UTC
export const formatDate = (value) =>
  new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
