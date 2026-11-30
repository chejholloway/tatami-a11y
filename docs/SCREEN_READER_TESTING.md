# Screen Reader Testing Results

**Status:** ⚠️ In Progress  
**Last Updated:** TBD  
**Goal:** Manual testing of all 16 components with 2+ screen readers

---

## Why Manual Testing Matters

Automated tools like axe-core catch ~30-40% of accessibility issues. The rest require real screen readers and real users. This document tracks manual verification of:

- Correct ARIA attribute announcements
- Logical reading order
- State change announcements
- Keyboard shortcuts
- Focus management

---

## Testing Matrix

| Component | NVDA (Win) | VoiceOver (Mac) | JAWS (Win) | VoiceOver (iOS) | TalkBack (Android) |
|-----------|------------|-----------------|------------|-----------------|-------------------|
| Accordion | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Carousel | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Combobox | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| CommandPalette | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| DatePicker | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Dialog | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Disclosure | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Dropdown | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| MenuButton | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Modal | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| MultiselectListbox | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| ReorderableList | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Tabs | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Toast | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| Tooltip | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |
| TreeView | ⬜ | ⬜ | ⬜ | ⬜ | ⬜ |

**Legend:**
- ⬜ Not tested
- ✅ Passed
- ⚠️ Minor issues (documented below)
- ❌ Critical issues (blocking)

**Minimum Requirement for v2.0:** All 16 components tested with NVDA + VoiceOver (Mac)

---

## Testing Protocol

For each component:

### 1. Navigate to Component
- Use Tab key only (no mouse)
- Verify screen reader announces component type
- Verify role is correct (e.g., "button", "menu", "dialog")

### 2. Activate Interaction
- Press Enter/Space to activate
- Verify state change is announced
- Check that focus remains logical

### 3. Test Keyboard Shortcuts
- Arrow keys (if applicable)
- Escape key (for modals/dropdowns)
- Home/End keys (for lists/grids)
- Tab/Shift+Tab (for focus movement)

### 4. Verify Announcements
- Opening/closing announcements
- State changes (expanded/collapsed, selected/unselected)
- Item counts (e.g., "3 of 10 items selected")
- Error messages

### 5. Check ARIA Attributes
- Use browser DevTools to inspect
- Verify `aria-label`, `aria-labelledby`, `aria-describedby`
- Check `aria-live` regions fire correctly

### 6. Document Issues
- Note any confusing announcements
- Flag missing or incorrect ARIA attributes
- Record unexpected focus behavior

---

## Screen Reader Setup

### NVDA (Windows)

**Free, open-source**

```bash
# Download
https://www.nvaccess.org/download/

# Common shortcuts
NVDA + Space       # Toggle browse/focus mode
NVDA + Down Arrow  # Read next line
NVDA + T           # Read window title
Insert + F7        # Element list
```

### VoiceOver (Mac)

**Built into macOS**

```bash
# Enable
System Preferences > Accessibility > VoiceOver > Enable

# Common shortcuts
VO + Space         # Activate element
VO + Right Arrow   # Next item
VO + U             # Rotor (element list)
VO + Shift + Down  # Interact with element
```

### JAWS (Windows)

**Commercial, most popular**

```bash
# Download (trial available)
https://www.freedomscientific.com/products/software/jaws/

# Common shortcuts
Insert + F5        # Form elements list
Insert + F6        # Headings list
Insert + F7        # Links list
```

### VoiceOver (iOS)

**Built into iOS**

```bash
# Enable
Settings > Accessibility > VoiceOver > On

# Gestures
Swipe right/left   # Next/previous item
Double tap         # Activate
Two-finger swipe   # Scroll
```

### TalkBack (Android)

**Built into Android**

```bash
# Enable
Settings > Accessibility > TalkBack > On

# Gestures
Swipe right/left   # Next/previous item
Double tap         # Activate
Two-finger swipe   # Scroll
```

---

## Test Results Template

```markdown
## Component: [Name]

**Screen Reader:** NVDA 2024.1 / Windows 11  
**Browser:** Chrome 120  
**Date:** 2026-12-01  
**Tester:** @username

### Test Cases

| Test | Expected | Actual | Pass? |
|------|----------|--------|-------|
| Navigate to component | Announces "modal dialog" | ✅ Correct | ✅ |
| Open modal | Announces "dialog opened" | ✅ Correct | ✅ |
| Close with Escape | Focus returns to trigger | ⚠️ Returned to body | ⚠️ |
| Backdrop click | Modal closes | ✅ Correct | ✅ |

### Issues Found

**Issue #1: Focus restoration fails**
- Severity: Medium
- Steps to reproduce: Open modal, delete trigger element, close modal
- Expected: Focus goes to nearest focusable ancestor
- Actual: Focus goes to `<body>`
- Fix: Already handled by `popFocusStack()` fallback chain (verify implementation)

### Overall Result

✅ **Passed** / ⚠️ **Passed with minor issues** / ❌ **Failed**

### Notes

- Modal announces correctly on open/close
- Keyboard navigation works as expected
- Minor issue with focus restoration in edge case
```

---

## Critical Priority (Test These First)

These 5 components are user-facing and high-impact:

1. **Modal** — most common, blocks content
2. **Dropdown** — frequently used, complex focus management
3. **Combobox** — search/filter, needs correct announcements
4. **CommandPalette** — keyboard-heavy, power-user feature
5. **Toast** — notifications, must announce immediately

**Goal:** Get these 5 tested with NVDA + VoiceOver before v2.0 launch.

---

## Common Issues to Watch For

### Focus Management
- Focus trap working? (can't Tab out of modal)
- Focus restoration working? (returns to trigger on close)
- Logical focus order? (Tab moves in reading order)

### Announcements
- State changes announced? (open, close, expand, collapse)
- Item counts announced? ("3 of 10 selected")
- Error messages announced? (via `aria-live="assertive"`)

### ARIA Attributes
- Correct roles? (`role="dialog"`, `role="menu"`, etc.)
- Labels present? (`aria-label` or `aria-labelledby`)
- Descriptions present? (`aria-describedby` for hints)
- Live regions working? (`aria-live="polite"` or `"assertive"`)

### Keyboard Shortcuts
- All documented shortcuts work?
- Unexpected behavior on any key?
- Escape key closes modals/dropdowns?

---

## Expert Review Checklist

Before seeking expert review:

- [ ] All 16 components tested with 2+ screen readers
- [ ] Critical issues fixed (❌ → ✅)
- [ ] Test results documented here
- [ ] Findings incorporated into code
- [ ] Re-test after fixes

**Expert reviewers to contact:**
- [@heydonworks](https://twitter.com/heydonworks) — Heydon Pickering (Inclusive Components)
- [@ericwbailey](https://twitter.com/ericwbailey) — Eric Bailey (a11y advocate)
- [@scottohara](https://twitter.com/scottohara) — Scott O'Hara (a11y specialist)
- [WebAIM](https://webaim.org/) — Professional audit

---

## Resources

- [WAI-ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
- [WebAIM Screen Reader Testing](https://webaim.org/articles/screenreader_testing/)
- [NVDA User Guide](https://www.nvaccess.org/files/nvda/documentation/userGuide.html)
- [VoiceOver User Guide](https://support.apple.com/guide/voiceover/welcome/mac)
- [JAWS Documentation](https://www.freedomscientific.com/training/jaws/)

---

## Update This Document

As you test each component:

1. Update the matrix (⬜ → ✅/⚠️/❌)
2. Add test results using the template
3. Document any issues found
4. Create GitHub issues for bugs
5. Update "Last Updated" date

**Goal:** Complete matrix before v2.0 launch.
