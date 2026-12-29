import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  platform: "android",
  save: vi.fn(),
  writeFile: vi.fn(),
  deleteFile: vi.fn(),
  canShare: vi.fn(),
  share: vi.fn(),
}));
vi.mock("@capacitor/core", () => ({
  Capacitor: { getPlatform: () => mocks.platform },
  registerPlugin: () => ({ save: mocks.save }),
}));
vi.mock("@capacitor/filesystem", () => ({
  Directory: { Documents: "DOCUMENTS", Cache: "CACHE" },
  Filesystem: { writeFile: mocks.writeFile, deleteFile: mocks.deleteFile },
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
  mocks.deleteFile.mockResolvedValue(undefined);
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
      cachePath: expect.stringMatching(/^poster-exports\/cup-9x16-\d+\.png$/),
    });
    expect(mocks.writeFile).toHaveBeenCalledWith({
      path: expect.stringMatching(/^poster-exports\/cup-9x16-\d+\.png$/),
      data: "iVBORw0KGgo=",
      directory: "CACHE",
      recursive: true,
    });
  });
  it("keeps the persisted activity arguments small even for a large poster", async () => {
    const data = "iVBOR" + "A".repeat(2_400_000);
    await exportNativePoster(
      "download",
      "data:image/png;base64," + data,
      "cup.png",
      "Cup",
    );
    expect(mocks.writeFile).toHaveBeenCalledWith(
      expect.objectContaining({ data }),
    );
    expect(JSON.stringify(mocks.save.mock.calls[0][0]).length).toBeLessThan(
      250,
    );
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
  it.each(["ios", "android"])(
    "treats %s share cancellation as neutral and cleans up the temporary PNG",
    async (platform) => {
      mocks.platform = platform;
      mocks.share.mockRejectedValue({ message: "Share canceled" });
      await expect(
        exportNativePoster("share", png, "cup.png", "Cup"),
      ).resolves.toBeNull();
      expect(mocks.deleteFile).toHaveBeenCalledWith({
        path: expect.stringMatching(/^poster-exports\/cup-\d+\.png$/),
        directory: "CACHE",
      });
    },
  );
  it("still rejects real share errors", async () => {
    mocks.platform = "ios";
    mocks.share.mockRejectedValue(new Error("Error sharing item"));
    await expect(
      exportNativePoster("share", png, "cup.png", "Cup"),
    ).rejects.toThrow("Error sharing item");
    expect(mocks.deleteFile).not.toHaveBeenCalled();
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
