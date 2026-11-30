import { Toast, announce } from 'tatami-a11y';

// ─── State Management ─────────────────────────────────────────────────────────

let todos = [];
let filter = 'all'; // 'all' | 'active' | 'completed'
let editingId = null;

// Load todos from localStorage
function loadTodos() {
  const saved = localStorage.getItem('todos-tatami-a11y');
  if (saved) {
    todos = JSON.parse(saved);
  }
}

// Save todos to localStorage
function saveTodos() {
  localStorage.setItem('todos-tatami-a11y', JSON.stringify(todos));
}

// ─── Todo Operations ──────────────────────────────────────────────────────────

function addTodo(title) {
  const todo = {
    id: Date.now(),
    title: title.trim(),
    completed: false,
  };
  todos.push(todo);
  saveTodos();
  Toast.show(`Added: "${todo.title}"`, { variant: 'success' });
  announce(`Added todo: ${todo.title}`);
  render();
}

function removeTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  todos = todos.filter(t => t.id !== id);
  saveTodos();
  Toast.show(`Deleted: "${todo.title}"`, { variant: 'info' });
  announce(`Deleted todo: ${todo.title}`);
  render();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  todo.completed = !todo.completed;
  saveTodos();

  const status = todo.completed ? 'completed' : 'active';
  announce(`Marked "${todo.title}" as ${status}`);
  render();
}

function editTodo(id, newTitle) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;

  const trimmed = newTitle.trim();
  if (!trimmed) {
    removeTodo(id);
    return;
  }

  const oldTitle = todo.title;
  todo.title = trimmed;
  saveTodos();
  Toast.show(`Updated: "${oldTitle}" → "${todo.title}"`, { variant: 'success' });
  announce(`Updated todo from ${oldTitle} to ${todo.title}`);
  render();
}

function clearCompleted() {
  const completedCount = todos.filter(t => t.completed).length;
  if (completedCount === 0) return;

  todos = todos.filter(t => !t.completed);
  saveTodos();
  Toast.show(`Cleared ${completedCount} completed todo${completedCount === 1 ? '' : 's'}`, { variant: 'info' });
  announce(`Cleared ${completedCount} completed todos`);
  render();
}

function toggleAll() {
  const allCompleted = todos.every(t => t.completed);
  todos.forEach(t => t.completed = !allCompleted);
  saveTodos();

  const status = allCompleted ? 'active' : 'completed';
  announce(`Marked all todos as ${status}`);
  render();
}

// ─── Filtering ────────────────────────────────────────────────────────────────

function getFilteredTodos() {
  switch (filter) {
    case 'active':
      return todos.filter(t => !t.completed);
    case 'completed':
      return todos.filter(t => t.completed);
    default:
      return todos;
  }
}

function setFilter(newFilter) {
  filter = newFilter;
  announce(`Showing ${filter} todos`);
  render();
}

// ─── Rendering ────────────────────────────────────────────────────────────────

function render() {
  renderTodos();
  renderFooter();
}

function renderTodos() {
  const todoList = document.getElementById('todo-list');
  const main = document.getElementById('main');
  const toggleAll = document.getElementById('toggle-all');

  const filtered = getFilteredTodos();

  // Show/hide main section
  if (todos.length === 0) {
    main.style.display = 'none';
    todoList.innerHTML = '';
    return;
  }

  main.style.display = 'block';

  // Update toggle-all checkbox
  const allCompleted = todos.every(t => t.completed);
  toggleAll.checked = allCompleted;

  // Render todo items
  todoList.innerHTML = filtered.map(todo => `
    <li
      class="${todo.completed ? 'completed' : ''}${editingId === todo.id ? ' editing' : ''}"
      data-id="${todo.id}"
    >
      <div class="view">
        <input
          class="toggle"
          type="checkbox"
          ${todo.completed ? 'checked' : ''}
          id="todo-${todo.id}"
          aria-label="Mark ${todo.title} as ${todo.completed ? 'active' : 'completed'}"
        >
        <label for="todo-${todo.id}">${escapeHtml(todo.title)}</label>
        <button
          class="destroy"
          aria-label="Delete ${todo.title}"
        ></button>
      </div>
      <input
        class="edit"
        value="${escapeHtml(todo.title)}"
        aria-label="Edit ${todo.title}"
      >
    </li>
  `).join('');

  // Attach event listeners
  filtered.forEach(todo => {
    const li = todoList.querySelector(`[data-id="${todo.id}"]`);
    if (!li) return;

    // Toggle checkbox
    const checkbox = li.querySelector('.toggle');
    checkbox.addEventListener('change', () => toggleTodo(todo.id));

    // Delete button
    const deleteBtn = li.querySelector('.destroy');
    deleteBtn.addEventListener('click', () => removeTodo(todo.id));

    // Double-click to edit
    const label = li.querySelector('label');
    label.addEventListener('dblclick', () => startEdit(todo.id));

    // Edit input
    const editInput = li.querySelector('.edit');
    editInput.addEventListener('blur', () => finishEdit(todo.id, editInput.value));
    editInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        finishEdit(todo.id, editInput.value);
      } else if (e.key === 'Escape') {
        cancelEdit();
      }
    });

    // Auto-focus edit input if editing
    if (editingId === todo.id) {
      editInput.focus();
      editInput.select();
    }
  });
}

function renderFooter() {
  const footer = document.getElementById('footer');
  const countEl = document.getElementById('count');
  const countTextEl = document.getElementById('count-text');
  const clearBtn = document.getElementById('clear-completed');

  const activeCount = todos.filter(t => !t.completed).length;
  const completedCount = todos.filter(t => t.completed).length;

  // Show/hide footer
  if (todos.length === 0) {
    footer.style.display = 'none';
    return;
  }

  footer.style.display = 'block';

  // Update count
  countEl.textContent = activeCount;
  countTextEl.textContent = activeCount === 1 ? 'item' : 'items';

  // Update filter links
  const filterLinks = footer.querySelectorAll('.filters a');
  filterLinks.forEach(link => {
    const href = link.getAttribute('href');
    const filterName = href.replace('#/', '') || 'all';

    if (filterName === filter) {
      link.classList.add('selected');
      link.setAttribute('aria-current', 'page');
    } else {
      link.classList.remove('selected');
      link.removeAttribute('aria-current');
    }
  });

  // Show/hide clear completed button
  if (completedCount > 0) {
    clearBtn.style.display = 'block';
    clearBtn.textContent = `Clear completed (${completedCount})`;
  } else {
    clearBtn.style.display = 'none';
  }
}

// ─── Editing ──────────────────────────────────────────────────────────────────

function startEdit(id) {
  editingId = id;
  render();
}

function finishEdit(id, newTitle) {
  if (editingId !== id) return;

  editingId = null;
  editTodo(id, newTitle);
}

function cancelEdit() {
  editingId = null;
  render();
}

// ─── Utilities ────────────────────────────────────────────────────────────────

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ─── Event Listeners ──────────────────────────────────────────────────────────

function setupEventListeners() {
  // Add todo form
  const form = document.getElementById('todo-form');
  const input = document.getElementById('new-todo');

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const title = input.value.trim();
    if (!title) return;

    addTodo(title);
    input.value = '';
    input.focus();
  });

  // Toggle all
  const toggleAll = document.getElementById('toggle-all');
  toggleAll.addEventListener('change', toggleAll);

  // Clear completed
  const clearBtn = document.getElementById('clear-completed');
  clearBtn.addEventListener('click', clearCompleted);

  // Filter links
  window.addEventListener('hashchange', () => {
    const hash = window.location.hash.replace('#/', '') || 'all';
    setFilter(hash);
  });

  // Set initial filter from URL
  const initialHash = window.location.hash.replace('#/', '') || 'all';
  setFilter(initialHash);
}

// ─── Initialization ───────────────────────────────────────────────────────────

function init() {
  loadTodos();
  setupEventListeners();
  render();

  // Announce app loaded
  announce('TodoMVC loaded. Add your first todo to get started.');
}

// Start the app
init();
