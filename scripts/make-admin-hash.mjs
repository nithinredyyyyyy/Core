// Generates a PBKDF2-SHA256 password hash (same format as functions/_utils.ts)
// and a D1 INSERT for an admin_users row. Usage:
//   node scripts/make-admin-hash.mjs "YourStrongPassword"
// Prints the hash and a ready-to-run SQL INSERT. Then run it with:
//   npx wrangler d1 execute core-esports --remote --file=<sql>
// (or --local for local dev). Never commit the plaintext password.
/* global process, console */
import { randomBytes, pbkdf2Sync } from "node:crypto";

const password = process.argv[2];
if (!password) {
  console.error("Usage: node scripts/make-admin-hash.mjs \"<password>\"");
  process.exit(1);
}

const iterations = 100000;
const salt = randomBytes(16);
const derived = pbkdf2Sync(password, salt, iterations, 32, "sha256");
const saltHex = salt.toString("hex");
const hashHex = derived.toString("hex");
const hash = `pbkdf2_sha256$${iterations}$${saltHex}$${hashHex}`;

const email = process.argv[3] ?? "admin@coreesports.gg";
const name = process.argv[4] ?? "Admin";

console.log("# Password hash (store in admin_users.password_hash):");
console.log(hash);
console.log("");
console.log("# Ready-to-run D1 INSERT (replace email/name as needed):");
console.log(
  `INSERT INTO admin_users (id, email, password_hash, name, role) VALUES (` +
    `"admin-${Date.now()}", '${email}', '${hash}', '${name}', 'admin');`,
);
