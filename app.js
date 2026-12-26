"use strict";

const TASKS_KEY = "studyflow.tasks.v1";
const SESSIONS_KEY = "studyflow.sessions.v1";
const MODE_MINUTES = { focus: 25, short: 5, long: 15 };
const MODE_COPY = {
  focus: { label: "25 MIN SESSION", caption: "READY WHEN YOU ARE", subtitle: "A little quiet goes a long way." },
  short: { label: "5 MIN RESET", caption: "TAKE A BREATH", subtitle: "Step away. Let your mind wander." },
  long: { label: "15 MIN RESET", caption: "YOU EARNED THIS", subtitle: "Rest is part of the work." }
};

const starterTasks = [
  { title: "Review today's lecture notes", subject: "Computer science", minutes: 25, priority: "important" },
  { title: "Work through one practice problem", subject: "Learning", minutes: 30, priority: "steady" },
  { title: "Read a few pages before bed", subject: "Reading", minutes: 20, priority: "gentle" }
].map((task, index) => ({
  ...task,
  id: `starter-${index + 1}`,
  done: false,
  createdAt: new Date().toISOString(),
  completedAt: null
}));

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value === null ? fallback : JSON.parse(value);
  } catch (error) {
    return fallback;
  }
}

const state = {
  tasks: readStorage(TASKS_KEY, starterTasks),
  sessions: readStorage(SESSIONS_KEY, []),
  filter: "all",
  mode: "focus",
  secondsRemaining: MODE_MINUTES.focus * 60,
  endAt: null,
  interval: null,
  toastTimeout: null
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function persist() {
  try {
    localStorage.setItem(TASKS_KEY, JSON.stringify(state.tasks));
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(state.sessions));
  } catch (error) {
    showToast("Couldn't save locally. Check your browser storage settings.");
  }
}

function dayKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDayName(date, format = "short") {
  return new Intl.DateTimeFormat("en", { weekday: format }).format(date);
}

function setDates() {
  const now = new Date();
  $("#welcome-date").textContent = new Intl.DateTimeFormat("en", {
    weekday: "long", month: "long", day: "numeric"
  }).format(now).toUpperCase();
  $("#topbar-date").textContent = new Intl.DateTimeFormat("en", {
    month: "short", day: "numeric", year: "numeric"
  }).format(now);
}

function renderStats() {
  const total = state.tasks.length;
  const done = state.tasks.filter(task => task.done).length;
  const open = total - done;
  $("#stat-tasks").textContent = `${done}/${total}`;
  $("#stat-tasks-detail").textContent = total === 0
    ? "A fresh page"
    : open === 0 ? "You made room for it all" : `${open} ${open === 1 ? "task" : "tasks"} still in play`;
  $("#nav-open-count").textContent = open;
  $("#filter-all-count").textContent = total;
  $("#filter-open-count").textContent = open;
  $("#filter-done-count").textContent = done;

  const today = dayKey(new Date());
  const todaySessions = state.sessions
    .filter(session => dayKey(new Date(session.completedAt)) === today)
    .reduce((sum, session) => sum + session.minutes, 0);
  const thisWeek = getLastSevenDays();
  const weekKeys = new Set(thisWeek.map(item => item.key));
  const weekMinutes = state.sessions
    .filter(session => weekKeys.has(dayKey(new Date(session.completedAt))))
    .reduce((sum, session) => sum + session.minutes, 0);
  $("#stat-focus").innerHTML = `${weekMinutes}<span class="stat-unit">m</span>`;
  $("#week-total").textContent = weekMinutes;
  $("#week-summary-note").textContent = weekMinutes === 0
    ? "Your next session starts a pattern."
    : todaySessions > 0 ? `${todaySessions} focused minutes today. Nice work.` : "One session at a time adds up.";

  const streak = calculateStreak();
  $("#stat-streak").innerHTML = `${streak}<span class="stat-unit"> ${streak === 1 ? "day" : "days"}</span>`;
  $("#stat-streak-detail").textContent = streak === 0 ? "Start with one session" : "A rhythm worth keeping";
  $("#tasks-subtitle").textContent = total === 0
    ? "A blank page can be a good place to start."
    : open === 0 ? "You made room for it all. Take a breath." : "Choose the next small thing.";
}

function getLastSevenDays() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() - (6 - index));
    return { date, key: dayKey(date) };
  });
}

function calculateStreak() {
  const activeDays = new Set(state.sessions.map(session => dayKey(new Date(session.completedAt))));
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  if (!activeDays.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (activeDays.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function renderWeek() {
  const chart = $("#week-chart");
  chart.replaceChildren();
  const days = getLastSevenDays();
  const totals = days.map(({ key }) => state.sessions
    .filter(session => dayKey(new Date(session.completedAt)) === key)
    .reduce((sum, session) => sum + session.minutes, 0));
  const max = Math.max(60, ...totals);
  const todayKey = dayKey(new Date());

  days.forEach(({ date, key }, index) => {
    const column = document.createElement("div");
    column.className = `chart-day${key === todayKey ? " is-today" : ""}`;
    const value = document.createElement("span");
    value.className = "chart-value";
    value.textContent = totals[index] > 0 ? `${totals[index]}m` : "";
    const rail = document.createElement("div");
    rail.className = "chart-rail";
    rail.setAttribute("aria-hidden", "true");
    const fill = document.createElement("div");
    fill.className = "chart-fill";
    fill.style.height = `${totals[index] === 0 ? 3 : Math.max(8, (totals[index] / max) * 100)}%`;
    rail.append(fill);
    const label = document.createElement("span");
    label.className = "chart-label";
    label.textContent = getDayName(date);
    column.setAttribute("aria-label", `${getDayName(date, "long")}: ${totals[index]} focus minutes`);
    column.append(value, rail, label);
    chart.append(column);
  });
}

function priorityLabel(priority) {
  return {
    important: "Important",
    steady: "Today",
    gentle: "When I can"
  }[priority] || "Today";
}

function renderTasks() {
  const list = $("#task-list");
  const empty = $("#empty-state");
  list.replaceChildren();
  let visible = state.tasks;
  if (state.filter === "open") visible = visible.filter(task => !task.done);
  if (state.filter === "done") visible = visible.filter(task => task.done);

  if (visible.length === 0) {
    empty.classList.remove("hidden");
    $("#empty-title").textContent = state.filter === "done" ? "No finished tasks yet." : "Nothing here just yet.";
    $("#empty-copy").textContent = state.filter === "done"
      ? "Every checked-off task starts with a first step."
      : "Add a task to give your next session a direction.";
  } else {
    empty.classList.add("hidden");
  }

  visible.forEach(task => {
    const row = document.createElement("li");
    row.className = `task-row${task.done ? " is-done" : ""}`;

    const check = document.createElement("button");
    check.type = "button";
    check.className = "task-check";
    check.setAttribute("aria-pressed", String(task.done));
    check.setAttribute("aria-label", `${task.done ? "Mark incomplete" : "Complete"}: ${task.title}`);
    const checkMark = document.createElement("span");
    checkMark.setAttribute("aria-hidden", "true");
    checkMark.textContent = task.done ? "✓" : "";
    check.append(checkMark);
    check.addEventListener("click", () => toggleTask(task.id));

    const main = document.createElement("div");
    main.className = "task-main";
    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.title;
    const meta = document.createElement("div");
    meta.className = "task-meta";
    const subject = document.createElement("span");
    subject.className = "subject-tag";
    subject.textContent = task.subject;
    const divider = document.createElement("span");
    divider.className = "meta-divider";
    divider.textContent = "·";
    const minutes = document.createElement("span");
    minutes.className = "task-minutes";
    minutes.textContent = `${task.minutes} min`;
    meta.append(subject, divider, minutes);
    main.append(title, meta);

    const priority = document.createElement("span");
    priority.className = `priority-tag priority-${task.priority}`;
    priority.textContent = priorityLabel(task.priority);

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "delete-task";
    remove.setAttribute("aria-label", `Delete task: ${task.title}`);
    remove.textContent = "×";
    remove.addEventListener("click", () => deleteTask(task.id));

    row.append(check, main, priority, remove);
    list.append(row);
  });

  renderStats();
}

function toggleTask(id) {
  state.tasks = state.tasks.map(task => task.id === id
    ? { ...task, done: !task.done, completedAt: !task.done ? new Date().toISOString() : null }
    : task);
  persist();
  renderTasks();
  const task = state.tasks.find(item => item.id === id);
  if (task?.done) showToast("One more thing made a little lighter.");
}

function deleteTask(id) {
  state.tasks = state.tasks.filter(task => task.id !== id);
  persist();
  renderTasks();
  showToast("Task removed from your plan.");
}

function setFilter(filter) {
  state.filter = filter;
  $$("[data-filter]").forEach(button => {
    const selected = button.dataset.filter === filter;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  renderTasks();
}

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remaining = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

function renderTimer() {
  const total = MODE_MINUTES[state.mode] * 60;
  const elapsed = total - state.secondsRemaining;
  const progress = Math.max(0, Math.min(360, (elapsed / total) * 360));
  $("#timer-display").textContent = formatTime(state.secondsRemaining);
  $("#timer-ring").style.setProperty("--progress", `${progress}deg`);
  $("#timer-caption").textContent = state.secondsRemaining === 0 ? "SESSION COMPLETE" : state.running ? "ONE THING AT A TIME" : MODE_COPY[state.mode].caption;
  $("#timer-subtitle").textContent = state.running ? "Stay here. You're doing it." : MODE_COPY[state.mode].subtitle;
  $("#focus-mode-label").textContent = MODE_COPY[state.mode].label;
  $("#timer-toggle").innerHTML = state.running
    ? 'Pause session <span aria-hidden="true">Ⅱ</span>'
    : state.secondsRemaining === total
      ? 'Start focusing <span aria-hidden="true">→</span>'
      : state.secondsRemaining === 0
        ? 'Start again <span aria-hidden="true">↻</span>'
        : 'Resume session <span aria-hidden="true">→</span>';
  $$("[data-mode]").forEach(button => {
    const selected = button.dataset.mode === state.mode;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
  document.title = state.running ? `${formatTime(state.secondsRemaining)} · StudyFlow` : "StudyFlow | Make room for deep work";
}

function stopTimerInterval() {
  if (state.interval) window.clearInterval(state.interval);
  state.interval = null;
}

function setMode(mode) {
  stopTimerInterval();
  state.mode = mode;
  state.secondsRemaining = MODE_MINUTES[mode] * 60;
  state.endAt = null;
  state.running = false;
  renderTimer();
}

function completeSession() {
  const completedMode = state.mode;
  state.secondsRemaining = 0;
  state.running = false;
  state.endAt = null;
  stopTimerInterval();
  if (completedMode === "focus") {
    state.sessions.push({ id: makeId(), completedAt: new Date().toISOString(), minutes: MODE_MINUTES.focus });
    persist();
    renderWeek();
    renderStats();
    showToast("Focus session complete. Let yourself take a break.");
  } else {
    showToast("Break complete. Come back when you're ready.");
  }
  renderTimer();
}

function tickTimer() {
  if (!state.endAt) return;
  state.secondsRemaining = Math.max(0, Math.ceil((state.endAt - Date.now()) / 1000));
  if (state.secondsRemaining === 0) {
    completeSession();
  } else {
    renderTimer();
  }
}

function toggleTimer() {
  if (state.running) {
    state.secondsRemaining = Math.max(0, Math.ceil((state.endAt - Date.now()) / 1000));
    state.running = false;
    state.endAt = null;
    stopTimerInterval();
    renderTimer();
    return;
  }
  if (state.secondsRemaining === 0) state.secondsRemaining = MODE_MINUTES[state.mode] * 60;
  state.running = true;
  state.endAt = Date.now() + state.secondsRemaining * 1000;
  state.interval = window.setInterval(tickTimer, 250);
  renderTimer();
}

function makeId() {
  return window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  if (state.toastTimeout) window.clearTimeout(state.toastTimeout);
  state.toastTimeout = window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function openTaskDialog() {
  $("#task-dialog").showModal();
  window.setTimeout(() => $("#task-title").focus(), 30);
}

function closeTaskDialog() {
  $("#task-dialog").close();
}

function handleTaskSubmit(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const data = new FormData(form);
  const title = String(data.get("title") || "").trim();
  if (!title) return;
  state.tasks.unshift({
    id: makeId(),
    title,
    subject: String(data.get("subject") || "Learning"),
    minutes: Math.max(5, Math.min(240, Number(data.get("minutes")) || 25)),
    priority: String(data.get("priority") || "steady"),
    done: false,
    createdAt: new Date().toISOString(),
    completedAt: null
  });
  persist();
  setFilter("all");
  form.reset();
  closeTaskDialog();
  showToast("Added to your plan. You can start small.");
  $("#today").scrollIntoView({ behavior: "smooth", block: "start" });
}

function bindEvents() {
  $$('[data-open-task]').forEach(button => button.addEventListener("click", openTaskDialog));
  $$("[data-filter]").forEach(button => button.addEventListener("click", () => setFilter(button.dataset.filter)));
  $$("[data-mode]").forEach(button => button.addEventListener("click", () => setMode(button.dataset.mode)));
  $$(".nav-link").forEach(link => link.addEventListener("click", () => {
    $$(".nav-link").forEach(item => item.classList.toggle("active", item === link));
  }));
  $("#timer-toggle").addEventListener("click", toggleTimer);
  $("#timer-reset").addEventListener("click", () => setMode(state.mode));
  $("#task-form").addEventListener("submit", handleTaskSubmit);
  $("#dialog-close").addEventListener("click", closeTaskDialog);
  $("#dialog-cancel").addEventListener("click", closeTaskDialog);
  $("#task-dialog").addEventListener("click", event => {
    if (event.target === $("#task-dialog")) closeTaskDialog();
  });
  document.addEventListener("visibilitychange", () => {
    if (state.running && !document.hidden) tickTimer();
  });
}

function init() {
  setDates();
  bindEvents();
  renderTasks();
  renderWeek();
  renderTimer();
}

init();
