import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const client = new Client({ name: "try-client", version: "0.1.0" });
await client.connect(
    new StdioClientTransport({
        command: process.execPath,
        args: ["--import", "tsx", "src/index.ts"],
    }),
);

console.log(await client.listTools());
console.log(await client.callTool({ name: "search_notes", arguments: { query: "tools" } }));
console.log(await client.callTool({ name: "read_note", arguments: { path: "../package.json" } }));
await client.close();