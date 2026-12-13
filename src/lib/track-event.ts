import { shouldLoadAnalyticsInBrowser } from '@/lib/analytics-host';

type EventProperties = Record<string, string | number>;
type AnalyticsWindow = Window & {
  clarity?: (command: 'event', name: string) => void;
  gtag?: (command: 'event', name: string, data: EventProperties) => void;
  plausible?: (name: string, options: { props: EventProperties }) => void;
  umami?: { track?: (name: string, data: EventProperties) => void };
};

const RETRY_DELAY = 1000;
const MAX_ATTEMPTS = 10;

/**
 * Sends one event to whichever of the site's own analytics scripts are on the
 * page. They load when the browser is idle, so early events wait for them.
 * Properties hold categories only: no names, links, or text a visitor typed.
 */
export function trackEvent(name: string, properties: EventProperties = {}) {
  if (!shouldLoadAnalyticsInBrowser()) return;

  const analyticsWindow = window as AnalyticsWindow;
  const senders = new Set<() => boolean>([
    () => {
      if (!analyticsWindow.gtag) return false;
      analyticsWindow.gtag('event', name, properties);
      return true;
    },
    () => {
      if (!analyticsWindow.umami?.track) return false;
      analyticsWindow.umami.track(name, properties);
      return true;
    },
    () => {
      if (!analyticsWindow.plausible) return false;
      analyticsWindow.plausible(name, { props: properties });
      return true;
    },
    () => {
      if (!analyticsWindow.clarity) return false;
      analyticsWindow.clarity('event', name);
      return true;
    },
  ]);

  const send = (attempt: number) => {
    for (const sender of senders) {
      if (sender()) senders.delete(sender);
    }
    if (senders.size > 0 && attempt < MAX_ATTEMPTS) {
      window.setTimeout(() => send(attempt + 1), RETRY_DELAY);
    }
  };

  send(1);
}
