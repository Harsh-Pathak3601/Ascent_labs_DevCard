/** Small, typed wrappers around Web Storage that never throw. */
type StorageKind = 'local' | 'session';

function getStore(kind: StorageKind): Storage | null {
  try {
    return kind === 'local' ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function readStorage<T>(
  key: string,
  parse: (value: unknown) => T | null,
  kind: StorageKind = 'local',
): T | null {
  const raw = getStore(kind)?.getItem(key);
  if (!raw) return null;
  try {
    return parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: unknown, kind: StorageKind = 'local'): void {
  getStore(kind)?.setItem(key, JSON.stringify(value));
}

export function removeStorage(key: string): void {
  getStore('local')?.removeItem(key);
  getStore('session')?.removeItem(key);
}
