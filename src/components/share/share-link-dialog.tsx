import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { createQrMatrix, getQrPath } from '@/lib/qr-code';
import { buildShareLink } from '@/lib/share-link';
import { trackEvent } from '@/lib/track-event';
import { cn } from '@/lib/utils';
import { m } from '@/locale/paraglide/messages';
import { IconCheck, IconCopy, IconShare } from '@tabler/icons-react';
import { useEffect, useMemo, useRef, useState } from 'react';

const QR_QUIET_ZONE = 4;

type ShareLinkDialogProps = {
  description: string;
  /** Category for analytics, never content. */
  kind: string;
  /** Extra line for links that carry something the sender typed. */
  notice?: string;
  onOpenChange: (open: boolean) => void;
  open: boolean;
  title: string;
  /** Absolute link without share tags. */
  url: string;
};

export function ShareLinkDialog({
  description,
  kind,
  notice,
  onOpenChange,
  open,
  title,
  url,
}: ShareLinkDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="print:hidden" data-testid="share-link-dialog">
        <DialogHeader className="pr-8">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        {url ? (
          <ShareLinkPanel kind={kind} notice={notice} title={title} url={url} />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function ShareLinkPanel({
  kind,
  notice,
  title,
  url,
}: Pick<ShareLinkDialogProps, 'kind' | 'notice' | 'title' | 'url'>) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<'idle' | 'copied' | 'blocked'>('idle');
  const canUseApps = typeof navigator.share === 'function';
  // Phones send through apps; on a computer copying is the quicker way.
  const appsFirst =
    canUseApps && window.matchMedia('(pointer: coarse)').matches;
  const copyUrl = buildShareLink(url, 'copy');
  const qrMatrix = useMemo(
    () => createQrMatrix(buildShareLink(url, 'qr')),
    [url]
  );

  useEffect(() => {
    trackEvent('share_view', { share_kind: kind });
  }, [kind]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(copyUrl);
      setStatus('copied');
      trackEvent('share', { share_how: 'copy', share_kind: kind });
    } catch {
      setStatus('blocked');
      inputRef.current?.focus();
      inputRef.current?.select();
      trackEvent('share_copy_blocked');
    }
  };

  const sendWithApp = async () => {
    try {
      await navigator.share({ title, url: buildShareLink(url, 'app') });
      trackEvent('share', { share_how: 'app', share_kind: kind });
    } catch (error) {
      // Closing the system sheet is not a share and not a failure.
      if (error instanceof DOMException && error.name === 'AbortError') return;
      await copyLink();
    }
  };

  const qrSize = qrMatrix ? qrMatrix.length + QR_QUIET_ZONE * 2 : 0;

  return (
    <div className="grid min-w-0 gap-4">
      <div className="grid gap-2">
        <div className="grid gap-2">
          {canUseApps ? (
            <Button
              type="button"
              variant={appsFirst ? 'default' : 'outline'}
              className={cn('h-10 w-full', !appsFirst && 'order-1')}
              onClick={() => void sendWithApp()}
            >
              <IconShare className="size-4" />
              {m.share_dialog_app_cta()}
            </Button>
          ) : null}
          <Button
            type="button"
            variant={appsFirst ? 'outline' : 'default'}
            className="h-10 w-full"
            onClick={() => void copyLink()}
          >
            {status === 'copied' ? (
              <IconCheck className="size-4" />
            ) : (
              <IconCopy className="size-4" />
            )}
            {m.share_dialog_copy_cta()}
          </Button>
        </div>
        <Input
          ref={inputRef}
          readOnly
          value={copyUrl}
          aria-label={m.share_dialog_input_label()}
          className="font-mono text-xs"
          onFocus={(event) => event.target.select()}
        />
        <p
          role="status"
          className="min-h-5 text-xs leading-5 text-muted-foreground"
        >
          {status === 'copied' ? m.share_dialog_copied() : null}
          {status === 'blocked' ? m.share_dialog_copy_blocked() : null}
        </p>
        {notice ? (
          <p className="text-xs leading-5 text-muted-foreground">{notice}</p>
        ) : null}
      </div>
      {qrMatrix ? (
        <figure className="grid justify-items-center gap-2 border-t pt-4">
          <svg
            viewBox={`${-QR_QUIET_ZONE} ${-QR_QUIET_ZONE} ${qrSize} ${qrSize}`}
            role="img"
            aria-label={m.share_dialog_qr_label()}
            shapeRendering="crispEdges"
            className="w-full max-w-60 rounded-md bg-white"
            data-testid="share-link-qr"
          >
            <path d={getQrPath(qrMatrix)} fill="#000" />
          </svg>
          <figcaption className="text-center text-xs leading-5 text-muted-foreground">
            {m.share_dialog_qr_hint()}
          </figcaption>
        </figure>
      ) : (
        <p className="border-t pt-4 text-xs leading-5 text-muted-foreground">
          {m.share_dialog_qr_too_long()}
        </p>
      )}
    </div>
  );
}
