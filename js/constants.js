export const DATA_URL = "data/orders.json";

// step = مرحلة الطلب (تُستخدم في شريط الحالة)
export const STATUS = {
  new: { label: "جديد", step: 1 },
  onway: { label: "في الطريق", step: 2 },
  delivered: { label: "تم التوصيل", step: 3 },
};

export const SORT_LABELS = {
  date: { desc: "الأحدث أولًا", asc: "الأقدم أولًا" },
  amount: { desc: "الأعلى مبلغًا", asc: "الأقل مبلغًا" },
};
