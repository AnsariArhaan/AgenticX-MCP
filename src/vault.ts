import path from "node:path";

export function resolveSafe(root: string, rel: string): string {
  const base = path.resolve(root);
  const full = path.resolve(base, rel);
  if (full !== base && !full.startsWith(base + path.sep)) {
    throw new Error("Refused: path is outside the vault");
  }
  if (path.extname(full).toLowerCase() !== ".md") {
    throw new Error("Refused: only .md notes can be read");
  }
  return full;
}
