import { useSharedToolLink } from '@/hooks/use-shared-tool-link';
import { getShareLinkMedium } from '@/lib/share-link';
import { trackEvent } from '@/lib/track-event';
import { useEffect, type ReactNode } from 'react';

/**
 * Top of a free tool page for someone who opened a link a person sent: what
 * they got and the one button to use it. The server already renders it, so the
 * page does not jump when the list arrives from the link.
 */
export function SharedToolBanner({
  action,
  description,
  kind,
  title,
}: {
  action: ReactNode;
  description: (lineCount: number) => string;
  /** Category for analytics, never content. */
  kind: string;
  title: string;
}) {
  const link = useSharedToolLink();

  useEffect(() => {
    trackEvent('share_land', {
      land_kind: kind,
      land_via: getShareLinkMedium(window.location.search),
    });
  }, [kind]);

  const broken = link?.status === 'empty' || link?.status === 'incomplete';

  return (
    <section
      className="rounded-xl border border-primary/40 bg-primary/5 p-5 print:hidden"
      data-testid="shared-link-banner"
    >
      <p className="font-medium text-primary text-sm">Shared with you</p>
      <p className="mt-1 font-semibold text-xl">
        {broken ? 'Part of this link is missing' : title}
      </p>
      <p className="mt-1 min-h-12 text-muted-foreground text-sm leading-6 sm:min-h-6">
        {broken
          ? 'The list could not be opened. Ask the sender to share it again, or start with the example below.'
          : link?.status === 'ready'
            ? description(link.lines.length)
            : 'Opening the list...'}
      </p>
      {broken ? null : <div className="mt-4">{action}</div>}
    </section>
  );
}
