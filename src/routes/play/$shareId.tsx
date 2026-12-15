import { STARTER_FOOD_ASSIGNMENT_SHARE_ID } from '@/activities/starter-ids';
import { buildAssignmentSharePath } from '@/assignments/share-link';
import { getOrCreateAnonymousAttemptToken } from '@/assignments/identity';
import {
  resolveStudentAttemptSubmissionFailureMessage,
  type StudentAnswerChange,
} from '@/assignments/student-submission';
import {
  buildStudentRunnerAnonymousTokenPlan,
  buildStudentRunnerAnswerUpdatePlan,
  buildStudentRunnerAttemptClockStartPlan,
  buildStudentRunnerAttemptRestartPlan,
  buildStudentRunnerAttemptSessionResetPlan,
  buildStudentRunnerPageState,
  buildStudentRunnerPageViewModel,
  buildStudentRunnerRouteState,
  buildStudentRunnerSeoView,
  buildStudentRunnerStarterPreview,
  buildStudentRunnerSubmissionExecutionPlan,
  buildStudentRunnerSubmissionSuccessState,
  buildStudentRunnerTimerTickPlan,
  type StudentRunnerAttemptResult,
  type StudentRunnerAttemptClock,
} from '@/assignments/student-runner-state';
import { normalizeAssignmentShareSlug } from '@/assignments/share-slug';
import { StudentRuntimeItemList } from '@/components/activities/student-runtime-item-list';
import { StudentRunnerAttemptShell } from '@/components/assignments/student-runner-attempt-shell';
import { StudentRunnerFrame } from '@/components/assignments/student-runner-frame';
import { StudentRunnerHeaderCard } from '@/components/assignments/student-runner-header-card';
import { StudentRunnerLoadingPanel } from '@/components/assignments/student-runner-loading-panel';
import { StudentRunnerMissingPanel } from '@/components/assignments/student-runner-missing-panel';
import { StudentRunnerSubmitControls } from '@/components/assignments/student-runner-submit-controls';
import { websiteConfig } from '@/config/website';
import { usePublicAssignment, useSubmitAttempt } from '@/hooks/use-assignments';
import { m } from '@/locale/paraglide/messages';
import { seo } from '@/lib/seo';
import { createFileRoute } from '@tanstack/react-router';
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { trackPvuvEvent } from '@/lib/pvuv-event';

function isStarterDemoShareId(shareId: string) {
  return (
    normalizeAssignmentShareSlug(shareId) ===
    normalizeAssignmentShareSlug(STARTER_FOOD_ASSIGNMENT_SHARE_ID)
  );
}

export const Route = createFileRoute('/play/$shareId')({
  head: ({ params }) => {
    const starterDemo = isStarterDemoShareId(params.shareId);
    const seoView = starterDemo
      ? {
          description: m.student_demo_seo_description(),
          titlePrefix: m.student_demo_seo_title(),
        }
      : buildStudentRunnerSeoView();

    return seo(buildAssignmentSharePath(params.shareId), {
      title: `${seoView.titlePrefix} | ${websiteConfig.metadata?.name}`,
      description: seoView.description,
      // Only the bundled starter demo is public and listed in the sitemap.
      // Real assignment links stay out of search results.
      robots: starterDemo ? undefined : 'noindex,follow',
    });
  },
  component: PlayPage,
});

function PlayPage() {
  const { shareId } = Route.useParams();
  const normalizedShareId = normalizeAssignmentShareSlug(shareId);
  const starterDemo = isStarterDemoShareId(shareId);
  const { data, isLoading } = usePublicAssignment(normalizedShareId);
  const submitAttemptMutation = useSubmitAttempt();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [studentName, setStudentName] = useState('');
  const [studentNameError, setStudentNameError] = useState<string>();
  const [attemptClock, setAttemptClock] = useState<StudentRunnerAttemptClock>();
  const [result, setResult] = useState<StudentRunnerAttemptResult>();
  const [submittedAttemptCount, setSubmittedAttemptCount] = useState(0);
  const [confirmIncompleteSubmit, setConfirmIncompleteSubmit] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [anonymousToken, setAnonymousToken] = useState<string>();
  const [attemptSessionKey, setAttemptSessionKey] = useState<string>();
  const [submissionKey, setSubmissionKey] = useState<string>();
  const starterPreview = useMemo(
    () => buildStudentRunnerStarterPreview(normalizedShareId),
    [normalizedShareId]
  );
  const pageState = useMemo(
    () =>
      buildStudentRunnerPageState({
        data,
        isLoading,
        shareId: normalizedShareId,
        starterPreview,
      }),
    [data, isLoading, normalizedShareId, starterPreview]
  );
  const runnerPageView = useMemo(
    () =>
      buildStudentRunnerPageViewModel({
        anonymousToken,
        answers,
        attemptClock,
        confirmIncompleteSubmit,
        fallbackStartedAt: now,
        isSubmitting: submitAttemptMutation.isPending,
        pageState,
        result,
        shareId: normalizedShareId,
        submittedAttemptCount,
      }),
    [
      anonymousToken,
      answers,
      attemptClock,
      confirmIncompleteSubmit,
      now,
      pageState,
      result,
      submitAttemptMutation.isPending,
      normalizedShareId,
      submittedAttemptCount,
    ]
  );
  const activeShareId = runnerPageView.activeShareId;
  const timeLimitSeconds = runnerPageView.timeLimitSeconds;
  const controlView = runnerPageView.controlView;
  const runtimeListView = runnerPageView.runtimeListView;
  const resultPanelView = runnerPageView.resultPanelView;
  const currentAttemptSessionKey = runnerPageView.currentAttemptSessionKey;
  const runnerRouteState = useMemo(
    () => buildStudentRunnerRouteState(runnerPageView),
    [runnerPageView]
  );

  useEffect(() => {
    const tickPlan = buildStudentRunnerTimerTickPlan({
      activeShareId,
      attemptClock,
      canSubmit: runnerPageView.attemptState.canSubmit,
      hasResult: Boolean(result),
      timeExpired: runnerPageView.attemptTimer.timeExpired,
      timeLimitSeconds,
    });
    if (tickPlan.type === 'skip') return;

    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, tickPlan.intervalMs);

    return () => window.clearInterval(timer);
  }, [
    activeShareId,
    attemptClock?.shareId,
    result,
    runnerPageView.attemptState.canSubmit,
    runnerPageView.attemptTimer.timeExpired,
    timeLimitSeconds,
  ]);

  useEffect(() => {
    const resetPlan = buildStudentRunnerAttemptSessionResetPlan({
      attemptSessionKey,
      currentAttemptSessionKey,
    });
    if (resetPlan.type === 'skip') return;

    setAnswers(resetPlan.answers);
    setResult(resetPlan.result);
    setConfirmIncompleteSubmit(resetPlan.confirmIncompleteSubmit);
    setStudentName(resetPlan.studentName);
    setAttemptClock(resetPlan.attemptClock);
    setSubmittedAttemptCount(resetPlan.submittedAttemptCount);
    setAnonymousToken(resetPlan.anonymousToken);
    setSubmissionKey(resetPlan.submissionKey);
    setAttemptSessionKey(resetPlan.nextAttemptSessionKey);
  }, [attemptSessionKey, currentAttemptSessionKey]);

  useEffect(() => {
    const startPlan = buildStudentRunnerAttemptClockStartPlan({
      activeShareId,
      attemptClock,
      canSubmit: runnerPageView.attemptState.canSubmit,
      hasResult: Boolean(result),
      now: Date.now(),
    });
    if (startPlan.type === 'skip') return;

    setAttemptClock(startPlan.attemptClock);
    setNow(startPlan.now);
  }, [
    activeShareId,
    attemptClock?.shareId,
    result,
    runnerPageView.attemptState.canSubmit,
  ]);

  useEffect(() => {
    const anonymousTokenPlan = buildStudentRunnerAnonymousTokenPlan({
      pageView: runnerPageView,
    });
    if (anonymousTokenPlan.type === 'skip') return;

    setAnonymousToken(
      getOrCreateAnonymousAttemptToken({
        shareId: anonymousTokenPlan.shareId,
        storage: window.localStorage,
      })
    );
  }, [runnerPageView]);

  async function submitAnswers() {
    const executionPlan = buildStudentRunnerSubmissionExecutionPlan({
      anonymousToken,
      answers,
      confirmIncompleteSubmit,
      createAnonymousToken: () =>
        getOrCreateAnonymousAttemptToken({
          shareId: activeShareId,
          storage: window.localStorage,
        }),
      createSubmissionKey: () => window.crypto.randomUUID(),
      now: Date.now(),
      pageView: runnerPageView,
      studentName,
      submissionKey,
    });

    if (executionPlan.type === 'message') {
      setConfirmIncompleteSubmit(executionPlan.nextConfirmIncompleteSubmit);
      if (executionPlan.reason === 'missing-student-name') {
        // Show the problem next to the field and take the student there.
        setStudentNameError(executionPlan.message);
        const nameInput = document.getElementById('student-name');
        nameInput?.scrollIntoView({ block: 'center' });
        nameInput?.focus({ preventScroll: true });
        return;
      }
      // The submit bar already shows the unanswered-item confirmation inline.
      if (!executionPlan.nextConfirmIncompleteSubmit) {
        toast[executionPlan.messageTone](executionPlan.message);
      }
      return;
    }

    try {
      setSubmissionKey(executionPlan.input.submissionKey);
      const response = await submitAttemptMutation.mutateAsync(
        executionPlan.input
      );
      const successState = buildStudentRunnerSubmissionSuccessState({
        executionPlan,
        response,
      });
      setAnonymousToken(successState.anonymousToken);
      if (successState.submittedStudentName) {
        setStudentName(successState.submittedStudentName);
      }
      setResult(successState.result);
      trackPvuvEvent('student_submit', {
        template: runtimeListView.templateType,
        demo: starterDemo,
      });
      setConfirmIncompleteSubmit(successState.confirmIncompleteSubmit);
      setSubmittedAttemptCount(successState.submittedAttemptCount);
      // The score card is the confirmation; bring it into view.
      requestAnimationFrame(() => {
        const resultPanel = document.getElementById(
          'student-runner-result-panel'
        );
        resultPanel?.scrollIntoView({ block: 'start' });
        resultPanel?.focus({ preventScroll: true });
      });
    } catch (error) {
      toast.error(resolveStudentAttemptSubmissionFailureMessage(error));
    }
  }

  function startAnotherAttempt() {
    const restartPlan = buildStudentRunnerAttemptRestartPlan({
      now: Date.now(),
    });
    setResult(restartPlan.result);
    setConfirmIncompleteSubmit(restartPlan.confirmIncompleteSubmit);
    setAnswers(restartPlan.answers);
    setAttemptClock(restartPlan.attemptClock);
    setSubmissionKey(restartPlan.submissionKey);
    setNow(restartPlan.startedAt);
  }

  function updateAnswers(changes: StudentAnswerChange[]) {
    const updatePlan = buildStudentRunnerAnswerUpdatePlan({
      answers,
      changes,
      disabled: runtimeListView.disabled,
      runtimeItems: runtimeListView.items,
    });
    if (updatePlan.type === 'ignored') return;

    // The first answer is when a student has actually joined the game.
    trackPvuvEvent(
      'student_join',
      { template: runtimeListView.templateType, demo: starterDemo },
      { once: `student_join:${shareId}` }
    );
    setConfirmIncompleteSubmit(updatePlan.confirmIncompleteSubmit);
    setAnswers((current) => {
      const currentUpdatePlan = buildStudentRunnerAnswerUpdatePlan({
        answers: current,
        changes,
        disabled: runtimeListView.disabled,
        runtimeItems: runtimeListView.items,
      });
      if (currentUpdatePlan.type === 'ignored') return current;

      return currentUpdatePlan.answers;
    });
  }

  if (runnerRouteState.status === 'loading') {
    return (
      <StudentRunnerFrame>
        <StudentRunnerLoadingPanel view={runnerPageView.loadingView} />
      </StudentRunnerFrame>
    );
  }

  if (runnerRouteState.status === 'missing') {
    return (
      <StudentRunnerFrame>
        <StudentRunnerMissingPanel view={runnerRouteState.missingView} />
      </StudentRunnerFrame>
    );
  }

  if (runnerRouteState.status !== 'ready') return null;

  return (
    <StudentRunnerFrame>
      {starterDemo ? (
        <section className="mb-8 grid gap-3">
          <p className="font-semibold text-primary text-sm">
            {m.student_demo_eyebrow()}
          </p>
          <h1 className="max-w-3xl text-balance font-bold text-3xl tracking-tight md:text-4xl">
            {m.student_demo_heading()}
          </h1>
          <p className="max-w-3xl text-base text-muted-foreground leading-7">
            {m.student_demo_intro()}
          </p>
        </section>
      ) : null}
      <StudentRunnerHeaderCard
        headingLevel={starterDemo ? 'h2' : 'h1'}
        templateLabel={controlView.runnerTitle}
        view={runnerRouteState.headerView}
      />

      <StudentRunnerAttemptShell
        controlView={controlView}
        identityView={runnerRouteState.identityView}
        onStartAnotherAttempt={startAnotherAttempt}
        onStudentNameChange={(nextStudentName: string) => {
          setStudentName(nextStudentName);
          setStudentNameError(undefined);
        }}
        resultPanelView={resultPanelView}
        studentName={studentName}
        studentNameError={studentNameError}
      >
        <StudentRuntimeItemList
          answers={answers}
          disabled={runtimeListView.disabled}
          items={runtimeListView.items}
          revealAnswer={runtimeListView.revealAnswer}
          reviewItems={runtimeListView.reviewItems}
          language={runtimeListView.language}
          templateType={runtimeListView.templateType}
          onAnswerChanges={updateAnswers}
        />

        <StudentRunnerSubmitControls
          controlView={controlView}
          hidden={resultPanelView.show}
          onSubmit={submitAnswers}
        />
      </StudentRunnerAttemptShell>
    </StudentRunnerFrame>
  );
}
