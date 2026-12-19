/** Downloads a typed object as a formatted JSON file. */
export function downloadJsonFile<T>(filename: string, data: T): void {
  const safeName = filename.endsWith('.json') ? filename : `${filename}.json`;
  const blob = new Blob([JSON.stringify(data, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = safeName;
  anchor.click();
  URL.revokeObjectURL(url);
}

/** Reads and parses a user-selected JSON file with safe error reporting. */
export async function readJsonFile<T>(
  file: File
): Promise<{ data?: T; error?: string }> {
  try {
    const raw = await file.text();
    const parsed = JSON.parse(raw) as T;
    if (parsed === null || typeof parsed !== 'object') {
      return { error: 'JSON file must contain an object or array.' };
    }
    return { data: parsed };
  } catch {
    return { error: 'Could not read JSON file. Please verify its syntax.' };
  }
}

/** Generates a clean lowercase filename slug. */
export function toFileSlug(value: string, fallback = 'robotics-data'): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return slug || fallback;
}
