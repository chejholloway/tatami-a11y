# CodeSandbox Templates

Ready-to-use CodeSandbox templates for tatami-a11y components.

---

## Available Templates

### Modal Example
Interactive modal dialog with focus trap.

**Features:**
- Focus trap
- Backdrop click to close
- Escape key support
- Focus restoration

📦 **[Open in CodeSandbox](https://codesandbox.io/s/github/chejholloway/tatami-a11y/tree/main/.codesandbox/templates/modal)**

---

### Dropdown Example
Accessible dropdown menu with keyboard navigation.

**Features:**
- Arrow key navigation
- Escape key to close
- Click outside to close
- Proper ARIA attributes

📦 **[Open in CodeSandbox](https://codesandbox.io/s/github/chejholloway/tatami-a11y/tree/main/.codesandbox/templates/dropdown)**

---

## How to Use

1. Click the "Open in CodeSandbox" link
2. CodeSandbox will fork the template
3. Edit the code in the browser
4. Changes reflect live

---

## Creating Your Own

To create a custom example:

1. Copy one of the template directories
2. Modify `index.html` to use your component
3. Update `package.json` dependencies if needed
4. Add custom styles

---

## Local Development

To run a template locally:

```bash
cd .codesandbox/templates/modal
pnpm install
pnpm serve
```

Then open http://localhost:3000

---

## Adding More Templates

We welcome contributions! To add a new template:

1. Create a new directory in `.codesandbox/templates/`
2. Add `package.json`, `index.html`, and `sandbox.config.json`
3. Follow the existing template structure
4. Submit a PR

---

## See Also

- [Main README](../../README.md)
- [Documentation](../../docs/)
- [Examples](../../examples/)
