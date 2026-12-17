import type {
  PublicAssignmentRuleSummaryItem,
  PublicAssignmentRuleSummaryStats,
} from '@/assignments/delivery-summary';
import type {
  StudentRunnerHeaderView,
  StudentRunnerTeacherAction,
} from '@/assignments/student-runner-view';
import { PublicAssignmentRules } from '@/components/assignments/public-assignment-rules';
import { buttonVariants } from '@/components/ui/button';
import { m } from '@/locale/paraglide/messages';
import { cn } from '@/lib/utils';
import {
  IconCalendarDue,
  IconChevronDown,
  IconClipboardText,
  IconClock,
  IconListCheck,
  IconRepeat,
  type Icon,
} from '@tabler/icons-react';
import { Link } from '@tanstack/react-router';

type StudentRunnerHeaderCardProps = {
  /** Page heading of the public demo; the activity title becomes an `h2`. */
  demoHeading?: string;
  templateLabel: string;
  view: StudentRunnerHeaderView;
};

/**
 * Title, key rules, and teacher instructions above the board. It stays short
 * so the whole board fits in the first screen; everything else a student can
 * look up lives in `StudentRunnerDetails` under the board.
 */
export function StudentRunnerHeaderCard({
  demoHeading,
  templateLabel,
  view,
}: StudentRunnerHeaderCardProps) {
  const keyRules = pickKeyRules(
    view.ruleSummaryView.items,
    view.ruleSummaryView.summary
  );

  return (
    <header className="grid gap-2">
      <h1 className="text-balance font-bold text-xl leading-tight tracking-tight md:text-3xl">
        {demoHeading ?? view.title}
      </h1>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        {demoHeading ? <h2 className="font-semibold">{view.title}</h2> : null}
        <p className="font-semibold text-primary">{templateLabel}</p>
        <ul
          aria-label={view.ruleSummaryView.title}
          className="flex flex-wrap gap-x-3 gap-y-1"
        >
          {keyRules.map((rule) => (
            <KeyRuleChip key={rule.id} rule={rule} />
          ))}
        </ul>
      </div>

      {view.instructions ? (
        <section
          aria-label={view.instructions.label}
          className="flex max-h-24 gap-2 overflow-y-auto rounded-lg border border-info/40 bg-info/10 px-3 py-2"
        >
          <IconClipboardText
            aria-hidden="true"
            className="mt-0.5 size-4 shrink-0 text-info"
          />
          <p className="text-sm leading-6">
            <span className="font-semibold">{view.instructions.label}</span>{' '}
            {view.instructions.value}
          </p>
        </section>
      ) : null}
    </header>
  );
}

/** Everything about the assignment that can wait until after the board. */
export function StudentRunnerDetails({
  demoEyebrow,
  demoIntro,
  view,
}: {
  demoEyebrow?: string;
  demoIntro?: string;
  view: StudentRunnerHeaderView;
}) {
  return (
    <div className="grid gap-5">
      <div className="grid gap-2">
        {demoEyebrow ? (
          <p className="font-semibold text-primary text-sm">{demoEyebrow}</p>
        ) : null}
        {demoIntro ? (
          <p className="max-w-3xl text-base text-muted-foreground leading-7">
            {demoIntro}
          </p>
        ) : null}
        <p className="max-w-2xl text-base text-muted-foreground leading-7">
          {m.student_play_intro()}
        </p>
      </div>

      <details className="group rounded-lg border bg-background">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium text-sm [&::-webkit-details-marker]:hidden">
          {m.student_play_rules_toggle()}
          <IconChevronDown
            aria-hidden="true"
            className="size-4 text-muted-foreground transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="border-t px-4 py-3">
          <PublicAssignmentRules summaryView={view.ruleSummaryView} />
        </div>
      </details>

      <StudentRunnerTeacherActionLink action={view.teacherAction} />
    </div>
  );
}

const KEY_RULE_ICONS: Partial<
  Record<PublicAssignmentRuleSummaryItem['id'], Icon>
> = {
  attempts: IconRepeat,
  closes: IconCalendarDue,
  items: IconListCheck,
  timer: IconClock,
};

/**
 * Only the rules that change how a student works make the first screen: the
 * question count, and a timer, close time, or attempt limit when one is set.
 */
function pickKeyRules(
  items: PublicAssignmentRuleSummaryItem[],
  summary: PublicAssignmentRuleSummaryStats
) {
  return items.filter((rule) => {
    if (rule.id === 'items') return true;
    if (rule.id === 'timer') return summary.hasTimer;
    if (rule.id === 'closes') return summary.hasCloseTime;
    if (rule.id === 'attempts') return summary.hasAttemptLimit;
    return false;
  });
}

function KeyRuleChip({ rule }: { rule: PublicAssignmentRuleSummaryItem }) {
  const RuleIcon = KEY_RULE_ICONS[rule.id] ?? IconListCheck;
  const text =
    rule.id === 'items' ? rule.value : `${rule.label}: ${rule.value}`;

  return (
    <li
      aria-label={rule.ariaLabel}
      className="inline-flex items-center gap-1 text-muted-foreground"
    >
      <RuleIcon aria-hidden="true" className="size-4" />
      {text}
    </li>
  );
}

/**
 * Starter previews invite teachers to build their own activity. Real
 * assignment links show nothing teacher-facing to students.
 */
function StudentRunnerTeacherActionLink({
  action,
}: {
  action: StudentRunnerTeacherAction;
}) {
  if (action.type !== 'create-activity') return null;

  return (
    <Link
      to={action.to}
      className={cn(buttonVariants({ variant: 'outline' }), 'w-fit')}
    >
      {action.label}
    </Link>
  );
}
