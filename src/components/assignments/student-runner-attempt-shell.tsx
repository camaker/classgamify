import type {
  StudentRunnerControlView,
  StudentRunnerIdentityView,
  StudentRunnerResultPanelView,
} from '@/assignments/student-runner-state';
import type { StudentAttemptReviewSummaryView } from '@/assignments/student-submission';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { IconAlarm, IconConfetti, IconRepeat } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import type { ReactNode } from 'react';

type StudentRunnerAttemptShellProps = {
  children: ReactNode;
  /** Reference information that follows the board. */
  details: ReactNode;
  /** Title block that shares the first screen with the board. */
  header: ReactNode;
  controlView: StudentRunnerControlView;
  identityView: StudentRunnerIdentityView;
  onStartAnotherAttempt: () => void;
  onStudentNameChange: (studentName: string) => void;
  resultPanelView: StudentRunnerResultPanelView;
  studentName: string;
  studentNameError?: string;
};

export function StudentRunnerAttemptShell({
  children,
  controlView,
  details,
  header,
  identityView,
  onStartAnotherAttempt,
  onStudentNameChange,
  resultPanelView,
  studentName,
  studentNameError,
}: StudentRunnerAttemptShellProps) {
  // The submit bar is fixed over the bottom of the screen and grows by a line
  // or two when it shows a hint, so the board leaves exactly that much room.
  const visibleHintCount = controlView.submitHintViews.filter(
    (hintView) => hintView.id !== 'unanswered'
  ).length;
  const playing = !resultPanelView.show;

  return (
    <section
      aria-label={controlView.attemptRegionLabel}
      aria-describedby="student-runner-attempt-region-description"
      className="grid gap-8"
    >
      <p id="student-runner-attempt-region-description" className="sr-only">
        {controlView.attemptRegionDescription}
      </p>

      {/* While playing, title + name + board never grow past the first screen:
          a long question set scrolls inside the board, not the page. After
          submitting, the review list takes its natural height. */}
      <div
        className={cn(
          'flex flex-col gap-3',
          playing &&
            (visibleHintCount === 0
              ? 'max-h-[max(26rem,calc(100svh-9.5rem))]'
              : 'max-h-[max(26rem,calc(100svh-12.5rem))]')
        )}
        data-first-screen-game={playing ? true : undefined}
      >
        {header}

        <StudentRunnerResultPanel
          onStartAnotherAttempt={onStartAnotherAttempt}
          view={resultPanelView}
        />

        {identityView.mode === 'student-name' ? (
          <StudentRunnerIdentityPanel
            identityView={identityView}
            onStudentNameChange={onStudentNameChange}
            studentName={studentName}
            studentNameError={studentNameError}
          />
        ) : null}

        <StudentRunnerTimeExpiredNotice controlView={controlView} />

        {/* The negative margin leaves room for tile rings and shadows. */}
        <div
          className={cn(
            '-mx-2 px-2 pb-1',
            playing && 'min-h-0 overflow-y-auto overscroll-contain'
          )}
        >
          {children}
        </div>
      </div>

      {identityView.mode === 'student-name' ? null : (
        <StudentRunnerIdentityPanel
          identityView={identityView}
          onStudentNameChange={onStudentNameChange}
          studentName={studentName}
          studentNameError={studentNameError}
        />
      )}

      {details}
    </section>
  );
}

function StudentRunnerTimeExpiredNotice({
  controlView,
}: {
  controlView: StudentRunnerControlView;
}) {
  if (!controlView.showTimeExpiredMessage) return null;

  return (
    <section
      aria-label={controlView.timeExpiredNoticeLabel}
      className="flex items-center gap-3 rounded-lg border border-warning/50 bg-warning/10 px-3 py-2 font-medium text-sm text-warning-text"
    >
      <IconAlarm aria-hidden="true" className="size-5 shrink-0" />
      {controlView.timeExpiredMessage}
    </section>
  );
}

function StudentRunnerIdentityPanel({
  identityView,
  onStudentNameChange,
  studentName,
  studentNameError,
}: {
  identityView: StudentRunnerIdentityView;
  onStudentNameChange: (studentName: string) => void;
  studentName: string;
  studentNameError?: string;
}) {
  if (identityView.mode === 'student-name') {
    const studentNameDescriptionId = 'student-name-description';
    const studentNameErrorId = 'student-name-error';
    const studentNameLabelId = 'student-name-label';

    return (
      <section
        aria-describedby={studentNameDescriptionId}
        aria-label={identityView.ariaLabel}
        className="grid max-w-xl grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1"
      >
        <label
          htmlFor="student-name"
          id={studentNameLabelId}
          className="font-semibold text-sm md:text-base"
        >
          {identityView.label}
        </label>
        <Input
          id="student-name"
          aria-labelledby={studentNameLabelId}
          value={studentName}
          disabled={identityView.disabled}
          aria-describedby={
            studentNameError
              ? `${studentNameErrorId} ${studentNameDescriptionId}`
              : studentNameDescriptionId
          }
          aria-invalid={studentNameError ? true : undefined}
          onChange={(event) => onStudentNameChange(event.target.value)}
          placeholder={identityView.placeholder}
          autoComplete="name"
          className="h-10 scroll-mt-24 bg-background text-base md:text-base"
        />
        {studentNameError ? (
          <p
            id={studentNameErrorId}
            role="alert"
            className="col-span-full font-medium text-error-text text-sm"
          >
            {studentNameError}
          </p>
        ) : null}
        {/* A second label so tapping the hint focuses the field; the
            accessible name stays the first label via aria-labelledby. */}
        <label
          htmlFor="student-name"
          id={studentNameDescriptionId}
          className="col-span-full text-muted-foreground text-xs"
        >
          {identityView.description}
        </label>
      </section>
    );
  }

  const browserLabelCaptionId =
    'student-runner-anonymous-browser-label-caption';
  const browserLabelValueId = 'student-runner-anonymous-browser-label-value';

  return (
    <section aria-label={identityView.ariaLabel} className="grid gap-1">
      <p className="font-semibold text-base">{identityView.copy.title}</p>
      <p className="text-muted-foreground text-sm leading-6">
        {identityView.copy.description}{' '}
        <span id={browserLabelCaptionId}>
          {identityView.copy.browserLabelCaption}:
        </span>{' '}
        <output
          aria-label={identityView.copy.browserLabelAriaLabel}
          aria-labelledby={`${browserLabelCaptionId} ${browserLabelValueId}`}
          className="font-medium text-foreground"
          id={browserLabelValueId}
        >
          {identityView.copy.browserLabel}
        </output>
      </p>
      <p className="text-muted-foreground text-sm leading-6">
        {identityView.copy.retryDescription}
      </p>
    </section>
  );
}

function StudentRunnerResultPanel({
  onStartAnotherAttempt,
  view,
}: {
  onStartAnotherAttempt: () => void;
  view: StudentRunnerResultPanelView;
}) {
  if (!view.show) return null;

  const startAnotherAttemptDescriptionId =
    'student-runner-start-another-attempt-description';
  const resultStatusId = 'student-runner-result-status';
  const resultScoreId = 'student-runner-result-score';
  const resultAccuracyId = 'student-runner-result-accuracy';
  const resultDurationId = 'student-runner-result-duration';
  const resultAttemptUsageId = 'student-runner-result-attempt-usage';

  return (
    <section
      aria-describedby={
        view.attemptUsageLabel
          ? `${resultAccuracyId} ${resultDurationId} ${resultAttemptUsageId}`
          : `${resultAccuracyId} ${resultDurationId}`
      }
      aria-label={view.ariaLabel}
      aria-labelledby={resultStatusId}
      id="student-runner-result-panel"
      tabIndex={-1}
      className="grid scroll-mt-6 gap-5 rounded-2xl outline-none border-2 border-success/50 bg-background p-6 shadow-sm md:p-8"
    >
      <div className="grid gap-2">
        <div
          id={resultStatusId}
          className="flex items-center gap-2 font-semibold text-base text-success-text"
        >
          <IconConfetti aria-hidden="true" className="size-5" />
          {view.statusLabel}
        </div>
        <output
          className="block font-bold text-5xl tracking-tight tabular-nums"
          aria-label={view.scoreAriaLabel}
          id={resultScoreId}
        >
          {view.scoreLabel}
        </output>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-muted-foreground text-sm">
          <output aria-label={view.accuracyLabel} id={resultAccuracyId}>
            {view.accuracyLabel}
          </output>
          <output
            aria-description={view.durationView.description}
            aria-label={view.durationView.ariaLabel}
            id={resultDurationId}
          >
            {view.durationLabel}
          </output>
          {view.attemptUsageLabel ? (
            <output
              aria-label={view.attemptUsageLabel}
              id={resultAttemptUsageId}
            >
              {view.attemptUsageLabel}
            </output>
          ) : null}
        </div>
      </div>

      <StudentRunnerReviewSummary view={view.reviewSummaryView} />

      {view.feedbackScopeView.hiddenBySettings ? (
        <p className="text-muted-foreground text-sm leading-6">
          {view.feedbackScopeView.description}
        </p>
      ) : null}

      {view.showStartAnotherAttempt ? (
        <div>
          <Button
            type="button"
            size="lg"
            variant="outline"
            aria-describedby={startAnotherAttemptDescriptionId}
            aria-label={view.startAnotherAttemptAriaLabel}
            onClick={onStartAnotherAttempt}
          >
            <IconRepeat className="size-4" />
            {view.startAnotherAttemptLabel}
          </Button>
          <p id={startAnotherAttemptDescriptionId} className="sr-only">
            {view.startAnotherAttemptDescription}
          </p>
        </div>
      ) : null}
    </section>
  );
}

function StudentRunnerReviewSummary({
  view,
}: {
  view: StudentAttemptReviewSummaryView;
}) {
  return (
    <dl
      aria-label={view.metricsLabel}
      className="grid grid-cols-2 gap-3 sm:grid-cols-4"
    >
      {view.metrics.map((metric) => {
        const labelId = `student-runner-review-summary-${metric.key}-label`;
        const valueId = `student-runner-review-summary-${metric.key}-value`;

        return (
          <div className="grid gap-0.5" key={metric.key}>
            <dt id={labelId} className="text-muted-foreground text-sm">
              {metric.label}
            </dt>
            <dd className="font-semibold text-xl tabular-nums">
              <output
                aria-label={metric.ariaLabel}
                aria-labelledby={`${labelId} ${valueId}`}
                id={valueId}
              >
                {metric.value}
              </output>
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
