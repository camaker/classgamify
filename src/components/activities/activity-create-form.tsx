import {
  ACTIVITY_EDITOR_SECTION_IDS,
  buildActivityEditorAiDraftPanelView,
  buildActivityEditorDraftGenerationExecutionPlan,
  buildActivityEditorDraftSourceState,
  buildActivityEditorDraftSourceText,
  buildActivityEditorDraftSuccessMessage,
  buildActivityEditorModeView,
  buildActivityEditorSaveExecutionPlan,
  buildActivityEditorSelectOptions,
  buildActivityEditorSyncedDraftSourceText,
  buildActivityEditorTemplateScaffoldApplication,
  buildActivityEditorTemplateView,
  buildActivityEditorWorkflowView,
  getActivityEditorWorkflowStepView,
  getActivityEditorDefaultInput,
  type ActivityEditorWorkflowStepView,
} from '@/activities/editor';
import {
  ACTIVITY_AI_DRAFT_ITEM_COUNT_RANGE,
  canApplyActivityDraftResultToEditor,
  type ActivityDraftResult,
} from '@/activities/ai-draft';
import {
  ACTIVITY_AI_DRAFT_DEFAULT_FOCUS,
  type ActivityAiDraftFocus,
} from '@/activities/ai-draft-focus';
import { buildActivityLibraryRouteSearch } from '@/activities/library-filters';
import { ActivityAiDraftPanel } from '@/components/activities/activity-ai-draft-panel';
import {
  ActivityEditorDetailsFields,
  ActivityEditorPrimaryFields,
  ActivityEditorSourceMaterialsFormField,
  ActivityEditorSyncSourceMaterialsAction,
  ActivityEditorStructuredContentFields,
} from '@/components/activities/activity-editor-fields';
import {
  ActivityEditorFooter,
  ActivityEditorHeader,
} from '@/components/activities/activity-editor-shell';
import { ActivityTemplateReadinessPanel } from '@/components/activities/activity-template-readiness-panel';
import { ActivityTemplateScaffoldPanel } from '@/components/activities/activity-template-scaffold-panel';
import {
  createActivityInputSchema,
  type CreateActivityInput,
} from '@/activities/validation';
import { authClient } from '@/auth/client';
import { FormError } from '@/components/shared/form-error';
import { Card, CardContent } from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import {
  useCreateActivity,
  useGenerateActivityDraft,
  useUpdateActivity,
} from '@/hooks/use-activities';
import { Routes } from '@/lib/routes';
import { m } from '@/locale/paraglide/messages';
import { getPathWithLocale } from '@/lib/urls';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from '@tanstack/react-router';
import {
  memo,
  type ReactNode,
  startTransition,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { toastPlanLimitOrError } from '@/components/payment/plan-limit-toast';
import { PlanLimitNotice } from '@/components/payment/plan-limit-notice';
import { useDeferredFormValues } from '@/hooks/use-deferred-form-values';
import { usePlanUsage } from '@/hooks/use-plan-usage';
import { buildPlanLimitReachedMessage } from '@/payment/plan-usage-view';
import { trackPvuvEvent } from '@/lib/pvuv-event';

type ActivityCreateFormProps = {
  activityId?: string;
  initialValues?: CreateActivityInput;
  mode?: 'create' | 'edit';
};

function ActivityCreateFormView({
  activityId,
  initialValues,
  mode = 'create',
}: ActivityCreateFormProps) {
  const { data: session, isPending: sessionPending } = authClient.useSession();
  const createMutation = useCreateActivity();
  const draftMutation = useGenerateActivityDraft();
  const updateMutation = useUpdateActivity();
  const navigate = useNavigate();
  const defaultValues = useMemo(
    () => initialValues ?? getActivityEditorDefaultInput(),
    [initialValues]
  );
  const [draftSourceText, setDraftSourceText] = useState(() =>
    buildActivityEditorDraftSourceText(defaultValues)
  );
  const [draftItemCount, setDraftItemCount] = useState<number>(
    ACTIVITY_AI_DRAFT_ITEM_COUNT_RANGE.default
  );
  const [draftFocus, setDraftFocus] = useState<ActivityAiDraftFocus>(
    ACTIVITY_AI_DRAFT_DEFAULT_FOCUS
  );
  const [draftResult, setDraftResult] = useState<ActivityDraftResult>();
  const [isMounted, setIsMounted] = useState(false);
  const form = useForm<CreateActivityInput>({
    defaultValues,
    resolver: (values, context, options) =>
      zodResolver(createActivityInputSchema)(values, context, { ...options }),
  });
  // Derived panels follow the form in a transition, so typing in a field only
  // re-renders that field before the next paint.
  const watchedValues = useDeferredFormValues(form);
  const selectedTemplate = watchedValues.templateType;
  const { sourceMaterials } = watchedValues;
  const deferredDraftSourceText = useDeferredValue(draftSourceText);
  const isGeneratingDraft = draftMutation.isPending;
  const hasUser = isMounted && Boolean(session?.user);
  const { data: planUsage } = usePlanUsage(hasUser && mode === 'create');
  const activityMeter = planUsage?.meters.activities;
  const activityLimitMessage =
    mode === 'create' &&
    planUsage &&
    activityMeter?.reached &&
    activityMeter.limit !== null
      ? buildPlanLimitReachedMessage({
          kind: 'activities',
          limit: activityMeter.limit,
          planId: planUsage.planId,
        })
      : undefined;
  const draftSourceState = useMemo(
    () =>
      buildActivityEditorDraftSourceState({
        draftSourceText: deferredDraftSourceText,
        sourceMaterials,
      }),
    [deferredDraftSourceText, sourceMaterials]
  );
  const aiDraftPanelView = useMemo(
    () =>
      buildActivityEditorAiDraftPanelView({
        draftSourceText: deferredDraftSourceText,
        hasUser,
        isGeneratingDraft,
        sourceState: draftSourceState,
      }),
    [deferredDraftSourceText, draftSourceState, hasUser, isGeneratingDraft]
  );
  const modeView = buildActivityEditorModeView(mode);
  const selectOptionsView = useMemo(
    () => buildActivityEditorSelectOptions(),
    []
  );
  const workflowView = useMemo(() => buildActivityEditorWorkflowView(), []);
  const templateView = useMemo(
    () =>
      buildActivityEditorTemplateView({
        input: watchedValues,
        templateType: selectedTemplate,
      }),
    [selectedTemplate, watchedValues]
  );
  const isPending =
    createMutation.isPending ||
    updateMutation.isPending ||
    form.formState.isSubmitting;
  const loginAction = {
    to: Routes.Login,
    search: {
      callbackUrl: getPathWithLocale(Routes.Create),
    },
  };

  useEffect(() => {
    startTransition(() => setIsMounted(true));
  }, []);

  // useForm already starts from the first initialValues; resetting to them on
  // mount would render the whole editor a second time during hydration.
  const appliedInitialValues = useRef(initialValues);
  useEffect(() => {
    if (!initialValues || initialValues === appliedInitialValues.current) {
      return;
    }
    appliedInitialValues.current = initialValues;
    form.reset(initialValues);
    setDraftSourceText(buildActivityEditorDraftSourceText(initialValues));
    setDraftResult(undefined);
  }, [form, initialValues]);

  async function onGenerateDraft() {
    const current = form.getValues();
    const executionPlan = buildActivityEditorDraftGenerationExecutionPlan({
      current,
      draftFocus,
      hasUser,
      itemCount: draftItemCount,
      sourceText: draftSourceText,
    });
    if (executionPlan.type === 'blocked') {
      toast.error(executionPlan.message);
      return;
    }

    try {
      const result = await draftMutation.mutateAsync(executionPlan.input);

      if (!canApplyActivityDraftResultToEditor(result)) {
        toast.error(executionPlan.failureMessage);
        return;
      }

      form.reset({
        ...result.activity,
        sourceMaterials: current.sourceMaterials ?? [],
        visibility: current.visibility,
      });
      setDraftResult(result);

      toast.success(
        buildActivityEditorDraftSuccessMessage({ notice: result.notice })
      );
    } catch (error) {
      toastPlanLimitOrError(error, executionPlan.failureMessage);
    }
  }

  const applyTemplateScaffold = useCallback(() => {
    const current = form.getValues();
    const scaffoldApplication = buildActivityEditorTemplateScaffoldApplication({
      current,
      templateType: current.templateType,
    });
    form.reset(scaffoldApplication.values);
    setDraftSourceText(scaffoldApplication.draftSourceText);
    setDraftResult(undefined);
    toast.success(scaffoldApplication.successMessage);
  }, [form]);

  function syncAttachedMaterialsForDraft() {
    setDraftSourceText(
      buildActivityEditorSyncedDraftSourceText({
        sourceMaterials: form.getValues('sourceMaterials'),
        sourceText: draftSourceText,
      })
    );
    toast.success(aiDraftPanelView.syncSuccessMessage);
  }

  async function onSubmit(values: CreateActivityInput) {
    const executionPlan = buildActivityEditorSaveExecutionPlan({
      activityId,
      hasUser,
      mode,
      values,
    });

    if (executionPlan.type === 'blocked') {
      toast.error(executionPlan.message);
      return;
    }

    try {
      if (executionPlan.type === 'edit') {
        await updateMutation.mutateAsync(executionPlan.input);
        toast.success(executionPlan.successMessage);
        form.reset(values);
        return;
      }

      const activity = await createMutation.mutateAsync(executionPlan.input);
      trackPvuvEvent('activity_create', { template: values.templateType });
      toast.success(executionPlan.successMessage);
      navigate({
        to: Routes.DashboardActivities,
        search: buildActivityLibraryRouteSearch({
          created: activity.id,
          createdFrom: 'create',
        }),
      });
    } catch (error) {
      toastPlanLimitOrError(error, executionPlan.failureMessage);
    }
  }

  return (
    <Card className="overflow-visible rounded-lg">
      <ActivityEditorHeader
        modeView={modeView}
        template={templateView.template}
      />
      {activityLimitMessage ? (
        <div className="px-6 pb-2">
          <PlanLimitNotice message={activityLimitMessage} />
        </div>
      ) : null}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent id={ACTIVITY_EDITOR_SECTION_IDS.editor} className="p-0">
            <ActivityEditorSection
              step={getActivityEditorWorkflowStepView(workflowView, 'frame')}
            >
              <ActivityEditorPrimaryFields
                control={form.control}
                templateView={templateView}
              />

              <ActivityTemplateScaffoldPanel
                setupView={templateView.setupView}
                onApplyScaffold={applyTemplateScaffold}
              />
            </ActivityEditorSection>

            <ActivityEditorSection
              step={getActivityEditorWorkflowStepView(workflowView, 'ai-draft')}
            >
              <ActivityAiDraftPanel
                draftFocus={draftFocus}
                draftItemCount={draftItemCount}
                draftResult={draftResult}
                draftSourceText={draftSourceText}
                isGeneratingDraft={isGeneratingDraft}
                onDraftFocusChange={setDraftFocus}
                onDraftItemCountChange={setDraftItemCount}
                onDraftSourceTextChange={setDraftSourceText}
                onGenerateDraft={onGenerateDraft}
                onSyncSourceMaterials={syncAttachedMaterialsForDraft}
                panelView={aiDraftPanelView}
              />
            </ActivityEditorSection>

            <ActivityEditorSection
              step={getActivityEditorWorkflowStepView(workflowView, 'content')}
            >
              <ActivityEditorDetailsFields
                control={form.control}
                selectOptionsView={selectOptionsView}
              />

              <ActivityEditorStructuredContentFields
                control={form.control}
                requirements={templateView.template.contentRequirements}
              />
            </ActivityEditorSection>

            <ActivityEditorSection
              step={getActivityEditorWorkflowStepView(
                workflowView,
                'source-materials'
              )}
            >
              <ActivityEditorSourceMaterialsFormField
                attachedSummaryActionSlot={
                  <ActivityEditorSyncSourceMaterialsAction
                    disabled={!aiDraftPanelView.canSyncDraftSourceMaterials}
                    label={aiDraftPanelView.syncMaterialsLabel}
                    onClick={syncAttachedMaterialsForDraft}
                  />
                }
                canLoadFiles={hasUser}
                control={form.control}
              />
            </ActivityEditorSection>

            <ActivityEditorSection
              step={getActivityEditorWorkflowStepView(workflowView, 'review')}
            >
              <ActivityTemplateReadinessPanel
                summary={templateView.readinessSummary}
              />
            </ActivityEditorSection>

            {isMounted && !session?.user && !sessionPending ? (
              <div className="border-t px-4 py-4 sm:px-6">
                <FormError
                  message={m.activity_form_sign_in_required_message()}
                />
              </div>
            ) : null}
          </CardContent>
          <ActivityEditorFooter
            isPending={isPending}
            loginAction={loginAction}
            modeView={modeView}
            showSaveAction={hasUser}
          />
        </form>
      </Form>
    </Card>
  );
}

/** Memoized: session updates re-render the page around it, not this tree. */
export const ActivityCreateForm = memo(ActivityCreateFormView);

function ActivityEditorSection({
  children,
  step,
}: {
  children: ReactNode;
  step: ActivityEditorWorkflowStepView;
}) {
  return (
    <section
      className="scroll-mt-24 border-t px-4 py-6 first:border-t-0 sm:px-6"
      id={step.sectionId}
    >
      <div className="grid gap-4 lg:grid-cols-[9.5rem_minmax(0,1fr)]">
        <div className="space-y-2">
          <p className="w-fit rounded-md border bg-muted/40 px-2 py-1 font-medium text-[0.72rem] text-muted-foreground">
            {step.label}
          </p>
          <div>
            <h3 className="font-semibold text-base leading-6">{step.title}</h3>
            <p className="mt-1 text-muted-foreground text-xs leading-5">
              {step.description}
            </p>
          </div>
        </div>
        <div className="min-w-0 space-y-4">{children}</div>
      </div>
    </section>
  );
}
