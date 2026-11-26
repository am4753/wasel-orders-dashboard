// كل ما يخص الرسم على الصفحة
import { STATUS, SORT_LABELS } from "./constants.js";
import { fold } from "./orders.js";
import { formatAmount, formatTime, dayLabel } from "./format.js";

const $ = (id) => document.getElementById(id);
export const els = {
  search: $("search"), sortKeys: [...document.querySelectorAll(".seg-btn")], sortDir: $("sort-dir"),
  sortIcon: $("sort-icon"), sortLabel: $("sort-label"),
  summary: $("summary"), message: $("state"), results: $("results"), rows: $("rows"),
};

const SVG_NS = "http://www.w3.org/2000/svg";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(name) {
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(SVG_NS, "use");
  use.setAttribute("href", `#i-${name}`);
  svg.append(use);
  return svg;
}

function highlighted(name, query) {
  const frag = document.createDocumentFragment();
  const i = query ? fold(name).indexOf(query) : -1;
  if (i < 0) { frag.append(name); return frag; }
  frag.append(name.slice(0, i), el("mark", "", name.slice(i, i + query.length)), name.slice(i + query.length));
  return frag;
}

function cell(className, ...content) {
  const td = el("td", className);
  td.setAttribute("role", "cell");
  td.append(...content);
  return td;
}

function statusBadge(status) {
  const { label, step } = STATUS[status];
  const track = el("span", "track");
  track.setAttribute("aria-hidden", "true");
  for (let n = 1; n <= 3; n++) track.append(el("i", n <= step ? "on" : ""));
  const badge = el("span", `badge ${status}`);
  badge.append(track, label);
  return badge;
}

function orderRow(order, query) {
  const tr = el("tr");
  tr.setAttribute("role", "row");
  tr.append(
    cell("id", el("span", "num", `#${order.id}`)),
    cell("cust name", highlighted(order.customer, query)),
    cell("amt amount", el("span", "num", formatAmount(order.amount)), el("span", "cur", "ر.ي")),
    cell("dt", el("b", "", dayLabel(order.time)), `، ${formatTime(order.time)}`),
    cell("status", statusBadge(order.status)),
  );
  return tr;
}

function showMessage(kind, { iconName, title, body, action }) {
  els.message.className = `state ${kind}`;
  els.message.replaceChildren();
  if (iconName) els.message.append(icon(iconName));
  els.message.append(el("h2", "", title));
  if (body) els.message.append(el("p", "", body));
  if (kind === "loading") for (let n = 0; n < 6; n++) els.message.append(el("div", "skel"));
  if (action) els.message.append(action);
  els.message.hidden = false;
  els.results.hidden = true;
}

export function showLoading() {
  els.summary.replaceChildren();
  showMessage("loading", { title: "جارٍ تحميل الطلبات…" });
}

export function showError(onRetry) {
  const retry = el("button", "btn primary");
  retry.type = "button";
  retry.append(icon("refresh"), el("span", "", "إعادة المحاولة"));
  retry.addEventListener("click", onRetry);
  showMessage("error", {
    iconName: "alert", title: "تعذّر تحميل الطلبات",
    body: "تحقق من اتصالك بالإنترنت ثم أعد المحاولة.", action: retry,
  });
  retry.focus();
}

export function showEmpty(query) {
  els.summary.replaceChildren();
  showMessage("empty", {
    iconName: "search-x", title: "لا توجد نتائج",
    body: `لا يوجد زبون باسم «${query.trim()}». تأكد من كتابة الاسم أو جرّب جزءًا منه.`,
  });
}

function renderSummary(list) {
  const total = el("span");
  total.append(el("b", "", `${list.length} طلب`));
  const items = Object.entries(STATUS).map(([key, { label }]) => {
    const item = el("span");
    item.append(el("i", `dot ${key}`), `${list.filter((o) => o.status === key).length} ${label}`);
    return item;
  });
  els.summary.replaceChildren(total, ...items);
}

export function showOrders(list, query) {
  els.message.hidden = true;
  els.results.hidden = false;
  els.rows.replaceChildren(...list.map((o) => orderRow(o, query)));
  renderSummary(list);
}

export function showSortState(key, dir) {
  els.sortKeys.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.key === key)));
  els.sortLabel.textContent = SORT_LABELS[key][dir];
  els.sortIcon.setAttribute("href", dir === "asc" ? "#i-asc" : "#i-desc");
}

export function setControlsEnabled(enabled) {
  [els.search, els.sortDir, ...els.sortKeys].forEach((c) => (c.disabled = !enabled));
}
