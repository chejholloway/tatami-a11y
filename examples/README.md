# Real-World Examples

Production-ready examples showing tatami-a11y in real applications.

---

## Examples

### 1. TodoMVC (`todomvc/`) ✅

**Classic benchmark app - Vanilla JS**

**Features:**
- Full CRUD operations (create, read, update, delete todos)
- LocalStorage persistence
- Filter by all/active/completed
- Double-click to edit
- Toast notifications for actions
- Screen reader announcements
- Keyboard navigation
- Classic TodoMVC styling

**Components used:**
- `Toast` - Action notifications
- `announce()` - Screen reader announcements

**Lines of code:** ~300 JS + 400 CSS  
**Port:** 3000  

---

### 2. E-Commerce (`ecommerce/`) ✅

**Book store with cart - React**

**Features:**
- Product grid with 6 books
- Add to cart functionality
- Shopping cart modal
- Quantity management
- Remove items from cart
- Checkout flow
- Toast notifications
- Price calculations

**Components used:**
- `Modal` - Shopping cart dialog
- `Toast` - Add/remove notifications
- `tatami()` adapter - React integration

**Lines of code:** ~300 JSX + 400 CSS  
**Port:** 3001  

---

### 3. Admin Dashboard (`dashboard/`) ✅

**User management dashboard - Vue**

**Features:**
- User data table (8 users)
- Real-time filtering and search
- Status filter dropdown (all/active/inactive/pending)
- User statistics cards
- Toggle user status
- Delete users
- Command palette (Ctrl+K)
- Toast notifications
- Screen reader announcements

**Components used:**
- `Dropdown` - Status filter menu
- `CommandPalette` - Ctrl+K command menu
- `Toast` - Action notifications
- `announce()` - Screen reader announcements
- `tatami()` adapter - Vue integration

**Lines of code:** ~400 Vue + 350 CSS  
**Port:** 3002  

---

## Running Examples Locally

Each example is a standalone Vite project:

```bash
# TodoMVC (Vanilla JS)
cd examples/todomvc
pnpm install
pnpm dev
# Opens at http://localhost:3000

# E-Commerce (React)
cd examples/ecommerce
pnpm install
pnpm dev
# Opens at http://localhost:3001

# Dashboard (Vue)
cd examples/dashboard
pnpm install
pnpm dev
# Opens at http://localhost:3002
```

---

## Live Demos

The example apps are not deployed yet. Planned Surge subdomains:

- **TodoMVC:** [https://tatami-a11y-todomvc.surge.sh](https://tatami-a11y-todomvc.surge.sh)
- **E-Commerce:** [https://tatami-a11y-ecommerce.surge.sh](https://tatami-a11y-ecommerce.surge.sh)
- **Dashboard:** [https://tatami-a11y-dashboard.surge.sh](https://tatami-a11y-dashboard.surge.sh)

To deploy an example:
```bash
cd examples/todomvc
pnpm build
npx surge dist tatami-a11y-todomvc.surge.sh
```

---

## What Each Example Demonstrates

| Feature | TodoMVC | E-Commerce | Dashboard |
|---------|---------|------------|-----------|
| **Framework** | Vanilla JS | React | Vue |
| **Components** | Toast | Modal, Toast | Dropdown, CommandPalette, Toast |
| **Adapters** | Direct import | `tatami()` | `tatami()` |
| **ARIA Live** | ✅ announce() | ✅ Toast | ✅ announce(), Toast |
| **Focus Mgmt** | ✅ Editing | ✅ Modal trap | ✅ Command palette |
| **Keyboard Nav** | ✅ Forms | ✅ Modal | ✅ Dropdown, table |
| **State Mgmt** | LocalStorage | React state | Vue ref() |
| **Complexity** | Simple | Medium | Complex |

---

## Accessibility Features

All examples demonstrate:

✅ **Keyboard Navigation** - All functionality accessible via keyboard  
✅ **Screen Reader Support** - Proper ARIA attributes and announcements  
✅ **Focus Management** - Logical focus flow and restoration  
✅ **Live Regions** - Dynamic content changes announced  
✅ **Semantic HTML** - Proper heading hierarchy and landmarks  
✅ **Color Contrast** - WCAG AA compliant  
✅ **Focus Indicators** - Visible focus outlines  

---

## Contributing Examples

Want to add a new example? Great! See [CONTRIBUTING.md](../CONTRIBUTING.md).

Each example should:
- ✅ Be production-ready code
- ✅ Show real-world usage patterns
- ✅ Use at least 1 tatami-a11y component
- ✅ Include ARIA attributes and announcements
- ✅ Have a README with setup instructions
- ✅ Be deployable to Surge or similar

---

## File Structure

```
examples/
├── todomvc/
│   ├── index.html
│   ├── app.js
│   ├── style.css
│   ├── package.json
│   └── README.md
├── ecommerce/
│   ├── index.html
│   ├── src/
│   │   ├── main.jsx
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── data.js
│   ├── package.json
│   └── README.md
├── dashboard/
│   ├── index.html
│   ├── src/
│   │   ├── main.js
│   │   ├── App.vue
│   │   ├── style.css
│   │   └── data.js
│   ├── package.json
│   └── README.md
└── README.md (this file)
```

---

## Technical Details

- **Build tool:** Vite 6.3.5
- **Package manager:** pnpm (or npm/yarn)
- **Node version:** 18+
- **tatami-a11y:** ^2.0.0

---

## Screenshots

📸 **Coming Soon:** Screenshots of each example application

---

## Learn More

- [Main README](../README.md)
- [Documentation](../docs/)
- [Component API](../docs/api/)
- [Best Practices](../docs/BEST_PRACTICES.md)
