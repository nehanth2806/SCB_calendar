const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STORAGE_KEY = "calendar-events-v1";

const monthLabel = document.getElementById("monthLabel");
const grid = document.getElementById("grid");
const weekdaysEl = document.getElementById("weekdays");
const panelTitle = document.getElementById("panelTitle");
const eventList = document.getElementById("eventList");
const eventForm = document.getElementById("eventForm");
const eventTitle = document.getElementById("eventTitle");
const eventTime = document.getElementById("eventTime");

let viewDate = new Date();
viewDate.setDate(1);
let selected = null; // "YYYY-MM-DD"
let events = loadEvents();

function loadEvents() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function saveEvents() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  } catch {
    /* storage unavailable: events live in memory only */
  }
}

function key(date) {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

function renderWeekdays() {
  weekdaysEl.innerHTML = WEEKDAYS.map((d) => `<div>${d}</div>`).join("");
}

function renderCalendar() {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  monthLabel.textContent = viewDate.toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });

  const firstWeekday = new Date(year, month, 1).getDay();
  const start = new Date(year, month, 1 - firstWeekday);
  const todayKey = key(new Date());

  grid.innerHTML = "";
  for (let i = 0; i < 42; i++) {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const k = key(date);
    const cell = document.createElement("div");
    cell.className = "day";
    if (date.getMonth() !== month) cell.classList.add("other");
    if (k === todayKey) cell.classList.add("today");
    if (k === selected) cell.classList.add("selected");

    const count = (events[k] || []).length;
    const dots = Array.from({ length: Math.min(count, 4) }, () => '<span class="dot"></span>').join("");
    cell.innerHTML = `<span class="num">${date.getDate()}</span><div class="dots">${dots}</div>`;
    cell.addEventListener("click", () => selectDay(k, date));
    grid.appendChild(cell);
  }
}

function selectDay(k, date) {
  selected = k;
  if (date.getMonth() !== viewDate.getMonth()) {
    viewDate = new Date(date.getFullYear(), date.getMonth(), 1);
  }
  renderCalendar();
  renderPanel();
}

function renderPanel() {
  if (!selected) {
    panelTitle.textContent = "Select a day";
    eventList.innerHTML = "";
    eventForm.hidden = true;
    return;
  }

  const [y, m, d] = selected.split("-").map(Number);
  panelTitle.textContent = new Date(y, m - 1, d).toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  eventForm.hidden = false;

  const list = (events[selected] || []).slice().sort((a, b) => (a.time || "").localeCompare(b.time || ""));
  eventList.innerHTML = "";
  if (list.length === 0) {
    eventList.innerHTML = '<li class="empty">No events yet.</li>';
    return;
  }
  list.forEach((ev) => {
    const li = document.createElement("li");
    const time = document.createElement("span");
    time.className = "time";
    time.textContent = ev.time || "All day";
    const title = document.createElement("span");
    title.className = "title";
    title.textContent = ev.title; // textContent keeps user input safe
    const del = document.createElement("button");
    del.className = "del";
    del.textContent = "✕";
    del.setAttribute("aria-label", "Delete event");
    del.addEventListener("click", () => deleteEvent(ev.id));
    li.append(time, title, del);
    eventList.appendChild(li);
  });
}

function deleteEvent(id) {
  events[selected] = (events[selected] || []).filter((e) => e.id !== id);
  if (events[selected].length === 0) delete events[selected];
  saveEvents();
  renderCalendar();
  renderPanel();
}

eventForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = eventTitle.value.trim();
  if (!title || !selected) return;
  const ev = { id: Date.now().toString(36), title, time: eventTime.value };
  events[selected] = [...(events[selected] || []), ev];
  saveEvents();
  eventForm.reset();
  renderCalendar();
  renderPanel();
});

document.getElementById("prev").addEventListener("click", () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1);
  renderCalendar();
});
document.getElementById("next").addEventListener("click", () => {
  viewDate = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1);
  renderCalendar();
});
document.getElementById("today").addEventListener("click", () => {
  const now = new Date();
  viewDate = new Date(now.getFullYear(), now.getMonth(), 1);
  selectDay(key(now), now);
});

renderWeekdays();
renderCalendar();
renderPanel();
