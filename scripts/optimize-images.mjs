/* global console */
import { readdir, rename, rm, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const roots = ["public/images/players", "public/images/team-logos"];
const maxInputBytes = 200 * 1024;
const maxDimension = 512;
const supported = new Set([".png", ".jpg", ".jpeg"]);

async function findImages(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await findImages(fullPath)));
    else if (supported.has(path.extname(entry.name).toLowerCase())) {
      files.push(fullPath);
    }
  }
  return files;
}

let beforeBytes = 0;
let afterBytes = 0;
let optimized = 0;
let skipped = 0;

for (const root of roots) {
  for (const file of await findImages(root)) {
    const input = await stat(file);
    if (input.size <= maxInputBytes) {
      skipped += 1;
      continue;
    }

    const extension = path.extname(file).toLowerCase();
    const temporary = path.join(
      path.dirname(file),
      `${path.basename(file, path.extname(file))}.optimized${extension}`,
    );

    try {
      const pipeline = sharp(file, { failOn: "none" })
        .rotate()
        .resize({
          width: maxDimension,
          height: maxDimension,
          fit: "inside",
          withoutEnlargement: true,
        });

      if (extension === ".png") {
        await pipeline
          .png({ palette: true, quality: 90, effort: 6 })
          .toFile(temporary);
      } else {
        await pipeline.jpeg({ quality: 84, mozjpeg: true, progressive: true }).toFile(temporary);
      }

      const output = await stat(temporary);
      if (output.size >= input.size) {
        await rm(temporary, { force: true });
        skipped += 1;
        continue;
      }

      await rename(temporary, file);
      beforeBytes += input.size;
      afterBytes += output.size;
      optimized += 1;
      if (optimized % 10 === 0) {
        console.log(`Optimized ${optimized} images so far...`);
      }
    } catch (error) {
      await rm(temporary, { force: true });
      throw new Error(`Could not optimize ${file}`, { cause: error });
    }
  }
}

const saved = beforeBytes - afterBytes;
console.log(
  `Optimized ${optimized} images; saved ${(saved / 1024 / 1024).toFixed(1)} MB. Skipped ${skipped} images.`,
);
