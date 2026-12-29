import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  platform: "android",
  save: vi.fn(),
  writeFile: vi.fn(),
  canShare: vi.fn(),
  share: vi.fn(),
}));
vi.mock("@capacitor/core", () => ({
  Capacitor: { getPlatform: () => mocks.platform },
  registerPlugin: () => ({ save: mocks.save }),
}));
vi.mock("@capacitor/filesystem", () => ({
  Directory: { Documents: "DOCUMENTS", Cache: "CACHE" },
  Filesystem: { writeFile: mocks.writeFile },
}));
vi.mock("@capacitor/share", () => ({
  Share: { canShare: mocks.canShare, share: mocks.share },
}));
import { exportNativePoster, posterPngBase64 } from "./nativePosterExport";

const png = "data:image/png;base64,iVBORw0KGgo=";
beforeEach(() => {
  vi.clearAllMocks();
  mocks.platform = "android";
  mocks.save.mockResolvedValue({ saved: true });
  mocks.writeFile.mockResolvedValue({ uri: "file:///cache/fixture.png" });
  mocks.canShare.mockResolvedValue({ value: true });
  mocks.share.mockResolvedValue({});
});

describe("native poster export", () => {
  it("saves an Android PNG using the system document picker", async () => {
    await expect(
      exportNativePoster("download", png, "cup-9x16.png", "Cup"),
    ).resolves.toContain("saved");
    expect(mocks.save).toHaveBeenCalledWith({
      fileName: "cup-9x16.png",
      base64: "iVBORw0KGgo=",
    });
    expect(mocks.writeFile).not.toHaveBeenCalled();
  });
  it("does not report success when the Android picker is cancelled", async () => {
    mocks.save.mockResolvedValue({ saved: false });
    await expect(
      exportNativePoster("download", png, "cup.png", "Cup"),
    ).resolves.toBeNull();
  });
  it("writes only user-generated PNG files to the iOS Documents folder", async () => {
    mocks.platform = "ios";
    await expect(
      exportNativePoster("download", png, "../cup.png", "Cup"),
    ).resolves.toContain("Files");
    expect(mocks.writeFile).toHaveBeenCalledWith(
      expect.objectContaining({
        directory: "DOCUMENTS",
        path: expect.stringMatching(/^CORE Exports\/-+cup-\d+\.png$/),
        recursive: true,
      }),
    );
  });
  it("passes a real cached file URI to native share", async () => {
    await exportNativePoster("share", png, "cup.png", "Cup");
    expect(mocks.writeFile).toHaveBeenCalledWith(
      expect.objectContaining({ directory: "CACHE" }),
    );
    expect(mocks.share).toHaveBeenCalledWith(
      expect.objectContaining({ files: ["file:///cache/fixture.png"] }),
    );
  });
  it("fails clearly when share is unavailable and rejects invalid images", async () => {
    mocks.canShare.mockResolvedValue({ value: false });
    await expect(
      exportNativePoster("share", png, "cup.png", "Cup"),
    ).rejects.toThrow("unavailable");
    expect(() => posterPngBase64("data:text/plain;base64,abc")).toThrow(
      "Invalid PNG",
    );
  });
});
