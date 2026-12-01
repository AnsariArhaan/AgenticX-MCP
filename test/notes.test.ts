import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { listNotes, readNote, searchNotes } from "../src/notes.js";

let dir: string;

before(async () => {
    dir = await fs.mkdtemp(path.join(os.tmpdir(), "vault-"));
    await fs.writeFile(path.join(dir, "a.md"), "# A\nAgents use tools in a loop.");
    await fs.mkdir(path.join(dir, "sub"));
    await fs.writeFile(path.join(dir, "sub", "b.md"), "# B\nMCP is a protocol.");
    await fs.writeFile(path.join(dir, "skip.txt"), "agents in a txt file");
});

after(async () => {
    await fs.rm(dir, { recursive: true, force: true });
});

test("listNotes returns only .md files, with / separators", async () => {
    const notes = (await listNotes(dir)).sort();
    assert.deepEqual(notes, ["a.md", "sub/b.md"]);
});
test("readNote returns the file text", async () => {
    assert.match(await readNote(dir, "sub/b.md"), /MCP is a protocol/);
});

test("readNote refuses a path outside the vault", async () => {
    await assert.rejects(readNote(dir, "../x.md"), /outside the vault/);
});

test("searchNotes finds a hit, case-insensitive, with snippet", async () => {
    const hits = await searchNotes(dir, "AGENTS");
    assert.equal(hits.length, 1);
    assert.equal(hits[0].path, "a.md");
    assert.match(hits[0].snippet, /Agents use tools/);
});

test("searchNotes ignores non-.md files and returns [] on no match", async () => {
    assert.deepEqual(await searchNotes(dir, "txt file"), []);
    assert.deepEqual(await searchNotes(dir, "zzzz-nothing"), []);
});