# Security Policy

## Supported Versions

We release patches for security vulnerabilities in the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 1.2.x   | :white_check_mark: |
| < 1.2   | :x:                |

---

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to:

**chejholloway@protonmail.com**

You should receive a response within 48 hours. If for some reason you do not, please follow up via email to ensure we received your original message.

---

## What to Include

Please include the following information in your report:

- **Description:** A clear description of the vulnerability
- **Impact:** What an attacker could do if they exploit this
- **Steps to Reproduce:** Detailed steps to reproduce the issue
- **Affected Versions:** Which versions are affected
- **Proof of Concept:** Code or screenshots demonstrating the issue (if applicable)
- **Suggested Fix:** Any ideas for how to fix it (optional)

---

## Security Assessment

tatami-a11y is a client-side accessibility library with:

- **No backend:** All code runs in the browser
- **No data collection:** We don't collect or transmit user data
- **No external requests:** Zero network activity
- **No third-party dependencies:** Zero runtime dependencies

### Potential Security Concerns

While the library itself doesn't handle sensitive data, here are areas to watch:

1. **DOM Manipulation**
   - Components manipulate the DOM (adding ARIA attributes, managing focus)
   - Risk: If user-provided content isn't sanitized, XSS could occur
   - **Mitigation:** Always sanitize user input before passing to components

2. **Focus Management**
   - Components trap and move focus programmatically
   - Risk: Malicious focus trapping could lock users out
   - **Mitigation:** Always provide Escape key handlers and close buttons

3. **Event Listeners**
   - Components attach global event listeners (keyboard shortcuts, etc.)
   - Risk: Event listener leaks if `destroy()` not called
   - **Mitigation:** Always call `destroy()` when components are removed

---

## Best Practices for Users

**When using tatami-a11y:**

1. **Sanitize user input** before passing to components
   ```js
   // DON'T — XSS vulnerability
   modal.modal.innerHTML = userInput;
   
   // DO — sanitize first
   modal.modal.textContent = userInput; // or use a sanitization library
   ```

2. **Always call `destroy()`** to prevent memory leaks
   ```js
   const modal = new Modal({ trigger, modal });
   // ... later
   modal.destroy(); // cleanup listeners
   ```

3. **Don't expose component instances globally**
   ```js
   // DON'T
   window.myModal = new Modal(...);
   
   // DO — keep scoped
   const modal = new Modal(...);
   ```

---

## Disclosure Policy

When we receive a security bug report, we will:

1. **Confirm** the problem and determine affected versions
2. **Audit** code to find similar problems
3. **Prepare fixes** for all supported versions
4. **Release** patch versions as soon as possible
5. **Publish** a security advisory on GitHub

**We aim to:**
- Respond within 48 hours
- Release a patch within 7 days for critical issues
- Credit reporters (unless they prefer anonymity)

---

## Security Updates

Security updates will be released as:
- **Patch versions** (e.g., 1.2.1 → 1.2.2)
- Tagged with `security` label in release notes
- Announced via GitHub Security Advisories

**To stay updated:**
- Watch this repo for security advisories
- Monitor the [Releases](https://github.com/chejholloway/tatami-a11y/releases) page
- Subscribe to GitHub notifications

---

## Security Hall of Fame

We appreciate security researchers who help keep tatami-a11y safe:

<!-- List of contributors who reported vulnerabilities -->
*No vulnerabilities reported yet*

---

## Questions?

If you have questions about this policy, open a [Discussion](https://github.com/chejholloway/tatami-a11y/discussions).

---

**Thank you for helping keep tatami-a11y and its users safe!**
