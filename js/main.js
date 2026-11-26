import { fetchOrders, selectOrders, cleanQuery } from "./orders.js";
import { els, showLoading, showError, showEmpty, showOrders, showSortState, setControlsEnabled } from "./view.js";

const state = { orders: [], query: "", sortKey: "date", sortDir: "desc" };

// ?fail=1 يفشل التحميل الأول فقط، لتجربة الخطأ وإعادة المحاولة
let simulateFailure = new URLSearchParams(location.search).has("fail");

function render() {
  showSortState(state.sortKey, state.sortDir);
  const list = selectOrders(state.orders, state);
  if (list.length) showOrders(list, cleanQuery(state.query));
  else showEmpty(state.query);
}

// دمج ضغطات المفاتيح المتتالية في رسم واحد لكل إطار
let frame = 0;
const scheduleRender = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(render); };

async function load() {
  setControlsEnabled(false);
  showLoading();
  try {
    if (simulateFailure) { simulateFailure = false; throw new Error("simulated"); }
    state.orders = await fetchOrders();
    setControlsEnabled(true);
    render();
  } catch {
    showError(load);
  }
}

els.search.addEventListener("input", (e) => { state.query = e.target.value; scheduleRender(); });
els.sortKeys.forEach((btn) => btn.addEventListener("click", () => {
  if (btn.dataset.key === state.sortKey) return;
  state.sortKey = btn.dataset.key;
  state.sortDir = "desc";
  render();
}));
els.sortDir.addEventListener("click", () => { state.sortDir = state.sortDir === "desc" ? "asc" : "desc"; render(); });

load();
