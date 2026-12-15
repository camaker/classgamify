type PvuvProps = Record<string, string | number | boolean>;
type PvuvWindow = Window & { pvuv?: (...args: unknown[]) => void };

const ONCE_PREFIX = 'pvuv_once:';
const sentThisPage = new Set<string>();

/**
 * Sends one PVUV business event through the `window.pvuv` queue that the root
 * <head> installs before f.js (production builds only, so this is a no-op in
 * `vite dev` and E2E). Call it from real user actions only.
 *
 * Properties hold low-cardinality categories only: no names, links, IDs, or
 * anything a visitor typed.
 *
 * `once` sends the event at most once per browser session under that key, so
 * replays and repeated clicks do not inflate funnels.
 */
export function trackPvuvEvent(
  name: string,
  props?: PvuvProps,
  options: { once?: string } = {}
) {
  if (typeof window === 'undefined') return;
  const pvuv = (window as PvuvWindow).pvuv;
  if (typeof pvuv !== 'function') return;
  if (options.once) {
    const key = `${ONCE_PREFIX}${options.once}`;
    if (sentThisPage.has(key)) return;
    sentThisPage.add(key);
    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, '1');
    } catch {
      // Storage can be unavailable; the in-memory guard still dedupes.
    }
  }

  pvuv('event', name, props);
}
