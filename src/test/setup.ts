import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

// jsdom has no object-URL support. These are real spies rather than no-ops so a
// test can assert that every preview URL the composer creates is revoked.
export const objectUrls = {
  created: [] as string[],
  revoked: [] as string[],
};

let nextObjectUrlId = 0;

beforeEach(() => {
  objectUrls.created = [];
  objectUrls.revoked = [];
  nextObjectUrlId = 0;

  URL.createObjectURL = vi.fn(() => {
    const url = `blob:stylequest/${(nextObjectUrlId += 1)}`;
    objectUrls.created.push(url);
    return url;
  });
  URL.revokeObjectURL = vi.fn((url: string) => {
    objectUrls.revoked.push(url);
  });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

// jsdom does not implement layout, so matchMedia and scrollTo are missing.
Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => false,
  }),
});

window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;

// jsdom always reports offsetParent as null, which would make the dialog focus
// trap treat every control as hidden. Report the parent element instead so the
// trap sees the same elements a browser would.
Object.defineProperty(HTMLElement.prototype, "offsetParent", {
  get() {
    return this.parentElement;
  },
});

/** Builds a File of a given size and type without allocating real image data. */
export const makeFile = (
  name: string,
  type: string,
  sizeInBytes: number
): File => {
  const file = new File(["x"], name, { type });
  Object.defineProperty(file, "size", { value: sizeInBytes });
  return file;
};
