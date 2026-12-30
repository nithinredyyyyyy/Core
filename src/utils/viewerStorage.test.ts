import { expect, it } from "vitest";
import { clearViewerLocalData, viewerStorageKeys } from "./viewerStorage";

it("clears all six viewer preference, profile, favorites and picks keys but leaves unrelated data alone", () => {
  for (const key of Object.values(viewerStorageKeys))
    localStorage.setItem(key, "fixture");
  localStorage.setItem("unrelated-preference", "keep");
  clearViewerLocalData();
  for (const key of Object.values(viewerStorageKeys))
    expect(localStorage.getItem(key)).toBeNull();
  expect(localStorage.getItem("unrelated-preference")).toBe("keep");
});
