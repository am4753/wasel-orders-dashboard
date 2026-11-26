const number = new Intl.NumberFormat("en-US");
const date = new Intl.DateTimeFormat("ar-u-nu-latn", { day: "numeric", month: "long", year: "numeric" });
const time = new Intl.DateTimeFormat("ar-u-nu-latn", { hour: "numeric", minute: "2-digit" });
const DAY = 86400000;

export const formatAmount = (n) => number.format(n);
export const formatTime = (t) => time.format(t);

export function dayLabel(t) {
  const start = new Date().setHours(0, 0, 0, 0);
  if (t >= start && t < start + DAY) return "اليوم";
  if (t >= start - DAY && t < start) return "أمس";
  return date.format(t);
}
