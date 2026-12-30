const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const taskCount = document.getElementById("taskCount");
const themeBtn = document.getElementById("themeBtn");
const clearCompletedBtn = document.getElementById("clearCompletedBtn");
const filterButtons = document.querySelectorAll(".filter-btn");

const STORAGE_KEY = "daily_planner_tasks_v1";
const THEME_KEY = "daily_planner_theme";

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
        // Ignoruojame kvotos ar privatumo režimo klaidas
    }
}

function getFilteredTasks() {
    if (currentFilter === "active") return tasks.filter(task => !task.completed);
    if (currentFilter === "completed") return tasks.filter(task => task.completed);
    return tasks;
}

function updateCounter(shownCount) {
    const activeCount = tasks.filter(task => !task.completed).length;
    const completedCount = tasks.length - activeCount;

    taskCount.textContent = `Rodoma: ${shownCount} · Aktyvių: ${activeCount}`;
    clearCompletedBtn.disabled = completedCount === 0;
}

function createEmptyState() {
    const li = document.createElement("li");
    li.className = "empty-state";

    const messages = {
        all: "Kol kas nėra jokių užduočių. Pridėkite pirmąją viršuje.",
        active: "Visos užduotys atliktos.",
        completed: "Dar nėra atliktų užduočių."
    };

    li.textContent = messages[currentFilter] ?? messages.all;
    return li;
}

function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = `task${task.completed ? " completed" : ""}`;
    li.dataset.id = task.id;

    const left = document.createElement("div");
    left.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Pažymėti užduotį: ${task.text}`);

    const span = document.createElement("span");
    span.textContent = task.text;

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Ištrinti";

    left.append(checkbox, span);
    li.append(left, deleteBtn);
    return li;
}

function renderTasks() {
    const filtered = getFilteredTasks();

    if (filtered.length === 0) {
        taskList.replaceChildren(createEmptyState());
    } else {
        taskList.replaceChildren(...filtered.map(createTaskElement));
    }

    updateCounter(filtered.length);
}

function createTaskId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
        return crypto.randomUUID();
    }
    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function addTask(event) {
    event.preventDefault();

    const text = taskInput.value.trim();
    if (!text) {
        taskInput.focus();
        return;
    }

    tasks.unshift({
        id: createTaskId(),
        text,
        completed: false
    });

    saveTasks();
    taskInput.value = "";
    taskInput.focus();
    renderTasks();
}

taskForm.addEventListener("submit", addTask);

taskList.addEventListener("change", event => {
    if (!event.target.matches('input[type="checkbox"]')) return;

    const li = event.target.closest(".task");
    if (!li) return;

    const task = tasks.find(item => item.id === li.dataset.id);
    if (!task) return;

    task.completed = event.target.checked;
    saveTasks();
    renderTasks();
});

taskList.addEventListener("click", event => {
    const deleteBtn = event.target.closest(".delete-btn");
    if (!deleteBtn) return;

    const li = deleteBtn.closest(".task");
    if (!li) return;

    tasks = tasks.filter(item => item.id !== li.dataset.id);
    saveTasks();
    renderTasks();
});

clearCompletedBtn.addEventListener("click", () => {
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    renderTasks();
});

filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
        filterButtons.forEach(item => item.classList.remove("active"));
        btn.classList.add("active");
        currentFilter = btn.dataset.filter;
        renderTasks();
    });
});

function applyTheme(isDark) {
    document.body.classList.toggle("dark", isDark);
    themeBtn.textContent = isDark ? "☀️" : "🌙";
    themeBtn.setAttribute(
        "aria-label",
        isDark ? "Perjungti šviesiąją temą" : "Perjungti tamsiąją temą"
    );
}

themeBtn.addEventListener("click", () => {
    const nextDark = !document.body.classList.contains("dark");
    try {
        localStorage.setItem(THEME_KEY, String(nextDark));
    } catch {
        // Ignoruojame saugyklos klaidas
    }
    applyTheme(nextDark);
});

let initialDark = false;
try {
    initialDark = localStorage.getItem(THEME_KEY) === "true";
} catch {
    initialDark = false;
}

applyTheme(initialDark);
renderTasks();