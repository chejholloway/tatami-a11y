<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { CommandPalette, Dropdown, Toast, announce } from 'tatami-a11y';
import { tatami } from 'tatami-a11y/adapters/tatami.js';
import { USERS, COMMANDS } from './data.js';

// State
const users = ref([...USERS]);
const statusFilter = ref('all');
const searchQuery = ref('');

// Refs
const statusTriggerRef = ref(null);
const statusMenuRef = ref(null);
const commandPaletteInputRef = ref(null);
const commandPaletteResultsRef = ref(null);

// Controllers
let dropdownCtrl = null;
let commandPaletteCtrl = null;

// Setup components
onMounted(() => {
  // Status filter dropdown
  if (statusTriggerRef.value && statusMenuRef.value) {
    dropdownCtrl = tatami(Dropdown, {
      trigger: statusTriggerRef.value,
      menu: statusMenuRef.value,
    });
  }

  // Command palette
  if (commandPaletteInputRef.value && commandPaletteResultsRef.value) {
    commandPaletteCtrl = tatami(CommandPalette, {
      input: commandPaletteInputRef.value,
      results: commandPaletteResultsRef.value,
      hotkey: 'Control+k',
      commands: COMMANDS,
      onExecute: (command) => {
        executeCommand(command);
      },
    });
  }
});

onUnmounted(() => {
  dropdownCtrl?.destroy();
  commandPaletteCtrl?.destroy();
});

// Filtered users
const filteredUsers = computed(() => {
  let result = users.value;

  // Filter by status
  if (statusFilter.value !== 'all') {
    result = result.filter(u => u.status === statusFilter.value);
  }

  // Filter by search
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(u =>
      u.name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query) ||
      u.role.toLowerCase().includes(query)
    );
  }

  return result;
});

// User stats
const stats = computed(() => ({
  total: users.value.length,
  active: users.value.filter(u => u.status === 'active').length,
  inactive: users.value.filter(u => u.status === 'inactive').length,
  pending: users.value.filter(u => u.status === 'pending').length,
}));

// Set filter
const setFilter = (filter) => {
  statusFilter.value = filter;
  dropdownCtrl?.close();
  announce(`Showing ${filter} users`);
};

// Execute command
const executeCommand = (command) => {
  switch (command.id) {
    case 'new-user':
      Toast.show('Opening new user form...', { variant: 'info' });
      announce('Opening new user form');
      break;
    case 'export-csv':
      Toast.show('Exporting users to CSV...', { variant: 'success' });
      announce('Exporting users to CSV');
      break;
    case 'refresh':
      Toast.show('Refreshing user data...', { variant: 'info' });
      announce('Refreshing user data');
      break;
    case 'settings':
      Toast.show('Opening settings...', { variant: 'info' });
      announce('Opening settings');
      break;
    case 'help':
      Toast.show('Opening help documentation...', { variant: 'info' });
      announce('Opening help documentation');
      break;
  }
};

// Delete user
const deleteUser = (userId) => {
  const user = users.value.find(u => u.id === userId);
  if (!user) return;

  if (confirm(`Delete user "${user.name}"?`)) {
    users.value = users.value.filter(u => u.id !== userId);
    Toast.show(`Deleted user: ${user.name}`, { variant: 'success' });
    announce(`Deleted user: ${user.name}`);
  }
};

// Toggle status
const toggleStatus = (userId) => {
  const user = users.value.find(u => u.id === userId);
  if (!user) return;

  const newStatus = user.status === 'active' ? 'inactive' : 'active';
  user.status = newStatus;
  Toast.show(`Updated ${user.name} to ${newStatus}`, { variant: 'success' });
  announce(`Updated ${user.name} status to ${newStatus}`);
};

// Search handler
const handleSearch = () => {
  const count = filteredUsers.value.length;
  announce(`Found ${count} user${count === 1 ? '' : 's'}`);
};
</script>

<template>
  <div class="app">
    <header class="header">
      <div class="header-left">
        <h1>🎛️ Admin Dashboard</h1>
        <p>User Management</p>
      </div>

      <div class="header-right">
        <kbd class="kbd">Ctrl</kbd> + <kbd class="kbd">K</kbd> for commands
      </div>
    </header>

    <div class="stats">
      <div class="stat-card">
        <div class="stat-value">{{ stats.total }}</div>
        <div class="stat-label">Total Users</div>
      </div>
      <div class="stat-card stat-active">
        <div class="stat-value">{{ stats.active }}</div>
        <div class="stat-label">Active</div>
      </div>
      <div class="stat-card stat-inactive">
        <div class="stat-value">{{ stats.inactive }}</div>
        <div class="stat-label">Inactive</div>
      </div>
      <div class="stat-card stat-pending">
        <div class="stat-value">{{ stats.pending }}</div>
        <div class="stat-label">Pending</div>
      </div>
    </div>

    <div class="controls">
      <div class="search-box">
        <label for="search" class="sr-only">Search users</label>
        <input
          id="search"
          type="search"
          v-model="searchQuery"
          @input="handleSearch"
          placeholder="Search users..."
          class="search-input"
        >
      </div>

      <div class="filter-group">
        <button
          ref="statusTriggerRef"
          class="filter-button"
          aria-haspopup="true"
        >
          Status: {{ statusFilter }} ▼
        </button>

        <div
          ref="statusMenuRef"
          class="dropdown-menu"
          role="menu"
          aria-hidden="true"
        >
          <button role="menuitem" @click="setFilter('all')">All</button>
          <button role="menuitem" @click="setFilter('active')">Active</button>
          <button role="menuitem" @click="setFilter('inactive')">Inactive</button>
          <button role="menuitem" @click="setFilter('pending')">Pending</button>
        </div>
      </div>
    </div>

    <div class="table-container">
      <table class="user-table" role="table" aria-label="User list">
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Email</th>
            <th scope="col">Role</th>
            <th scope="col">Status</th>
            <th scope="col">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="user in filteredUsers" :key="user.id">
            <td>{{ user.name }}</td>
            <td>{{ user.email }}</td>
            <td>
              <span class="role-badge">{{ user.role }}</span>
            </td>
            <td>
              <span :class="`status-badge status-${user.status}`">
                {{ user.status }}
              </span>
            </td>
            <td>
              <div class="action-buttons">
                <button
                  @click="toggleStatus(user.id)"
                  class="btn-small btn-toggle"
                  :aria-label="`Toggle status for ${user.name}`"
                >
                  Toggle
                </button>
                <button
                  @click="deleteUser(user.id)"
                  class="btn-small btn-delete"
                  :aria-label="`Delete ${user.name}`"
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      <div v-if="filteredUsers.length === 0" class="empty-state">
        <p>No users found</p>
      </div>
    </div>

    <!-- Command Palette -->
    <div class="command-palette" role="dialog" aria-modal="true" aria-hidden="true">
      <div class="command-palette-backdrop"></div>
      <div class="command-palette-container">
        <input
          ref="commandPaletteInputRef"
          type="text"
          class="command-palette-input"
          placeholder="Type a command..."
          aria-label="Command palette"
        >
        <div
          ref="commandPaletteResultsRef"
          class="command-palette-results"
          role="listbox"
        ></div>
      </div>
    </div>

    <footer class="footer">
      Built with <a href="https://github.com/chejholloway/tatami-a11y">tatami-a11y</a>
    </footer>
  </div>
</template>

<style scoped>
/* Component-specific styles */
.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.header {
  background: white;
  padding: 1.5rem 2rem;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left h1 {
  font-size: 1.75rem;
  color: #1a1a1a;
  margin-bottom: 0.25rem;
}

.header-left p {
  color: #666;
  font-size: 0.9rem;
}

.header-right {
  color: #666;
  font-size: 0.9rem;
}

.kbd {
  background: #f5f5f5;
  border: 1px solid #ccc;
  border-radius: 3px;
  padding: 2px 6px;
  font-family: monospace;
  font-size: 0.85rem;
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  padding: 2rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

.stat-card {
  background: white;
  padding: 1.5rem;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border-left: 4px solid #0066cc;
}

.stat-active {
  border-left-color: #2e7d32;
}

.stat-inactive {
  border-left-color: #d32f2f;
}

.stat-pending {
  border-left-color: #f57c00;
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 0.25rem;
}

.stat-label {
  color: #666;
  font-size: 0.9rem;
}

.controls {
  display: flex;
  gap: 1rem;
  padding: 0 2rem 1rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
}

.search-box {
  flex: 1;
}

.search-input {
  width: 100%;
  padding: 0.75rem 1rem;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
}

.filter-group {
  position: relative;
}

.filter-button {
  padding: 0.75rem 1.5rem;
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  cursor: pointer;
  font-size: 1rem;
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 0.5rem);
  right: 0;
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  min-width: 150px;
  z-index: 10;
  display: none;
}

.dropdown-menu[aria-hidden="false"] {
  display: block;
}

.dropdown-menu button {
  display: block;
  width: 100%;
  padding: 0.75rem 1rem;
  border: none;
  background: none;
  text-align: left;
  cursor: pointer;
}

.dropdown-menu button:hover {
  background: #f5f5f5;
}

.table-container {
  flex: 1;
  padding: 0 2rem 2rem;
  max-width: 1400px;
  margin: 0 auto;
  width: 100%;
  overflow-x: auto;
}

.user-table {
  width: 100%;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  border-collapse: collapse;
}

.user-table th,
.user-table td {
  padding: 1rem;
  text-align: left;
  border-bottom: 1px solid #e0e0e0;
}

.user-table th {
  background: #f5f7fa;
  font-weight: 600;
  color: #333;
}

.role-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  background: #e3f2fd;
  color: #1976d2;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 500;
}

.status-badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 12px;
  font-size: 0.85rem;
  font-weight: 500;
  text-transform: capitalize;
}

.status-active {
  background: #e8f5e9;
  color: #2e7d32;
}

.status-inactive {
  background: #ffebee;
  color: #d32f2f;
}

.status-pending {
  background: #fff3e0;
  color: #f57c00;
}

.action-buttons {
  display: flex;
  gap: 0.5rem;
}

.btn-small {
  padding: 0.4rem 0.8rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85rem;
  font-weight: 500;
}

.btn-toggle {
  background: #0066cc;
  color: white;
}

.btn-delete {
  background: #d32f2f;
  color: white;
}

.empty-state {
  text-align: center;
  padding: 3rem;
  color: #666;
}

.command-palette {
  position: fixed;
  inset: 0;
  z-index: 999;
  display: none;
}

.command-palette[aria-hidden="false"] {
  display: block;
}

.command-palette-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
}

.command-palette-container {
  position: absolute;
  top: 20%;
  left: 50%;
  transform: translateX(-50%);
  background: white;
  border-radius: 8px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  width: 90%;
  max-width: 600px;
}

.command-palette-input {
  width: 100%;
  padding: 1rem 1.5rem;
  border: none;
  border-bottom: 1px solid #e0e0e0;
  font-size: 1.1rem;
  outline: none;
}

.command-palette-results {
  max-height: 400px;
  overflow-y: auto;
}

.footer {
  background: white;
  padding: 1.5rem;
  text-align: center;
  color: #666;
  border-top: 1px solid #e0e0e0;
}

.footer a {
  color: #0066cc;
  text-decoration: none;
}

.footer a:hover {
  text-decoration: underline;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
</style>
