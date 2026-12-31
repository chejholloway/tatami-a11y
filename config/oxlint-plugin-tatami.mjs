/**
 * Bans replacing setTimeout or setInterval in tests. A mock that calls its
 * callback right away looks like it skips the wait, but it runs the callback
 * before the next line, an order no browser uses. That hid a bug that made tab
 * panels vanish. Vitest's fake timers skip the wait and keep the order.
 */
const TIMERS = new Set(["setTimeout", "setInterval"]);
const MOCKERS = new Set(["spyOn", "stubGlobal"]);

const nameOf = (node) => {
  if (node?.type === "MemberExpression") {
    return node.computed ? node.property.value : node.property.name;
  }
  return node?.type === "Literal" ? node.value : undefined;
};

const noTimerMock = {
  meta: {
    type: "problem",
    docs: { description: "Disallow replacing setTimeout or setInterval in tests" },
    messages: {
      timerMock:
        "Don't replace {{name}}: the test stops running code in the order a browser does. Use vi.useFakeTimers() and vi.advanceTimersByTime().",
    },
  },
  create(context) {
    const report = (node, name) => {
      if (TIMERS.has(name)) context.report({ node, messageId: "timerMock", data: { name } });
    };
    return {
      // vi.spyOn(window, "setTimeout") and vi.stubGlobal("setTimeout", fn)
      CallExpression(node) {
        const mocker = nameOf(node.callee);
        if (!MOCKERS.has(mocker)) return;
        report(node, nameOf(node.arguments[mocker === "spyOn" ? 1 : 0]));
      },
      // window.setTimeout = fn
      AssignmentExpression(node) {
        if (node.left.type === "MemberExpression") report(node, nameOf(node.left));
      },
    };
  },
};

export default {
  meta: { name: "tatami" },
  rules: { "no-timer-mock": noTimerMock },
};
