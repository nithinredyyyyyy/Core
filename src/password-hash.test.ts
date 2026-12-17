import { webcrypto } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  hashPassword,
  verifyPassword,
  isLegacyHash,
} from "../functions/_utils";

// Ensure WebCrypto (with `subtle`) is available regardless of the test environment.
Object.defineProperty(globalThis, "crypto", {
  value: webcrypto,
  configurable: true,
  writable: true,
});

const sha256Hex = async (value: string): Promise<string> => {
  const digest = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(value),
  );
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
};

describe("password hardening", () => {
  it("hashes with the PBKDF2-SHA256 format and verifies round-trips", async () => {
    const hash = await hashPassword("correct horse battery staple");
    expect(hash.startsWith("pbkdf2_sha256$")).toBe(true);
    const parts = hash.split("$");
    expect(parts).toHaveLength(4);
    expect(Number(parts[1])).toBeGreaterThanOrEqual(100000);
    expect(parts[2]).toHaveLength(32); // 16-byte salt
    expect(parts[3]).toHaveLength(64); // 32-byte derived key
    expect(isLegacyHash(hash)).toBe(false);
    expect(await verifyPassword("correct horse battery staple", hash)).toBe(true);
  });

  it("rejects a wrong password against a PBKDF2 hash", async () => {
    const hash = await hashPassword("s3cret");
    expect(await verifyPassword("wrong", hash)).toBe(false);
    expect(await verifyPassword("", hash)).toBe(false);
  });

  it("salts hashes so identical passwords produce different hashes", async () => {
    const a = await hashPassword("same-password");
    const b = await hashPassword("same-password");
    expect(a).not.toBe(b);
    expect(await verifyPassword("same-password", a)).toBe(true);
    expect(await verifyPassword("same-password", b)).toBe(true);
  });

  it("still verifies legacy unsalted SHA-256 hashes and flags them", async () => {
    const legacy = await sha256Hex("legacy-password");
    expect(isLegacyHash(legacy)).toBe(true);
    expect(await verifyPassword("legacy-password", legacy)).toBe(true);
    expect(await verifyPassword("not-the-password", legacy)).toBe(false);
  });

  it("rejects malformed or unknown hash formats", async () => {
    expect(await verifyPassword("anything", "")).toBe(false);
    expect(await verifyPassword("anything", "not-a-hash")).toBe(false);
    expect(await verifyPassword("anything", "pbkdf2_sha256$abc$def$ghi")).toBe(
      false,
    );
    expect(await verifyPassword("anything", "$1$salt$hash")).toBe(false);
  });
});
