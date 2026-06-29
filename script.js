const todoForm = document.querySelector("#todoForm");
const todoInput = document.querySelector("#todoInput");
const todoList = document.querySelector("#todoList");
const emptyState = document.querySelector("#emptyState");
const remainingCount = document.querySelector("#remainingCount");
const totalCount = document.querySelector("#totalCount");
const clearCompletedButton = document.querySelector("#clearCompleted");
const filterButtons = document.querySelectorAll(".filter-button");

const STORAGE_KEY = "simple-todo-app.tasks";

let tasks = loadTasks();
let activeFilter = "all";

renderTasks();

todoForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = todoInput.value.trim();
  if (!text) {
    todoInput.focus();
    return;
  }

  tasks.unshift({
    id: crypto.randomUUID(),
    text,
    completed: false
  });

  todoInput.value = "";
  saveTasks();
  renderTasks();
});

todoList.addEventListener("click", (event) => {
  const item = event.target.closest(".todo-item");
  if (!item) return;

  const taskId = item.dataset.id;

  if (event.target.matches(".delete-button")) {
    tasks = tasks.filter((task) => task.id !== taskId);
    saveTasks();
    renderTasks();
    return;
  }

  if (event.target.matches('input[type="checkbox"]')) {
    tasks = tasks.map((task) => {
      if (task.id !== taskId) return task;
      return { ...task, completed: event.target.checked };
    });
    saveTasks();
    renderTasks();
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((item) => item.classList.toggle("active", item === button));
    renderTasks();
  });
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

function getVisibleTasks() {
  if (activeFilter === "active") {
    return tasks.filter((task) => !task.completed);
  }

  if (activeFilter === "completed") {
    return tasks.filter((task) => task.completed);
  }

  return tasks;
}

function renderTasks() {
  const visibleTasks = getVisibleTasks();
  todoList.innerHTML = "";

  visibleTasks.forEach((task) => {
    const listItem = document.createElement("li");
    listItem.className = `todo-item${task.completed ? " completed" : ""}`;
    listItem.dataset.id = task.id;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as ${task.completed ? "active" : "complete"}`);

    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-button";
    deleteButton.type = "button";
    deleteButton.textContent = "x";
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);

    listItem.append(checkbox, taskText, deleteButton);
    todoList.append(listItem);
  });

  const activeTasks = tasks.filter((task) => !task.completed).length;
  remainingCount.textContent = activeTasks;
  totalCount.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`;
  clearCompletedButton.disabled = tasks.every((task) => !task.completed);
  emptyState.classList.toggle("visible", visibleTasks.length === 0);
}

function loadTasks() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
