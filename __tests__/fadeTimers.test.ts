import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Accordion } from "../src/components/accordion.js";
import { Combobox } from "../src/components/combobox.js";
import { CommandPalette } from "../src/components/commandPalette.js";
import { DatePicker } from "../src/components/datePicker.js";
import { Dialog } from "../src/components/dialog.js";
import { Disclosure } from "../src/components/disclosure.js";
import { Dropdown } from "../src/components/dropdown.js";
import { MenuButton } from "../src/components/menuButton.js";
import { Modal } from "../src/components/modal.js";
import { Tabs } from "../src/components/tabs.js";
import { Tooltip } from "../src/components/tooltip.js";

// A fade-out hides its element on a timer. A timer left over from an earlier
// fade must not touch the element once it has been shown again.

const AFTER_FADE = 1000;
const byId = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

interface Fader {
  open(): void;
  close(): void;
  destroy(): void;
}

const trigger = () => byId("trigger");
const box = () => byId("box");

/** Every component that fades, reduced to open, close and destroy on #box. */
const faders: Record<string, { fade: number; create: () => Fader }> = {
  Accordion: {
    fade: 200,
    create: () => {
      const accordion = new Accordion({ container: byId("container") });
      return {
        open: () => accordion.expandPanel(0),
        close: () => accordion.collapsePanel(0),
        destroy: () => accordion.destroy(),
      };
    },
  },
  Combobox: {
    fade: 200,
    create: () => new Combobox({ input: byId<HTMLInputElement>("input"), listbox: box() }),
  },
  CommandPalette: {
    fade: 150,
    create: () =>
      new CommandPalette({
        overlay: box(),
        dialog: byId("inner"),
        input: byId<HTMLInputElement>("input"),
        listbox: byId("list"),
        statusRegion: byId("status"),
        backdrop: byId("backdrop"),
      }),
  },
  DatePicker: {
    fade: 150,
    create: () =>
      new DatePicker({
        input: byId<HTMLInputElement>("input"),
        dialog: box(),
        toggleButton: trigger(),
        monthYearLabel: byId("status"),
        prevMonthButton: byId("prev"),
        nextMonthButton: byId("next"),
        calendarGrid: byId("list"),
      }),
  },
  Dialog: { fade: 200, create: () => new Dialog({ trigger: trigger(), dialog: box() }) },
  Disclosure: {
    fade: 200,
    create: () => {
      const disclosure = new Disclosure({ trigger: trigger(), content: box() });
      return {
        open: () => disclosure.expand(),
        close: () => disclosure.collapse(),
        destroy: () => disclosure.destroy(),
      };
    },
  },
  Dropdown: { fade: 200, create: () => new Dropdown({ trigger: trigger(), menu: box() }) },
  MenuButton: { fade: 200, create: () => new MenuButton({ trigger: trigger(), menu: box() }) },
  Modal: {
    fade: 200,
    create: () => new Modal({ trigger: trigger(), modal: box(), backdrop: byId("backdrop") }),
  },
  Tabs: {
    fade: 200,
    create: () => {
      const tabs = new Tabs({ tabList: byId("tabs") });
      return {
        open: () => tabs.activateTab(1),
        close: () => tabs.activateTab(0),
        destroy: () => tabs.destroy(),
      };
    },
  },
  Tooltip: {
    fade: 200,
    create: () => {
      const tooltip = new Tooltip({ trigger: trigger(), tooltip: box() });
      return {
        open: () => tooltip.show(),
        close: () => tooltip.hide(),
        destroy: () => tooltip.destroy(),
      };
    },
  },
};

const isShown = () => !box().hidden && box().style.display !== "none";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("matchMedia", () => ({
    matches: false,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
  document.body.innerHTML = `
    <div id="tabs">
      <button role="tab" id="t0" aria-controls="other">One</button>
      <button role="tab" id="t1" aria-controls="box">Two</button>
    </div>
    <div id="container"><button id="trigger" aria-controls="box">Open</button></div>
    <input id="input"><button id="prev"></button><button id="next"></button>
    <div id="backdrop"></div><div id="status"></div><div id="other"></div>
    <div id="box"><div id="inner"><div id="list"><button role="menuitem">Item</button></div></div></div>`;
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe.each(Object.entries(faders))("%s", (_name, { fade, create }) => {
  it("gives a second fade-out its full time", () => {
    const fader = create();
    fader.open();
    vi.advanceTimersByTime(AFTER_FADE);

    fader.close();
    vi.advanceTimersByTime(50);
    fader.open();
    vi.advanceTimersByTime(50);
    fader.close();

    // The first fade's timer would fire partway through this
    vi.advanceTimersByTime(fade - 1);
    expect(isShown()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(isShown()).toBe(false);
    fader.destroy();
  });

  it("finishes hiding and leaves no timer when destroyed mid-fade", () => {
    const fader = create();
    fader.open();
    vi.advanceTimersByTime(AFTER_FADE);
    fader.close();
    vi.advanceTimersByTime(50);
    fader.destroy();
    expect(isShown()).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("does not hide a new instance on the same element", () => {
    const old = create();
    old.open();
    vi.advanceTimersByTime(AFTER_FADE);
    old.close();
    old.destroy();

    const fader = create();
    fader.open();
    vi.advanceTimersByTime(AFTER_FADE);
    expect(isShown()).toBe(true);
    fader.destroy();
  });
});
