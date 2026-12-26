import console from "node:console";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import process from "node:process";

// Keep the full format:check available. In CI only tolerate byte-identical
// legacy violations (normalizing CRLF for Windows checkouts). Never regenerate
// this baseline automatically. Format a file whenever it is touched.
const baseline = JSON.parse(
  readFileSync("scripts/format-baseline.json", "utf8"),
);
const { scripts } = JSON.parse(readFileSync("package.json", "utf8"));
const globs = Array.from(
  scripts["format:check"].matchAll(/"([^"]+)"/g),
  (m) => m[1],
);
if (!globs.length) throw Error("Missing Prettier inputs");
const check = spawnSync(
  process.execPath,
  ["node_modules/prettier/bin/prettier.cjs", "--list-different", ...globs],
  { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] },
);
if (check.error) throw check.error;
if (check.status !== 0 && check.status !== 1)
  throw Error("Prettier execution failed");
const paths = check.stdout.trim().split(/\r?\n/).filter(Boolean);
if (check.status === 1 && !paths.length)
  throw Error("Prettier failed without a file list");
let legacy = 0;
for (const path of paths) {
  const file = path.replaceAll("\\", "/");
  const contents = readFileSync(file, "utf8").replaceAll("\r\n", "\n");
  if (createHash("sha256").update(contents).digest("hex") === baseline[file])
    legacy++;
  else {
    console.error("Run prettier --write", file);
    process.exitCode = 1;
  }
}
console.log("Unchanged legacy formatting violations:", legacy);
