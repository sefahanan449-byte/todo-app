// ---------- State ----------
const TODOS_KEY = "todos";
const THEME_KEY = "theme";

const starterTodos = [
  { id: 1, text: "Complete online JavaScript course", completed: true },
  { id: 2, text: "Jog around the park 3x", completed: false },
  { id: 3, text: "10 minutes meditation", completed: false },
];

let todos = loadTodos();
let currentFilter = "all"; // "all" | "active" | "completed"

// ---------- DOM references ----------
const form = document.getElementById("new-todo-form");
const input = document.getElementById("new-todo-input");
const list = document.getElementById("todo-list");
const itemsLeft = document.getElementById("items-left");
const clearBtn = document.getElementById("clear-completed");
const filterButtons = document.querySelectorAll(".filters button");
const themeToggle = document.getElementById("theme-toggle");

// ---------- Storage ----------
function loadTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(TODOS_KEY));
    return Array.isArray(saved) ? saved : starterTodos;
  } catch {
    return starterTodos;
  }
}

function saveTodos() {
  localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
}

// ---------- Rendering ----------
function render() {
  const visible = todos.filter((todo) => {
    if (currentFilter === "active") return !todo.completed;
    if (currentFilter === "completed") return todo.completed;
    return true;
  });

  list.replaceChildren();

  if (visible.length === 0) {
    const empty = document.createElement("li");
    empty.className = "todo empty";
    empty.textContent = "No todos here yet";
    list.appendChild(empty);
  } else {
    visible.forEach((todo) => list.appendChild(createTodoElement(todo)));
  }

  const activeCount = todos.filter((t) => !t.completed).length;
  itemsLeft.textContent = activeCount + " item" + (activeCount === 1 ? "" : "s") + " left";

  filterButtons.forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.filter === currentFilter));
  });

  saveTodos();
}

function createTodoElement(todo) {
  const li = document.createElement("li");
  li.className = "todo" + (todo.completed ? " completed" : "");
  li.dataset.id = todo.id;

  const check = document.createElement("button");
  check.type = "button";
  check.className = "check";
  check.setAttribute("role", "checkbox");
  check.setAttribute("aria-checked", String(todo.completed));
  check.setAttribute("aria-label", "Mark as complete");

  const text = document.createElement("span");
  text.className = "todo-text";
  text.textContent = todo.text;

  const del = document.createElement("button");
  del.type = "button";
  del.className = "delete";
  del.setAttribute("aria-label", "Delete todo");
  del.textContent = "✕";

  li.append(check, text, del);
  return li;
}

// ---------- Actions ----------
function addTodo(text) {
  todos.push({ id: Date.now(), text, completed: false });
  render();
}

function toggleTodo(id) {
  const todo = todos.find((t) => t.id === id);
  if (todo) todo.completed = !todo.completed;
  render();
}

function deleteTodo(id) {
  todos = todos.filter((t) => t.id !== id);
  render();
}

function clearCompleted() {
  todos = todos.filter((t) => !t.completed);
  render();
}

// ---------- Events ----------
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  addTodo(text);
  input.value = "";
});

list.addEventListener("click", (event) => {
  const li = event.target.closest(".todo");
  if (!li || !li.dataset.id) return;
  const id = Number(li.dataset.id);

  if (event.target.closest(".check")) toggleTodo(id);
  else if (event.target.closest(".delete")) deleteTodo(id);
});
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearBtn.addEventListener("click", clearCompleted);

// ---------- Theme ----------
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeToggle.setAttribute(
    "aria-label",
    theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
  );
  localStorage.setItem(THEME_KEY, theme);
}

themeToggle.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
});

const savedTheme = localStorage.getItem(THEME_KEY);
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
applyTheme(savedTheme ?? (prefersDark ? "dark" : "light"));

// ---------- Start ----------
render();

// TODO (bonus): drag and drop reordering.
// After a drop, reorder the todos array to match, then call render().