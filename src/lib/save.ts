import { saveAs } from 'file-saver';

/**
 * Save a generated file. On a normal web host this is a plain browser download.
 * When the app runs as a hosted Claude artifact (sandboxed frame), downloads go
 * through the platform's `downloads` capability instead.
 */
type DownloadsNs = { save: (r: { filename: string; data: Blob | string }) => Promise<unknown> };
type ClaudeGlobal = { use: (name: string) => Promise<unknown> };

export const inFrame = () => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

let downloads: Promise<DownloadsNs | null> | null = null;
const getDownloads = () => {
  const c = (window as unknown as { claude?: ClaudeGlobal }).claude;
  if (!c?.use) return Promise.resolve(null);
  downloads ??= c.use('downloads').then((d) => (d as DownloadsNs) ?? null).catch(() => null);
  return downloads;
};

export const saveFile = async (data: Blob, filename: string) => {
  const d = inFrame() ? await getDownloads() : null;
  if (d) {
    try {
      await d.save({ filename, data });
    } catch (e) {
      const code = (e as { code?: string }).code;
      if (code === 'declined') return;
      throw new Error((e as { message?: string }).message || code || 'Download unavailable');
    }
    return;
  }
  saveAs(data, filename);
};
