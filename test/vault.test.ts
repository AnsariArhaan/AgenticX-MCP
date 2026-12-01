import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { resolveSafe } from "../src/vault.js";

const root = path.resolve("sample-vault");

test("resolveSafe allows a .md note inside the vault", () => {
    assert.equal(resolveSafe(root, "mcp.md"), path.join(root, "mcp.md"));
});
test("resolveSafe refuses ../ escape", () => {
    assert.throws(() => resolveSafe(root, "../package.json"), /outside the vault/);
});

test("resolveSafe refuses a sibling folder with the same prefix", () => {
    assert.throws(() => resolveSafe(root, "../sample-vault-evil/x.md"), /outside the vault/);
});

test("resolveSafe refuses non-.md files", () => {
    assert.throws(() => resolveSafe(root, "secret.txt"), /only .md/);
});