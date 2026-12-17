/**
 * Optional publisher branding (e.g. the BizzMine logo) shown on every generated
 * document, on screen and in Word exports.
 *
 * It is switched on at build time only: `npm run build:bizzmine` (or
 * `npm run dev:bizzmine`) sets VITE_PUBLISHER=bizzmine. In a normal build the
 * condition below is false at compile time, so the logo is not bundled at all.
 */
export interface Publisher {
  name: string;
  logoSvgUrl: string;
  logoPngUrl: string;
  /** width / height of the logo */
  ratio: number;
}

let current: Publisher | null = null;
let pngBytes: Promise<Uint8Array | null> | null = null;

export const getPublisher = () => current;

export const loadPublisher = async () => {
  if (import.meta.env.VITE_PUBLISHER === 'bizzmine') current = (await import('./bizzmine')).default;
  return current;
};

/** PNG bytes of the publisher logo, for Word exports. */
export const publisherPng = () => {
  if (!current) return Promise.resolve(null);
  pngBytes ??= fetch(current.logoPngUrl)
    .then((r) => r.arrayBuffer())
    .then((b) => new Uint8Array(b))
    .catch(() => null);
  return pngBytes;
};
