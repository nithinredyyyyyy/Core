import console from "node:console";
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const android = path.join(root, "android/app/src/main/res");
const ios = path.join(root, "ios/App/App/Assets.xcassets");
const symbol = path.join(root, "public/images/core-symbol-red.png");
const wordmark = path.join(root, "public/images/core-wordmark-red.png");
const white = { r: 255, g: 255, b: 255, alpha: 1 };
const transparent = { r: 0, g: 0, b: 0, alpha: 0 };

async function asset({
  source,
  width,
  height,
  fraction,
  background,
  dest,
  opaque = false,
}) {
  const size = Math.max(1, Math.round(Math.min(width, height) * fraction));
  const logo = await sharp(source)
    .trim()
    .resize(size, size, {
      fit: "inside",
      withoutEnlargement: false,
    })
    .png()
    .toBuffer();
  let result = sharp({
    create: { width, height, channels: 4, background },
  }).composite([{ input: logo, gravity: "centre" }]);
  if (opaque) result = result.flatten({ background: white }).removeAlpha();
  await result.png().toFile(dest + ".tmp");
  await fs.rename(dest + ".tmp", dest);
}

for (const directory of await fs.readdir(android)) {
  const dir = path.join(android, directory);
  if (!directory.startsWith("mipmap-") && !directory.startsWith("drawable"))
    continue;
  for (const file of await fs.readdir(dir)) {
    if (
      !/^ic_launcher(?:_round|_foreground)?\.png$/.test(file) &&
      file !== "splash.png"
    )
      continue;
    const dest = path.join(dir, file);
    const { width, height } = await sharp(dest).metadata();
    const foreground = file === "ic_launcher_foreground.png";
    const splash = file === "splash.png";
    await asset({
      source: splash ? wordmark : symbol,
      width,
      height,
      fraction: splash ? 0.31 : foreground ? 0.58 : 0.68,
      background: foreground ? transparent : white,
      dest,
      opaque: !foreground,
    });
  }
}

await asset({
  source: symbol,
  width: 1024,
  height: 1024,
  fraction: 0.7,
  background: white,
  dest: path.join(ios, "AppIcon.appiconset/AppIcon-512@2x.png"),
  opaque: true,
});

for (const file of await fs.readdir(path.join(ios, "Splash.imageset"))) {
  if (!file.endsWith(".png")) continue;
  const dest = path.join(ios, "Splash.imageset", file);
  const { width, height } = await sharp(dest).metadata();
  await asset({
    source: wordmark,
    width,
    height,
    fraction: 0.19,
    background: white,
    dest,
    opaque: true,
  });
}

// Play Store icon uses the same native brand artwork; no placeholder imagery.
await fs.mkdir(path.join(root, "docs/store-assets"), { recursive: true });
await asset({
  source: symbol,
  width: 512,
  height: 512,
  fraction: 0.7,
  background: white,
  dest: path.join(root, "docs/store-assets/play-icon-512.png"),
  opaque: true,
});
console.log("CORE native launcher and launch assets generated");
