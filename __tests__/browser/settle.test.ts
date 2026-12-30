/**
 * Runs in real Chromium with real timers, once with motion on and once with
 * reduced motion. Each test acts, waits for the fade to finish, and then asks
 * whether a person could read the words. ARIA is checked second: it can say a
 * tab is selected without anything being there to read.
 */
import { afterEach, beforeEach, describe, expect, inject, it } from "vitest";
import { userEvent } from "vitest/browser";
import "../../demo/style-modern.css";
import { Accordion } from "../../src/components/accordion.js";
import { Tabs } from "../../src/components/tabs.js";

declare module "vitest" {
  export interface ProvidedContext {
    reducedMotion: boolean;
  }
}

// The fades take 200ms.
const settle = () => new Promise((resolve) => setTimeout(resolve, 600));
const midFade = () => new Promise((resolve) => setTimeout(resolve, 50));
const byId = (id: string) => document.getElementById(id) as HTMLElement;

/** Whether the element's words are on the screen, opaque and not covered or clipped. */
function canRead(el: HTMLElement): boolean {
  for (let node: Element | null = el; node; node = node.parentElement) {
    if (Number(getComputedStyle(node).opacity) < 1) return false;
  }
  if (!el.innerText.trim() || !el.checkVisibility({ visibilityProperty: true })) return false;
  const range = document.createRange();
  range.selectNodeContents(el);
  const box = range.getBoundingClientRect();
  const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
  return hit !== null && el.contains(hit);
}

const readable = () =>
  Array.from(document.querySelectorAll<HTMLElement>(".words"))
    .filter(canRead)
    .map((el) => el.innerText);

let component: Tabs | Accordion | undefined;

afterEach(() => {
  component?.destroy();
  component = undefined;
  document.body.innerHTML = "";
});

it("runs with the motion setting it claims to", () => {
  expect(matchMedia("(prefers-reduced-motion: reduce)").matches).toBe(inject("reducedMotion"));
});

describe("Tabs", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="tabs">
        <button role="tab" id="t0" aria-controls="p0">One</button>
        <button role="tab" id="t1" aria-controls="p1">Two</button>
      </div>
      <div id="p0"><p class="words">First words</p></div>
      <div id="p1" hidden><p class="words">Second words</p></div>`;
    component = new Tabs({ tabList: byId("tabs") });
  });

  const selected = () =>
    Array.from(document.querySelectorAll('[aria-selected="true"]')).map((tab) => tab.id);

  it("shows the first panel's words after setup", async () => {
    await settle();
    expect(readable()).toEqual(["First words"]);
    expect(selected()).toEqual(["t0"]);
  });

  it("shows the new panel's words after a click", async () => {
    await userEvent.click(byId("t1"));
    await settle();
    expect(readable()).toEqual(["Second words"]);
    expect(selected()).toEqual(["t1"]);
  });

  it("shows the new panel's words after an arrow key", async () => {
    byId("t0").focus();
    await userEvent.keyboard("{ArrowRight}");
    await settle();
    expect(readable()).toEqual(["Second words"]);
    expect(selected()).toEqual(["t1"]);
  });

  it("keeps the words when the open tab is clicked", async () => {
    await userEvent.click(byId("t1"));
    await settle();
    await userEvent.click(byId("t1"));
    await settle();
    expect(readable()).toEqual(["Second words"]);
    expect(selected()).toEqual(["t1"]);
  });

  it("keeps the words when the user comes back mid-fade", async () => {
    await settle();
    byId("t1").click();
    await midFade();
    byId("t0").click();
    await settle();
    expect(readable()).toEqual(["First words"]);
    expect(selected()).toEqual(["t0"]);
  });
});

describe("Accordion", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="accordion">
        <button id="h0" aria-controls="s0">One</button>
        <div id="s0"><p class="words">First words</p></div>
        <button id="h1" aria-controls="s1">Two</button>
        <div id="s1"><p class="words">Second words</p></div>
      </div>`;
    component = new Accordion({ container: byId("accordion") });
  });

  const expanded = () =>
    Array.from(document.querySelectorAll('[aria-expanded="true"]')).map((header) => header.id);

  it("shows a section's words after it opens", async () => {
    await userEvent.click(byId("h0"));
    await settle();
    expect(readable()).toEqual(["First words"]);
    expect(expanded()).toEqual(["h0"]);
  });

  it("shows only the newly opened section's words", async () => {
    await userEvent.click(byId("h0"));
    await settle();
    await userEvent.click(byId("h1"));
    await settle();
    expect(readable()).toEqual(["Second words"]);
    expect(expanded()).toEqual(["h1"]);
  });

  it("removes the words after a section closes", async () => {
    await userEvent.click(byId("h0"));
    await settle();
    await userEvent.click(byId("h0"));
    await settle();
    expect(readable()).toEqual([]);
    expect(expanded()).toEqual([]);
  });

  it("keeps the words when a section is reopened mid-fade", async () => {
    byId("h0").click();
    await settle();
    byId("h0").click();
    await midFade();
    byId("h0").click();
    await settle();
    expect(readable()).toEqual(["First words"]);
    expect(expanded()).toEqual(["h0"]);
  });
});
