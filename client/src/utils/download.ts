/** Trigger a browser download for a Blob or data URL. */
export function downloadFile(source: Blob | string, filename: string): void {
  const url = typeof source === 'string' ? source : URL.createObjectURL(source);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  if (typeof source !== 'string') {
    URL.revokeObjectURL(url);
  }
}

export function downloadJson(data: unknown, filename: string): void {
  downloadFile(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }), filename);
}
