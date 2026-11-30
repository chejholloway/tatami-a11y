# TodoMVC — tatami-a11y

Classic TodoMVC implementation using tatami-a11y for accessibility.

---

## Features

- ✅ Accessible form inputs with proper labels
- ✅ Keyboard navigation (Tab, Enter, Escape)
- ✅ Screen reader announcements for state changes
- ✅ Focus management
- ✅ 100% keyboard operable

---

## Tech Stack

- Vanilla JavaScript (no framework)
- tatami-a11y (Modal, Toast, Dropdown)
- Vite (build tool)

---

## Running Locally

```bash
pnpm install
pnpm dev
```

Open [http://localhost:5173](http://localhost:5173)

---

## Accessibility Features

### Add Todo
- Label: "What needs to be done?"
- Announces: "Task added" on successful creation
- Focus: Remains on input after adding

### Toggle Todo
- Keyboard: Space or Enter to toggle
- Announces: "Task completed" or "Task uncompleted"
- Visual: Strikethrough + different color

### Delete Todo
- Keyboard: Focus item, press Delete key
- Confirms via Modal: "Are you sure?"
- Announces: "Task deleted"
- Focus: Moves to next item or input

### Filter Tabs
- Keyboard: Arrow keys to navigate
- Announces: "Showing X active tasks" on filter change

---

## Screen Reader Testing

Tested with:
- NVDA 2024.1 (Windows)
- VoiceOver (macOS)

See `docs/SCREEN_READER_TESTING.md` for full results.

---

## Code Highlights

```js
import { tatami } from 'tatami-a11y/adapters/tatami.js';
import { Modal, Toast } from 'tatami-a11y';

// Confirm deletion with accessible modal
const confirmModal = tatami(Modal, {
  trigger: deleteBtn,
  modal: confirmDialog,
});

deleteBtn.addEventListener('click', () => {
  confirmModal.open();
});

// Announce task addition
const addTodo = (text) => {
  todos.push({ id: crypto.randomUUID(), text, completed: false });
  Toast.show(`Task added: ${text}`);
  render();
};
```

---

## Live Demo

[https://tatami-a11y-todomvc.surge.sh](https://tatami-a11y-todomvc.surge.sh)

---

## License

MIT
