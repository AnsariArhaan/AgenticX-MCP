import fs from "node:fs/promises";
import path from "node:path";
import { resolveSafe } from "./vault.js";

export async function listNotes(root: string): Promise<string[]> {
  const entries = await fs.readdir(root, { recursive: true });
  return entries
    .filter((e) => e.toLowerCase().endsWith(".md"))
    .map((e) => e.split(path.sep).join("/"));
}

export async function readNote(root: string, rel: string): Promise<string> {
  const full = resolveSafe(root, rel);
  const realRoot = await fs.realpath(root);
  const realFull = await fs.realpath(full);
  if (realFull !== realRoot && !realFull.startsWith(realRoot + path.sep)) {
    throw new Error("Refused: path is outside the vault");
  }
  return fs.readFile(realFull, "utf8");
}
export async function searchNotes(root: string, query: string) {
  const q = query.toLowerCase();
  const results: { path: string; snippet: string }[] = [];
  for (const rel of await listNotes(root)) {
    const text = await readNote(root, rel);
    const i = text.toLowerCase().indexOf(q);
    if (i !== -1) {
      results.push({ path: rel, snippet: text.slice(Math.max(0, i - 40), i + 80) });
    }
  }
  return results;
}