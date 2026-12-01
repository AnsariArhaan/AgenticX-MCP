import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

let client: Client;

before(async () => {
    const transport = new StdioClientTransport({
        command: process.execPath,
        args: ["--import", "tsx", "src/index.ts"],
        env: { ...process.env, VAULT_DIR: "sample-vault" } as Record<string, string>,
        stderr: "ignore",
    });
    client = new Client({ name: "test-client", version: "0.0.1" });
    await client.connect(transport);
});

after(async () => {
    await client.close();
});

const textOf = (r: any) => r.content[0].text as string;

test("server lists exactly search_notes and read_note", async () => {
    const { tools } = await client.listTools();
    assert.deepEqual(tools.map((t) => t.name).sort(), ["read_note", "search_notes"]);
});
test("search_notes finds MCP note", async () => {
    const r: any = await client.callTool({ name: "search_notes", arguments: { query: "protocol" } });
    const hits = JSON.parse(textOf(r));
    assert.equal(hits[0].path, "mcp.md");
});

test("read_note returns note text", async () => {
    const r: any = await client.callTool({ name: "read_note", arguments: { path: "agents.md" } });
    assert.match(textOf(r), /loop/);
});

test("read_note on ../ path returns isError", async () => {
    const r: any = await client.callTool({ name: "read_note", arguments: { path: "../package.json" } });
    assert.equal(r.isError, true);
});