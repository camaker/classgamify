/**
 * PVUV page analytics (https://www.pvuv.ai), connected through the GeFeiSites
 * engine. Rendered into <head> during SSR so it counts first page views
 * without waiting for hydration; production builds only, so `vite dev` and
 * the E2E suite (which runs on the dev server) never report.
 */
const PVUV_SITE_ID = 'PibZERuc';

export function PvuvAnalytics() {
  if (!import.meta.env.PROD) return null;

  return (
    <script
      defer
      src="https://www.pvuv.ai/f.js"
      data-site={PVUV_SITE_ID}
      data-api="https://in.pvuv.ai"
    />
  );
}
