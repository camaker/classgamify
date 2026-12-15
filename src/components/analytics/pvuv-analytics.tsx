/**
 * PVUV page analytics (https://www.pvuv.ai), connected through the GeFeiSites
 * engine. Rendered into <head> during SSR so it counts first page views
 * without waiting for hydration; production builds only, so `vite dev` and
 * the E2E suite (which runs on the dev server) never report.
 */
const PVUV_SITE_ID = 'PibZERuc';

/** Queues `window.pvuv(...)` calls made before f.js loads; f.js replays them. */
export const PVUV_QUEUE_SHIM =
  'window.pvuv=window.pvuv||function(){(window.pvuv.q=window.pvuv.q||[]).push(arguments)}';

export function PvuvAnalytics() {
  if (!import.meta.env.PROD) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: PVUV_QUEUE_SHIM }} />
      <script
        defer
        src="https://www.pvuv.ai/f.js"
        data-site={PVUV_SITE_ID}
        data-api="https://in.pvuv.ai"
      />
    </>
  );
}
