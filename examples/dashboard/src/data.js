export const USERS = [
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice@example.com",
    role: "Admin",
    status: "active",
  },
  {
    id: 2,
    name: "Bob Smith",
    email: "bob@example.com",
    role: "Editor",
    status: "active",
  },
  {
    id: 3,
    name: "Carol Williams",
    email: "carol@example.com",
    role: "Viewer",
    status: "inactive",
  },
  {
    id: 4,
    name: "David Brown",
    email: "david@example.com",
    role: "Editor",
    status: "active",
  },
  {
    id: 5,
    name: "Eve Davis",
    email: "eve@example.com",
    role: "Admin",
    status: "pending",
  },
  {
    id: 6,
    name: "Frank Miller",
    email: "frank@example.com",
    role: "Viewer",
    status: "active",
  },
  {
    id: 7,
    name: "Grace Wilson",
    email: "grace@example.com",
    role: "Editor",
    status: "inactive",
  },
  {
    id: 8,
    name: "Henry Moore",
    email: "henry@example.com",
    role: "Viewer",
    status: "active",
  },
];

export const COMMANDS = [
  {
    id: "new-user",
    label: "New User",
    description: "Create a new user account",
    group: "Actions",
  },
  {
    id: "export-csv",
    label: "Export CSV",
    description: "Export user list to CSV file",
    group: "Actions",
  },
  {
    id: "refresh",
    label: "Refresh Data",
    description: "Reload user data from server",
    group: "Actions",
  },
  {
    id: "settings",
    label: "Settings",
    description: "Open application settings",
    group: "Navigation",
  },
  {
    id: "help",
    label: "Help",
    description: "View help documentation",
    group: "Navigation",
  },
];
