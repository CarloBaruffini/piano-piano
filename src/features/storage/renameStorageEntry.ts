/**
 * Moves a `localStorage` entry to a new key, so data saved under an old name survives a rename.
 * An entry already saved under the new key wins. Call it before creating the store that reads `to`.
 */
export function renameStorageEntry(from: string, to: string): void {
  try {
    const saved = localStorage.getItem(from);
    if (saved === null) return;
    if (localStorage.getItem(to) === null) localStorage.setItem(to, saved);
    localStorage.removeItem(from);
  } catch {
    // Storage can be blocked or full: the app then starts from its defaults.
  }
}
