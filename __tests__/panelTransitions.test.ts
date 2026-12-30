import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { Accordion } from "../src/components/accordion.js";
import { Tabs } from "../src/components/tabs.js";

// Motion is on here: panels are hidden on a timer, after their fade-out.
const AFTER_FADE = 1000;

const byId = (id: string) => document.getElementById(id) as HTMLElement;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  document.body.innerHTML = `
    <input id="search">
    <div id="tabs">
      <button role="tab" id="t0" aria-controls="p0">One</button>
      <button role="tab" id="t1" aria-controls="p1">Two</button>
    </div>
    <div id="p0"></div>
    <div id="p1"></div>
    <div id="accordion">
      <button id="h0" aria-controls="s0">Section</button>
      <div id="s0"></div>
    </div>`;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("Tabs with motion enabled", () => {
  const visible = () => ["p0", "p1"].filter((id) => !byId(id).hidden);

  it("keeps the first panel visible after setup", () => {
    new Tabs({ tabList: byId("tabs") });
    vi.advanceTimersByTime(AFTER_FADE);
    expect(visible()).toEqual(["p0"]);
  });

  it("keeps the panel visible when its tab is activated again", () => {
    const tabs = new Tabs({ tabList: byId("tabs") });
    tabs.activateTab(1);
    vi.advanceTimersByTime(AFTER_FADE);
    byId("t1").click();
    vi.advanceTimersByTime(AFTER_FADE);
    expect(visible()).toEqual(["p1"]);
    expect(byId("p1").style.opacity).toBe("1");
  });

  it("keeps the panel visible when returning to it mid-fade", () => {
    const tabs = new Tabs({ tabList: byId("tabs") });
    tabs.activateTab(1);
    vi.advanceTimersByTime(50);
    tabs.activateTab(0);
    vi.advanceTimersByTime(AFTER_FADE);
    expect(visible()).toEqual(["p0"]);
  });

  it("does nothing at all when the active tab is activated again", () => {
    const onTabChange = vi.fn();
    const tabs = new Tabs({ tabList: byId("tabs"), onTabChange });
    vi.advanceTimersByTime(AFTER_FADE);
    onTabChange.mockClear();
    byId("search").focus();
    const before = document.body.innerHTML;
    const timers = vi.getTimerCount();

    byId("t0").click();
    tabs.activateTab(0);

    expect(vi.getTimerCount()).toBe(timers);
    expect(onTabChange).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(byId("search"));
    vi.advanceTimersByTime(AFTER_FADE);
    expect(document.body.innerHTML).toBe(before);
  });

  it("does not take focus during setup", () => {
    byId("search").focus();
    new Tabs({ tabList: byId("tabs") });
    expect(document.activeElement).toBe(byId("search"));
  });

  it("still reports the initial tab during setup", () => {
    const onTabChange = vi.fn();
    new Tabs({ tabList: byId("tabs"), onTabChange });
    expect(onTabChange.mock.calls).toEqual([[0]]);
  });
});

describe("Accordion with motion enabled", () => {
  it("keeps a panel visible when it is reopened mid-fade", () => {
    new Accordion({ container: byId("accordion") });
    byId("h0").click();
    vi.advanceTimersByTime(AFTER_FADE);
    byId("h0").click();
    vi.advanceTimersByTime(50);
    byId("h0").click();
    vi.advanceTimersByTime(AFTER_FADE);
    expect(byId("h0").getAttribute("aria-expanded")).toBe("true");
    expect(byId("s0").hidden).toBe(false);
  });

  it("still hides a collapsed panel after the fade", () => {
    new Accordion({ container: byId("accordion") });
    byId("h0").click();
    byId("h0").click();
    vi.advanceTimersByTime(AFTER_FADE);
    expect(byId("s0").hidden).toBe(true);
  });
});
