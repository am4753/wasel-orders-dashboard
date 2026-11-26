// منطق البيانات فقط: التحميل والتحقق والبحث والترتيب (بلا DOM)
import { DATA_URL, STATUS } from "./constants.js";

// توحيد الحروف حرفًا بحرف (يحافظ على المواضع لتمييز النص المطابق)
export const fold = (s) => s.replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").toLowerCase();
export const cleanQuery = (s) => fold(s.replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/\s+/g, " ").trim());

const isValid = (o) =>
  o && Number.isFinite(o.id) && typeof o.customer === "string" &&
  Number.isFinite(o.amount) && !Number.isNaN(Date.parse(o.date)) && o.status in STATUS;

export async function fetchOrders() {
  const res = await fetch(DATA_URL);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data) || !data.every(isValid)) throw new Error("بيانات غير صالحة");
  // نحسب التاريخ والاسم الموحّد مرة واحدة بدل حسابهما مع كل ضغطة مفتاح
  return data.map((o) => ({ ...o, time: Date.parse(o.date), folded: fold(o.customer) }));
}

export function selectOrders(orders, { query, sortKey, sortDir }) {
  const q = cleanQuery(query);
  const factor = sortDir === "asc" ? 1 : -1;
  const key = sortKey === "amount" ? "amount" : "time";
  return orders.filter((o) => o.folded.includes(q)).sort((a, b) => (a[key] - b[key]) * factor);
}
