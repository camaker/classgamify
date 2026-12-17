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
      className="flex items-center justify-between gap-3 rounded-xl border border-primary/40 bg-primary/5 px-4 py-2 print:hidden"
      data-testid="shared-link-banner"
    >
      <div className="min-w-0">
        <p className="font-medium text-primary text-xs">Shared with you</p>
        <p className="font-semibold text-base">
          {broken ? 'Part of this link is missing' : title}
        </p>
        <p className="min-h-10 text-muted-foreground text-sm leading-5 sm:min-h-5">
          {broken
            ? 'The list could not be opened. Ask the sender to share it again, or start with the example below.'
            : link?.status === 'ready'
              ? description(link.lines.length)
              : 'Opening the list...'}
        </p>
      </div>
      {broken ? null : <div className="shrink-0">{action}</div>}
    </section>
  );
}
