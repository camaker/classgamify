import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import {
  cleanupE2EUsers,
  loginByForm,
  registerE2EUser,
  seedE2EUserFile,
} from '../fixtures/auth';
import {
  installPageHealthMonitor,
  type PageHealthMonitor,
} from '../fixtures/page-health';

async function expectNoBrowserErrors(
  monitor: PageHealthMonitor,
  context: string
) {
  await test.step(`health: ${context}`, async () => {
    monitor.expectNoErrors(context);
  });
}

async function saveActivityFromCreatePage(page: Page, title: string) {
  await page.goto('/create');
  await page.waitForLoadState('networkidle');

  await page.getByRole('textbox', { name: 'Title', exact: true }).fill(title);
  await page.getByRole('button', { name: /^save activity$/i }).click();

  await expect(page).toHaveURL(/\/dashboard\/activities\?created=/);
  await expect(page.getByText('Activity saved').first()).toBeVisible();
  await expect(
    page.getByRole('heading', { name: title, exact: true }).first()
  ).toBeVisible({ timeout: 20_000 });
}

test.describe('activity authoring', () => {
  test.describe.configure({ timeout: 90_000 });

  test.beforeAll(async ({ request }) => {
    await cleanupE2EUsers(request);
  });

  test.afterAll(async ({ request }) => {
    await cleanupE2EUsers(request);
  });

  test('signed-in create opens the workspace editor', async ({
    page,
    request,
  }) => {
    const user = await registerE2EUser(request);
    const monitor = installPageHealthMonitor(page);

    await loginByForm(page, user);
    await page.goto('/create?template=matching-pairs&source=templates');
    await expect(page).toHaveURL(/\/dashboard\/activities\/new\?/);
    const editorUrl = new URL(page.url());
    expect(editorUrl.searchParams.get('template')).toBe('matching-pairs');
    expect(editorUrl.searchParams.get('source')).toBe('templates');

    await expect(
      page.getByRole('heading', { level: 1, name: 'New activity' })
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: /back to library/i })
    ).toBeVisible();

    const otherContent = page.locator('details').filter({
      has: page.getByText('Content for other games (optional)'),
    });
    await expect(otherContent).toHaveCount(1);
    await expect(otherContent).not.toHaveAttribute('open', '');
    await otherContent.getByText('Content for other games (optional)').click();
    await expect(otherContent).toHaveAttribute('open', '');

    await page.goto('/dashboard');
    await expect(
      page.getByRole('link', { name: /^create activity$/i }).first()
    ).toHaveAttribute('href', '/dashboard/activities/new');
    await expectNoBrowserErrors(monitor, 'workspace create page');
  });

  test('publishes a saved activity from the saved panel', async ({
    page,
    request,
  }) => {
    const user = await registerE2EUser(request);
    const monitor = installPageHealthMonitor(page);
    const uniqueSuffix = Date.now().toString(36);
    const activityTitle = `E2E quiz saved panel ${uniqueSuffix}`;
    const assignmentTitle = `E2E assignment ${uniqueSuffix}`;

    await loginByForm(page, user);
    await saveActivityFromCreatePage(page, activityTitle);
    await expectNoBrowserErrors(monitor, 'create and save activity');

    const savedPanel = page
      .locator('section')
      .filter({ hasText: 'Activity saved' })
      .first();
    await expect(savedPanel).toContainText(activityTitle);

    const activityCard = page
      .getByRole('article')
      .filter({
        has: page.getByRole('heading', { name: activityTitle, exact: true }),
      })
      .first();
    await activityCard.getByRole('button', { name: /^more$/i }).click();
    await expect(
      page.getByRole('menuitem', { name: /duplicate/i })
    ).toBeVisible();
    await expect(
      page.getByRole('menuitem', { name: /archive/i })
    ).toBeVisible();
    await page.keyboard.press('Escape');

    await savedPanel
      .getByRole('button', { name: /^publish assignment$/i })
      .click();

    const publishDialog = page.getByRole('dialog', {
      name: /^publish assignment$/i,
    });
    await expect(publishDialog).toBeVisible();
    await publishDialog
      .getByRole('textbox', { name: 'Assignment title', exact: true })
      .fill(assignmentTitle);
    await publishDialog.getByRole('button', { name: /^publish$/i }).click();
    await expectNoBrowserErrors(monitor, 'publish assignment action');

    await expect(page).toHaveURL(/\/dashboard\/assignments\?published=/, {
      timeout: 20_000,
    });
    await expect(page.getByText('Assignment published').first()).toBeVisible();
    await expect(
      page.getByRole('heading', { name: assignmentTitle, exact: true }).first()
    ).toBeVisible({ timeout: 20_000 });
    await expect(page.getByText(/^\/play\/[^/\s]+$/).first()).toBeVisible();
    await expect(
      page.getByRole('link', { name: /^open link$/i })
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: /^view results$/i }).first()
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: /^copy student link$/i }).first()
    ).toBeVisible();
    await expect(page.getByText('Distribution status')).toHaveCount(0);

    await page
      .getByRole('button', { name: /^show qr code$/i })
      .first()
      .click();
    const shareDialog = page.getByTestId('share-link-dialog');
    await expect(shareDialog.getByTestId('share-link-qr')).toBeVisible();
    await expect(shareDialog.getByRole('textbox')).toHaveValue(
      /\/play\/[^/?]+\?utm_source=friend&utm_medium=copy$/
    );
    await page.keyboard.press('Escape');
    await expect(shareDialog).toHaveCount(0);

    await page.getByRole('link', { name: /^open link$/i }).click();
    await expect(page).toHaveURL(/\/play\/[^/]+$/);
    await expect(
      page.getByRole('heading', { name: assignmentTitle, exact: true }).first()
    ).toBeVisible();

    const studentNameInput = page.getByRole('textbox', {
      name: 'Student name',
      exact: true,
    });
    await studentNameInput.fill('E2E Student');
    await page
      .getByRole('button', { name: /^apple$/i })
      .first()
      .click();
    await expect(
      page.getByRole('status', {
        name: 'Completion progress: 1/2 answered',
        exact: true,
      })
    ).toBeVisible();
    await page.getByRole('button', { name: /^submit answers\./i }).click();
    await expect(
      page.getByRole('note', {
        name: 'Incomplete attempt confirmation: 1 question is still unanswered.',
        exact: true,
      })
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: /^submit anyway\./i })
    ).toBeVisible();

    // The runner has moved on to question 2, the only question on screen.
    await page
      .getByRole('button', { name: /^apple$/i })
      .first()
      .click();
    await expect(
      page.getByRole('status', {
        name: 'Completion progress: 2/2 answered',
        exact: true,
      })
    ).toBeVisible();
    await page.getByRole('button', { name: /^submit answers\./i }).click();

    const resultStatus = page.locator('#student-runner-result-status');
    await expect(resultStatus).toContainText('Score submitted', {
      timeout: 20_000,
    });
    await expect(
      page.getByRole('status', { name: '1 attempt left', exact: true })
    ).toBeVisible();
    const startAnotherAttemptButton = page.getByRole('button', {
      name: 'Start another attempt with the same student identity',
      exact: true,
    });
    await expect(startAnotherAttemptButton).toBeVisible();

    await startAnotherAttemptButton.click();
    await expect(resultStatus).not.toBeVisible();
    await expect(
      page.getByRole('status', {
        name: 'Completion progress: 0/2 answered',
        exact: true,
      })
    ).toBeVisible();
    await expect(studentNameInput).toHaveValue('E2E Student');
    await expectNoBrowserErrors(monitor, 'student attempt lifecycle');

    await page.goto('/dashboard/assignments');
    await page
      .getByRole('link', { name: /^view results$/i })
      .first()
      .click();
    await expect(page).toHaveURL(/\/dashboard\/assignments\/[^/]+$/);
    await expect(
      page.getByRole('heading', { name: assignmentTitle, exact: true }).first()
    ).toBeVisible();
    // Copy and export actions live in one menu next to the share actions.
    const exportMenu = page.getByRole('button', {
      name: 'Copy & export',
      exact: true,
    });
    await exportMenu.click();
    for (const description of [
      'Copy a short class summary: scores, what to reteach, and who needs follow-up.',
      'Copy a lesson-ready script for the weakest items and priority students.',
      'Copy prompt-level performance with expected answers, alternatives, and notes.',
      'Copy a student-by-student support list sorted by review need.',
      'Download gradebook-ready results with delivery policy and item-level answers.',
    ]) {
      await expect(
        page.getByRole('menuitem').filter({ hasText: description })
      ).toBeVisible();
    }
    await page.keyboard.press('Escape');

    // Screen-reader text only describes the visible page (docs/design.md),
    // so the results page renders no hidden audit sections.
    await expect(page.locator('[data-handoff]')).toHaveCount(0);

    // The first screen answers "what should I explain again?" and "who
    // needs help?" before the detailed tables.
    await expect(
      page.getByRole('heading', { name: 'Reteach priorities', exact: true })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Student follow-up', exact: true })
    ).toBeVisible();
    // Detailed tables live in tabs below the first screen.
    await page.getByRole('tab', { name: 'By question' }).click();
    await expect(
      page.getByRole('heading', { name: 'Item performance', exact: true })
    ).toBeVisible();
    await page.getByRole('tab', { name: 'By student' }).click();
    await expect(
      page.getByRole('heading', { name: 'Student summary', exact: true })
    ).toBeVisible();
    await page.getByRole('tab', { name: /^Submissions \(\d+\)$/ }).click();
    await expect(
      page.getByRole('heading', { name: 'Answer review', exact: true })
    ).toBeVisible();
    await expectNoBrowserErrors(monitor, 'teacher result page load');

    await page.getByRole('tab', { name: 'By student' }).click();
    await page
      .getByRole('textbox', { name: /^Find student:/ })
      .fill('E2E Student');
    await expect(page).toHaveURL(/student=E2E(?:\+|%20)Student/);
    await page
      .getByRole('combobox', { name: /^Sort students:/ })
      .selectOption('name');
    await expect(page).toHaveURL(/sort=name/);
    await page.getByRole('tab', { name: 'By question' }).click();
    await page
      .getByRole('combobox', { name: /^Sort items:/ })
      .selectOption('accuracy');
    await expect(page).toHaveURL(/itemSort=accuracy/);
    await page.getByRole('tab', { name: /^Submissions \(\d+\)$/ }).click();
    const reviewViewControl = page.getByRole('combobox', {
      name: /^Review view:/,
    });
    await reviewViewControl.selectOption('needs-review');
    await expect(page).toHaveURL(/review=needs-review/);
    await expectNoBrowserErrors(monitor, 'teacher result filters');

    await reviewViewControl.selectOption('all');
    await expect(page).not.toHaveURL(/review=/);
    await page.getByRole('tab', { name: 'By student' }).click();
    await page.getByRole('button', { name: 'Clear student search' }).click();
    await expect(page).not.toHaveURL(/student=/);
    await expectNoBrowserErrors(monitor, 'teacher result filter reset');

    await page
      .context()
      .grantPermissions(['clipboard-read', 'clipboard-write']);
    await exportMenu.click();
    await page.getByRole('menuitem', { name: /^Copy brief\./ }).click();
    await expect(page.getByText('Classroom brief copied.')).toBeVisible();
    const copiedBrief = await page.evaluate(() =>
      navigator.clipboard.readText()
    );
    expect(copiedBrief).toContain(assignmentTitle);
    expect(copiedBrief).toContain('E2E Student');
    await expectNoBrowserErrors(monitor, 'teacher result clipboard action');

    const csvDownloadPromise = page.waitForEvent('download');
    await exportMenu.click();
    await page.getByRole('menuitem', { name: /^Download CSV\./ }).click();
    const csvDownload = await csvDownloadPromise;
    expect(csvDownload.suggestedFilename()).toMatch(
      /classgamify-.*-results\.csv/
    );
    const csvPath = await csvDownload.path();
    expect(csvPath).not.toBeNull();
    const csvText = await readFile(csvPath as string, 'utf8');
    expect(csvText).toContain('assignment_title');
    expect(csvText).toContain('student_answer');
    expect(csvText).toContain('E2E Student');
    await expectNoBrowserErrors(monitor, 'teacher result actions');

    await page.getByRole('link', { name: 'Print worksheet' }).click();
    await expect(page).toHaveURL(/\/print\/assignments\/[^/?]+$/);
    await expect(
      page.getByRole('heading', { name: assignmentTitle, exact: true }).first()
    ).toBeVisible();
    await expect(page.getByText('Before printing')).toBeVisible();
    await expect(page.getByText('Hidden by default').first()).toBeVisible();
    await expect(page.locator('[data-handoff]')).toHaveCount(0);

    await page.getByRole('switch', { name: 'Include answer key' }).click();
    await expect(page).toHaveURL(/answerKey=true/);
    await expect(
      page.getByText('Teacher-only key included').first()
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Answer key' })
    ).toBeVisible();
    await page.getByRole('link', { name: 'Back to results' }).click();
    await expect(page).toHaveURL(/\/dashboard\/assignments\/[^/?]+$/);
    await expect(
      page.getByRole('heading', { name: assignmentTitle, exact: true }).first()
    ).toBeVisible();

    await expectNoBrowserErrors(monitor, 'publish assignment from saved panel');
  });

  test('attaches uploaded source materials to a saved activity', async ({
    page,
    request,
  }) => {
    const user = await registerE2EUser(request);
    const monitor = installPageHealthMonitor(page);
    const uniqueSuffix = Date.now().toString(36);
    const activityTitle = `E2E source materials ${uniqueSuffix}`;

    await seedE2EUserFile(request, {
      contentType: 'audio/mpeg',
      email: user.email,
      filename: `listening-${uniqueSuffix}.mp3`,
      id: `e2e-listening-${uniqueSuffix}`,
      originalName: `Listening track ${uniqueSuffix}.mp3`,
      size: 2048,
    });
    await seedE2EUserFile(request, {
      contentType: 'application/pdf',
      email: user.email,
      filename: `worksheet-${uniqueSuffix}.pdf`,
      id: `e2e-worksheet-${uniqueSuffix}`,
      originalName: `Worksheet ${uniqueSuffix}.pdf`,
      size: 4096,
    });
    await seedE2EUserFile(request, {
      contentType:
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      email: user.email,
      filename: `words-${uniqueSuffix}.xlsx`,
      id: `e2e-spreadsheet-${uniqueSuffix}`,
      originalName: `Word list ${uniqueSuffix}.xlsx`,
      size: 3072,
    });

    await loginByForm(page, user);
    await page.goto('/create');
    await page.waitForLoadState('networkidle');

    await expect(
      page.getByRole('heading', { name: /^source materials$/i })
    ).toBeVisible();
    await expect(
      page.getByText(`Listening track ${uniqueSuffix}.mp3`, { exact: true })
    ).toBeVisible();
    await expect(
      page.getByText(`Worksheet ${uniqueSuffix}.pdf`, { exact: true })
    ).toBeVisible();
    await page
      .getByRole('button', {
        name: new RegExp(`attach Listening track ${uniqueSuffix}\\.mp3`, 'i'),
      })
      .click();
    await expect(page.getByText('1 attached')).toBeVisible();
    await page
      .getByRole('button', {
        name: new RegExp(`attach Worksheet ${uniqueSuffix}\\.pdf`, 'i'),
      })
      .click();
    await expect(page.getByText('2 attached')).toBeVisible();
    await page
      .getByRole('button', {
        name: new RegExp(`attach Word list ${uniqueSuffix}\\.xlsx`, 'i'),
      })
      .click();
    await expect(page.getByText('3 attached')).toBeVisible();
    await expect(
      page.getByRole('button', {
        name: new RegExp(`remove Listening track ${uniqueSuffix}\\.mp3`, 'i'),
      })
    ).toBeVisible();

    await page
      .getByRole('textbox', { name: 'Title', exact: true })
      .fill(activityTitle);
    await page.getByRole('button', { name: /^save activity$/i }).click();
    await expect(page).toHaveURL(/\/dashboard\/activities\?created=/);
    await expect(
      page.getByRole('heading', { name: activityTitle, exact: true }).first()
    ).toBeVisible();
    const sourceSummary = page.getByRole('region', {
      name: `Source materials for ${activityTitle}`,
      exact: true,
    });
    await expect(sourceSummary).toBeVisible();
    await expect(
      sourceSummary
        .getByRole('paragraph')
        .filter({ hasText: /^Source materials$/ })
    ).toBeVisible();
    await expect(
      sourceSummary
        .locator('[data-slot="badge"]')
        .filter({ hasText: /^3 extraction-ready files$/ })
    ).toBeVisible();
    await expect(
      sourceSummary
        .getByText('Audio · 1, Spreadsheet · 1, Worksheet document · 1', {
          exact: true,
        })
        .first()
    ).toBeVisible();
    await expect(
      sourceSummary.getByText('Ready for future AI extraction', { exact: true })
    ).toBeVisible();
    await expect(
      sourceSummary.getByText(/Audio extraction · Audio · 1/)
    ).toBeVisible();
    await expect(
      sourceSummary.getByText(/Worksheet extraction · Worksheet document · 1/)
    ).toBeVisible();
    await expect(
      sourceSummary.getByText(/Spreadsheet import · Spreadsheet · 1/)
    ).toBeVisible();

    const sourceMaterialFilter = page.getByRole('combobox', {
      name: 'Source material',
      exact: true,
    });
    await sourceMaterialFilter.selectOption('worksheet');
    await expect(page).toHaveURL(/source=worksheet/);
    await expect(
      page.getByRole('heading', { name: activityTitle, exact: true }).first()
    ).toBeVisible();
    await sourceMaterialFilter.selectOption('spreadsheet');
    await expect(page).toHaveURL(/source=spreadsheet/);
    await expect(
      page.getByRole('heading', { name: activityTitle, exact: true }).first()
    ).toBeVisible();
    await sourceMaterialFilter.selectOption('audio');
    await expect(page).toHaveURL(/source=audio/);
    await expect(
      page.getByRole('heading', { name: activityTitle, exact: true }).first()
    ).toBeVisible();
    await page.getByRole('button', { name: /^clear filters$/i }).click();
    await expect(page).not.toHaveURL(/source=/);

    const savedActivityCard = page.getByRole('article', {
      name: new RegExp(`^${activityTitle}`),
    });
    await savedActivityCard
      .getByRole('link', { name: /^edit activity$/i })
      .click();
    await expect(page).toHaveURL(/\/dashboard\/activities\/[^/]+$/);
    await expect(
      page.getByRole('textbox', { name: 'Title', exact: true })
    ).toHaveValue(activityTitle, { timeout: 20_000 });
    await expect(page.getByText('3 attached')).toBeVisible();
    await expect(
      page
        .getByText(`Listening track ${uniqueSuffix}.mp3`, { exact: true })
        .first()
    ).toBeVisible();
    await expect(
      page.getByRole('button', {
        name: new RegExp(`remove Listening track ${uniqueSuffix}\\.mp3`, 'i'),
      })
    ).toBeVisible();
    await expectNoBrowserErrors(monitor, 'source material attachment');
  });
});
