import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { readNote } from "../src/notes.js";
import { resolveSafe } from "../src/vault.js";

let vault: string;
let outside: string;

before(async () => {
    vault = await fs.mkdtemp(path.join(os.tmpdir(), "vault-"));
    outside = await fs.mkdtemp(path.join(os.tmpdir(), "outside-"));
    await fs.writeFile(path.join(outside, "secret.md"), "TOP SECRET");
});

after(async () => {
    await fs.rm(vault, { recursive: true, force: true });
    await fs.rm(outside, { recursive: true, force: true });
});

test("uppercase .MD extension is allowed", () => {
    assert.doesNotThrow(() => resolveSafe(vault, "NOTE.MD"));
});

test("absolute path outside the vault is refused", () => {
    assert.throws(() => resolveSafe(vault, path.join(outside, "secret.md")), /outside the vault/);
});
test("symlink inside vault pointing outside must not leak", async () => {
    await fs.symlink(outside, path.join(vault, "link"), "junction");
    await assert.rejects(readNote(vault, "link/secret.md"));
});