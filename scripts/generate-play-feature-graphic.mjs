import console from "node:console";
import { Buffer } from "node:buffer";
import sharp from "sharp";
import path from "node:path";
import fs from "node:fs/promises";
import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "docs/store-assets");
await fs.mkdir(dir, { recursive: true });
const logo = await sharp(path.join(root, "public/images/core-wordmark-red.png"))
  .trim()
  .resize(174, 212, { fit: "inside" })
  .png()
  .toBuffer();
const background =
  Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500" viewBox="0 0 1024 500">
<rect width="1024" height="500" fill="#f5f6f8"/>
<path d="M724 0H1024V500H555Z" fill="#e8ebef"/>
<path d="M805 0H862L631 500H574Z" fill="#c8102e"/>
<path d="M984 0H1024V165L874 500H818Z" fill="#111318"/>
<rect x="40" y="130" width="228" height="240" rx="18" fill="#fff" stroke="#dce0e5" stroke-width="2"/>
<g font-family="Arial, sans-serif" fill="#15181d">
<text x="304" y="187" font-size="42" font-weight="800">CORE ESPORTS</text>
<text x="304" y="242" font-size="27" font-weight="700">Follow the competition.</text>
<text x="304" y="285" font-size="25">Scores  ·  Standings</text>
<text x="304" y="321" font-size="25">Rankings  ·  Stories</text>
</g>
<rect x="304" y="355" width="74" height="5" fill="#c8102e"/>
</svg>`);
await sharp(background)
  .composite([{ input: logo, left: 67, top: 144 }])
  .flatten({ background: "#ffffff" })
  .removeAlpha()
  .png()
  .toFile(path.join(dir, "play-feature-1024x500.png"));
console.log("Generated Play feature graphic");
