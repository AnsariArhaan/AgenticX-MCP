import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { searchNotes, readNote } from "./notes.js";

const ROOT = process.env.VAULT_DIR ?? "sample-vault";
const server = new McpServer({ name: "vault-search-mcp", version: "0.1.0" });
server.registerTool(
    "search_notes",
    {
        description: "Search the vault's markdown notes for a text query.",
        inputSchema: { query: z.string().min(1).max(200) },
    },
    async ({ query }) => {
        const hits = await searchNotes(ROOT, query);
        return { content: [{ type: "text", text: JSON.stringify(hits, null, 2) }] };
    },
);
server.registerTool(
    "read_note",
    {
        description: "Read one markdown note by its path inside the vault.",
        inputSchema: { path: z.string().min(1).max(300) },
    },
    async ({ path }) => {
        try {
            const text = await readNote(ROOT, path);
            return { content: [{ type: "text", text }] };
        } catch (err) {
            const message = err instanceof Error ? err.message : "Unknown error";
            return { isError: true, content: [{ type: "text", text: message }] };
        }
    },
);
const transport = new StdioServerTransport();
await server.connect(transport);
console.error("vault-search-mcp running, vault:", ROOT);