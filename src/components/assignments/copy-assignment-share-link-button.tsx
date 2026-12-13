import {
  buildAssignmentShareLinkCopyExecutionPlan,
  type AssignmentShareLinkDisabledReasonCode,
} from '@/assignments/share-link';
import { ShareLinkDialog } from '@/components/share/share-link-dialog';
import { Button } from '@/components/ui/button';
import { copyTextToClipboard } from '@/lib/clipboard';
import { m } from '@/locale/paraglide/messages';
import { IconCopy, IconQrcode } from '@tabler/icons-react';
import { useState, type ComponentProps } from 'react';
import { toast } from 'sonner';

export function CopyAssignmentShareLinkButton({
  className,
  descriptionId,
  disabled,
  disabledReasonCode,
  disabledMessage,
  disabledReasonId,
  label,
  shareSlug,
  shareUrl,
  size,
  variant = 'outline',
}: {
  className?: string;
  descriptionId?: string;
  disabled?: boolean;
  disabledReasonCode?: AssignmentShareLinkDisabledReasonCode;
  disabledMessage?: string;
  disabledReasonId?: string;
  label: string;
  shareSlug: string;
  shareUrl?: string;
  size?: ComponentProps<typeof Button>['size'];
  variant?: ComponentProps<typeof Button>['variant'];
}) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogUrl, setDialogUrl] = useState('');

  function buildExecutionPlan() {
    return buildAssignmentShareLinkCopyExecutionPlan({
      disabled,
      disabledReasonCode,
      disabledMessage,
      shareSlug,
      shareUrl,
    });
  }

  function openShareDialog() {
    const executionPlan = buildExecutionPlan();
    if (executionPlan.type === 'blocked') {
      toast.error(executionPlan.message);
      return;
    }

    setDialogUrl(executionPlan.url);
    setDialogOpen(true);
  }

  async function copyShareLink() {
    const executionPlan = buildExecutionPlan();
    if (executionPlan.type === 'blocked') {
      toast.error(executionPlan.message);
      return;
    }

    try {
      await copyTextToClipboard(executionPlan.url);
      toast.success(executionPlan.successMessage);
    } catch {
      toast.error(executionPlan.failureMessage);
      // The dialog shows the full link, so it can still be copied by hand.
      openShareDialog();
    }
  }

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        disabled={disabled}
        aria-describedby={buildShareLinkButtonDescriptionIds(
          descriptionId,
          disabled ? disabledReasonId : undefined
        )}
        onClick={copyShareLink}
      >
        <IconCopy aria-hidden="true" className="size-4" />
        {label}
      </Button>
      <Button
        type="button"
        variant="outline"
        size={size}
        className={className}
        disabled={disabled}
        aria-describedby={buildShareLinkButtonDescriptionIds(
          descriptionId,
          disabled ? disabledReasonId : undefined
        )}
        onClick={openShareDialog}
      >
        <IconQrcode aria-hidden="true" className="size-4" />
        {m.share_dialog_student_cta()}
      </Button>
      <ShareLinkDialog
        description={m.share_dialog_student_description()}
        kind="assignment"
        onOpenChange={setDialogOpen}
        open={dialogOpen}
        title={m.share_dialog_student_title()}
        url={dialogUrl}
      />
    </>
  );
}

function buildShareLinkButtonDescriptionIds(...ids: Array<string | undefined>) {
  const descriptionIds = ids.filter(Boolean).join(' ');
  return descriptionIds || undefined;
}
