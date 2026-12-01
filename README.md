# vault-search-mcp

A small MCP (Model Context Protocol) server that lets an AI client search and read the markdown notes in a folder, read-only.

It exposes two tools over stdio:

| Tool | What it does |
| --- | --- |
| `search_notes` | Case-insensitive text search over all `.md` files in the vault. Returns each match's path and a short snippet. |
| `read_note` | Returns the text of one note by its path inside the vault. |

## Safety rules

- Read-only. There is no write or delete tool.
- Only `.md` files can be read.
- A path must stay inside the vault. `../` escapes, absolute paths outside the vault, and symlinks or junctions that point outside are refused.

## Setup

Needs Node.js 22 or newer.

```
git clone https://github.com/AnsariArhaan/AgenticX-MCP.git
cd vault-search-mcp
npm install
```

## Run

By default the server uses the `sample-vault` folder. Point it at your own notes with `VAULT_DIR`.

PowerShell:

```
$env:VAULT_DIR = "C:\path\to\your\notes"
npx tsx src/index.ts
```

macOS / Linux:

```
VAULT_DIR=/path/to/your/notes npx tsx src/index.ts
```

The server talks MCP over stdin/stdout, so it waits silently for a client. It logs its vault path to stderr when it starts.

To see it work without any AI app, run the small demo client. It starts the server, lists the tools, searches for "tools", and then tries to read `../package.json` (which gets refused):

```
npx tsx src/try-client.ts
```

To use it from an MCP client, configure the client to launch `node --import tsx src/index.ts` from this folder with `VAULT_DIR` set. I have only tested it with the demo client and the test suite, not with a specific desktop app.

## Tests

```
npm test
```

This runs 16 tests with Node's built-in `node:test` runner (no test framework to install). They are split into four layers:

| Layer | File | What it checks |
| --- | --- | --- |
| 1. Unit | `test/vault.test.ts` | `resolveSafe`: allows a note inside the vault, refuses `../` escapes, refuses a sibling folder with the same name prefix, refuses non-`.md` files. |
| 2. Integration | `test/notes.test.ts` | `listNotes`, `readNote`, `searchNotes` against a temporary folder: nested notes, case-insensitive search, snippets, no match. |
| 3. Protocol | `test/server.test.ts` | Starts the real server over stdio and talks to it with the MCP SDK client: tool list, a search, a read, and a refused path returning `isError`. |
| 4. Security | `test/security.test.ts` | Uppercase `.MD`, absolute paths outside the vault, and a symlink escape. |

## A bug the tests found

The first version of `resolveSafe` only compared path strings. A symlink (or Windows junction) inside the vault that pointed to a folder outside it passed the check, so `read_note` could read a `.md` file from outside the vault.

The symlink test in layer 4 failed, which showed the problem. The fix is in `readNote`: after the string check, resolve both the vault root and the file with `fs.realpath`, and refuse the read if the real file is not under the real root. All 16 tests pass after the fix.

## Limits

- Search is a plain substring match. No ranking, no fuzzy or semantic search, and it reads every note on each query, so it is meant for small vaults.
- Only the first match per note is returned.
- `realpath` followed by `readFile` leaves a tiny window where a link could be swapped between the check and the read. That needs someone with write access to your vault, so I treat it as out of scope.
- Only `.md` files are indexed. Attachments, PDFs and other formats are ignored.
- The tests cover the code paths listed above, not every possible client. No coverage report is included.
