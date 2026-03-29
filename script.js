let totalSeconds = 25 * 60,
  remaining = 25 * 60,
  running = false;

let interval = null,
  mode = "focus",
  sessions = 0,
  totalFocus = 0,
  sessionCount = 0;

const CIRCUMFERENCE = 603;

let tasks = [
  {
    id: 1,
    name: "Design new landing page hero",
    est: 3,
    done: 0,
    completed: false,
    tag: "Design",
    priority: "high",
  },
  {
    id: 2,
    name: "Review pull requests from team",
    est: 2,
    done: 1,
    completed: false,
    tag: "Dev",
    priority: "med",
  },
  {
    id: 3,
    name: "Write sprint retrospective notes",
    est: 1,
    done: 0,
    completed: false,
    tag: "Work",
    priority: "low",
  },
  {
    id: 4,
    name: "Update component documentation",
    est: 2,
    done: 0,
    completed: false,
    tag: "Dev",
    priority: "med",
  },
];

let activeTaskId = null,
  filter = "all",
  nextId = 5;

const priorityColors = { high: "#ff5252", med: "#ffb300", low: "#00d68f" };

function renderDots() {
  const el = document.getElementById("sessionDots");
  el.innerHTML = "";

  for (let i = 0; i < 4; i++) {
    const d = document.createElement("div");
    d.className =
      "sdot" + (i < sessions ? " done" : i === sessions ? " current" : "");

    el.appendChild(d);
  }
}

function pad(n) {
  return String(n).padStart(2, "0");
}

function updateDisplay() {
  const m = Math.floor(remaining / 60),
    s = remaining % 60;

  document.getElementById("timerDisplay").textContent = `${pad(m)}:${pad(s)}`;
  const pct = 1 - remaining / totalSeconds;
  document.getElementById("ringProgress").style.strokeDashoffset =
    CIRCUMFERENCE * (1 - pct);

  document.title = `${pad(m)}:${pad(s)} - Focus Timer`;
}

function toggleTimer() {
  running = !running;
  const btn = document.getElementById("playBtn");
  btn.innerHTML = running ? "&#9646;&#9646;" : "&#9654;";
  if (running) {
    interval = setInterval(() => {
      remaining--;

      if (mode === "focus") totalFocus++;
      updateDisplay();

      document.getElementById("statFocus").textContent =
        Math.floor(totalFocus / 60) + "m";

      if (remaining <= 0) {
        clearInterval(interval);
        running = false;
        btn.innerHTML = "&#9654;";

        if (mode === "focus") {
          sessions = (sessions + 1) % 4;
          sessionCount++;
          document.getElementById("statSessions").textContent = sessionCount;
          renderDots();

          if (activeTaskId) {
            const t = tasks.find((x) => x.id === activeTaskId);
            if (t && !t.completed) {
              t.done = Math.min(t.done + 1, t.est);
              renderTasks();
            }
          }

          showNotif("Session complete. Take a break!", "#00d68f");
          setMode(
            null,
            sessions === 0 ? "long" : "break",
            sessions === 0 ? 15 : 5,
            sessions === 0 ? "Long Break" : "Short Break",
          );
        } else {
          showNotif("Break over. Back to focus!", "#7c5cfc");
          setMode(null, "focus", 25, "Focus Time");
        }
      }
    }, 1000);
  } else {
    clearInterval(interval);
  }
}

function setMode(el, m, mins, label) {
  if (running) {
    clearInterval(interval);
    running = false;
    document.getElementById("playBtn").innerHTML = "&#9654;";
  }

  mode = m;
  totalSeconds = mins * 60;
  remaining = totalSeconds;
  document.getElementById("timerLabel").textContent = label;
  
  if (el) {
    document
      .querySelectorAll(".mode-tab")
      .forEach((t) => t.classList.remove("active"));

    el.classList.add("active");
  }

  const glow = document.getElementById("timerGlow");
  glow.className =
    "timer-glow " +
    (m === "focus" ? "focus" : m === "break" ? "break" : "long");

  const colors = { focus: "#7c5cfc", break: "#00d68f", long: "#ffb300" };
  document.getElementById("ringProgress").style.stroke = colors[m];
  document.getElementById("playBtn").className =
    "play-btn" + (m !== "focus" ? " break-mode" : "");

  document.getElementById("playBtn").style.background = colors[m];
  document.getElementById("playBtn").style.boxShadow =
    `0 0 32px ${colors[m]}55`;

  updateDisplay();
}

function resetTimer() {
  if (running) {
    clearInterval(interval);
    running = false;
    document.getElementById("playBtn").innerHTML = "&#9654;";
  }

  remaining = totalSeconds;
  updateDisplay();
}

function skipTimer() {
  remaining = 0;
}

function addTask() {
  const name = document.getElementById("taskInput").value.trim();
  
  if (!name) return;
  
  const est = parseInt(document.getElementById("estInput").value) || 1;
  tasks.push({
    id: nextId++,
    name,
    est,
    done: 0,
    completed: false,
    tag: "Task",
    priority: "med",
  });

  document.getElementById("taskInput").value = "";
  renderTasks();
}

function setFilter(el, f) {
  filter = f;
  document
    .querySelectorAll(".task-filter")
    .forEach((t) => t.classList.remove("active"));

  el.classList.add("active");
  renderTasks();
}

function toggleComplete(id) {
  const t = tasks.find((x) => x.id === id);
  
  if (t) {
    t.completed = !t.completed;
    if (t.completed && activeTaskId === id) activeTaskId = null;
  }

  renderTasks();
  document.getElementById("statTasks").textContent = tasks.filter(
    (t) => t.completed,
  ).length;
}

function startTask(id) {
  activeTaskId = id;
  renderTasks();
  showNotif("Task activated. Stay focused!", "#7c5cfc");
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  if (activeTaskId === id) activeTaskId = null;
  renderTasks();
}

function renderTasks() {
  const total = tasks.length,
    done = tasks.filter((t) => t.completed).length;

  document.getElementById("progressLabel").textContent =
    `${done} of ${total} task${total !== 1 ? "s" : ""} completed`;

  document.getElementById("progressFill").style.width = total
    ? (done / total) * 100 + "%"
    : "0%";

  let visible = tasks;
  if (filter === "active") visible = tasks.filter((t) => !t.completed);
  if (filter === "done") visible = tasks.filter((t) => t.completed);

  document.getElementById("tasksSub").textContent =
    `${tasks.filter((t) => !t.completed).length} remaining &middot; Focus on what matters`;

  const el = document.getElementById("taskList");
  el.innerHTML = visible.length
    ? visible
        .map(
          (t) => `
            <div class="task-item${t.id === activeTaskId ? " active-task" : ""}${t.completed ? " done-task" : ""}" onclick="if(!event.target.closest('. tact')&&!event.target.closest('.task-check'))startTask(${t.id})">
              <div class="task-priority" style="background:${priorityColors[t.priority]}"></div>
              <div class="task-check" onclick="event.stopPropagation();toggleComplete(${t.id})">${t.completed ? "&#10003;" : ""}</div>
              <div class="task-info">
                <div class="task-name">${t.name}</div>
                <div class="task-meta">
                  <div class="task-pomodoros">${"&#9679;".repeat(t.done)}${"&#9675;".repeat(Math.max(0, t.est - t.done))} ${t.done}/${t.est}</div>
                  <div class="task-tag">${t.tag}</div>
                </div>
              </div>
              <div class="task-actions">
                <button class="tact start-btn" onclick="event.stopPropagation();startTask(${t.id})" title="Set as active">&#9654;</button>
                <button class="tact" onclick="event.stopPropagation();deleteTask(${t.id})" title="Delete">&#128465;</button>
              </div>
            </div>
          `,).join(""): '<div style="text-align:center;padding:40px;color:var(--muted);font-size:14px">No tasks yet. Add one above.</div>';
}

function showNotif(msg, color) {
  const n = document.getElementById("notif");
  n.innerHTML = `<span style="color:${color}">&#9679;</span> ${msg}`;
  n.classList.add("show");
  setTimeout(() => n.classList.remove("show"), 3500);
}

renderDots();
renderTasks();
updateDisplay();
