import { Capacitor, registerPlugin } from "@capacitor/core";
import { Directory, Filesystem } from "@capacitor/filesystem";
import { Share } from "@capacitor/share";

interface PosterSavePlugin {
  save(options: {
    fileName: string;
    cachePath: string;
  }): Promise<{ saved: boolean; fileName?: string }>;
}

const PosterSave = registerPlugin<PosterSavePlugin>("PosterSave");

export function posterPngBase64(dataUrl: string): string {
  const prefix = "data:image/png;base64,";
  if (!dataUrl.startsWith(prefix)) throw new Error("Invalid PNG data");
  const base64 = dataUrl.slice(prefix.length);
  if (!base64.startsWith("iVBOR") || base64.length > 28_000_000)
    throw new Error("Invalid or oversized poster");
  return base64;
}

function safePngName(name: string): string {
  const stem = name.replace(/\.png$/i, "").replace(/[^a-z0-9-]/gi, "-");
  return (stem.slice(0, 150) || "core-esports") + ".png";
}

function uniqueName(name: string): string {
  return safePngName(name).replace(/\.png$/, `-${Date.now()}.png`);
}

export async function exportNativePoster(
  action: "download" | "share",
  dataUrl: string,
  fileName: string,
  title: string,
): Promise<string | null> {
  const data = posterPngBase64(dataUrl);
  const platform = Capacitor.getPlatform();
  const name = safePngName(fileName);

  if (action === "download") {
    if (platform === "android") {
      // The native Android document picker lets the user choose an external
      // destination without asking for broad storage permissions.
      const cachePath = `poster-exports/${uniqueName(name)}`;
      // Only the small relative path is retained when Android saves activity state.
      await Filesystem.writeFile({
        path: cachePath,
        data,
        directory: Directory.Cache,
        recursive: true,
      });
      const result = await PosterSave.save({ fileName: name, cachePath });
      return result.saved ? "PNG saved successfully." : null;
    }
    if (platform === "ios") {
      const path = `CORE Exports/${uniqueName(name)}`;
      await Filesystem.writeFile({
        path,
        data,
        directory: Directory.Documents,
        recursive: true,
      });
      return "PNG saved in Files → On My iPhone/iPad → CORE ESPORTS → CORE Exports.";
    }
    throw new Error("Unsupported native platform");
  }

  const { value: canShare } = await Share.canShare();
  if (!canShare) throw new Error("Sharing is unavailable on this device");
  const cachePath = `poster-exports/${uniqueName(name)}`;
  const { uri } = await Filesystem.writeFile({
    path: cachePath,
    data,
    directory: Directory.Cache,
    recursive: true,
  });
  // Keep the cache file available to an app that actually receives it.
  // Capacitor's native Share plugin explicitly rejects a dismissed sheet with
  // "Share canceled" on both iOS and Android. That is not an export failure.
  try {
    await Share.share({
      title,
      files: [uri],
      dialogTitle: "Share CORE standings",
    });
  } catch (error) {
    const message =
      typeof error === "object" && error !== null && "message" in error
        ? error.message
        : error;
    if (message !== "Share canceled") throw error;
    await Filesystem.deleteFile({
      path: cachePath,
      directory: Directory.Cache,
    }).catch(() => undefined);
    return null;
  }
  return null;
}
