import "@testing-library/jest-dom/vitest";
import { beforeEach, vi } from "vitest";
import { createElement, type ComponentType } from "react";

const MockBgisDetail: ComponentType<{ item: { name: string } }> = ({ item }) =>
  createElement("h1", null, item.name);

vi.mock("../components/BGIS2026Detail", () => ({
  default: MockBgisDetail,
}));

// IntersectionObserver polyfill for jsdom (used by StatCounter animations)
if (typeof globalThis.IntersectionObserver === "undefined") {
  globalThis.IntersectionObserver = class IntersectionObserver {
    root = null;
    rootMargin = "";
    thresholds = [];
    constructor(
      public callback: IntersectionObserverCallback,
      public options?: IntersectionObserverInit,
    ) {}
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return []; }
  };
}

beforeEach(() => {
  window.localStorage.clear();
  window.history.replaceState({}, "", "/");
  if (!window.matchMedia) {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => undefined,
        removeListener: () => undefined,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        dispatchEvent: () => false,
      }),
    });
  }
});
