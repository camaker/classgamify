import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import {
  expectHealthyPage,
  installPageHealthMonitor,
  localizedPath,
  setTheme,
  type LocaleMode,
  type ThemeMode,
} from '../fixtures/page-health';

const publicPages = [
  { path: '/', name: 'home' },
  { path: '/templates', name: 'templates' },
  { path: '/create', name: 'create' },
  { path: '/worksheets', name: 'worksheets' },
  { path: '/play/demo-food', name: 'student play demo' },
  { path: '/pricing', name: 'pricing' },
  { path: '/about', name: 'about' },
  { path: '/teachers', name: 'teachers' },
  { path: '/contact', name: 'contact' },
  { path: '/contact?subject=classroom', name: 'classroom contact' },
  { path: '/roadmap', name: 'roadmap' },
  { path: '/blog', name: 'blog index' },
  { path: '/cookie', name: 'cookie policy' },
  { path: '/privacy', name: 'privacy policy' },
  { path: '/terms', name: 'terms of service' },
  { path: '/auth/login', name: 'login' },
  { path: '/auth/register', name: 'register' },
  { path: '/auth/forgot-password', name: 'forgot password' },
  { path: '/auth/reset-password', name: 'reset password' },
] as const;

const smokeMatrix: Array<{ locale: LocaleMode; theme: ThemeMode }> = [
  { locale: 'en', theme: 'dark' },
  { locale: 'en', theme: 'light' },
  { locale: 'zh', theme: 'dark' },
  { locale: 'zh', theme: 'light' },
];

const classroomContactCases = [
  {
    fieldKeys: [
      'contact_classroom_learners_label',
      'contact_classroom_grade_label',
      'contact_classroom_material_label',
      'contact_classroom_routine_label',
      'contact_classroom_need_label',
    ],
    locale: 'en',
  },
  {
    fieldKeys: [
      'contact_classroom_learners_label',
      'contact_classroom_grade_label',
      'contact_classroom_material_label',
      'contact_classroom_routine_label',
      'contact_classroom_need_label',
    ],
    locale: 'zh',
  },
] as const;
type LocaleMessages = Record<string, string>;

const localeMessages: Record<LocaleMode, LocaleMessages> = {
  en: readLocaleMessages('en'),
  zh: readLocaleMessages('zh'),
};

const worksheetEntryCases = [
  {
    actionKey: 'worksheets_page_mode_fill_blank_action',
    template: 'fill-blank',
    titleKey: 'worksheets_page_mode_fill_blank_title',
  },
  {
    actionKey: 'worksheets_page_mode_line_match_action',
    template: 'line-match',
    titleKey: 'worksheets_page_mode_line_match_title',
  },
  {
    actionKey: 'worksheets_page_mode_listening_action',
    template: 'listening',
    titleKey: 'worksheets_page_mode_listening_title',
  },
  {
    actionKey: 'worksheets_page_mode_group_sort_action',
    template: 'group-sort',
    titleKey: 'worksheets_page_mode_group_sort_title',
  },
] as const;

const templateEntryCases = [
  { nameKey: 'activity_template_quiz_name', template: 'quiz' },
  {
    nameKey: 'activity_template_match_up_name',
    template: 'match-up',
  },
  {
    nameKey: 'activity_template_line_match_name',
    template: 'line-match',
  },
  {
    nameKey: 'activity_template_group_sort_name',
    template: 'group-sort',
  },
  {
    nameKey: 'activity_template_fill_blank_name',
    template: 'fill-blank',
  },
  {
    nameKey: 'activity_template_listening_name',
    template: 'listening',
  },
  {
    nameKey: 'activity_template_matching_pairs_name',
    template: 'matching-pairs',
  },
  {
    nameKey: 'activity_template_open_box_name',
    template: 'open-box',
  },
] as const;

function readLocaleMessages(locale: LocaleMode): LocaleMessages {
  return JSON.parse(
    readFileSync(
      new URL(
        `../../../project.inlang/messages/${locale}.json`,
        import.meta.url
      ),
      'utf8'
    )
  ) as LocaleMessages;
}

function getLocaleMessage(locale: LocaleMode, key: string) {
  const value = localeMessages[locale][key];
  if (!value) throw new Error(`Missing locale message ${locale}:${key}`);

  return value;
}

function formatLocaleMessage(message: string, values: Record<string, string>) {
  return message.replace(/\{(\w+)\}/g, (placeholder, key) => {
    return values[key] ?? placeholder;
  });
}

function getTemplateEntryActionLabel(locale: LocaleMode, nameKey: string) {
  return formatLocaleMessage(
    getLocaleMessage(locale, 'activity_template_start_action'),
    { template: getLocaleMessage(locale, nameKey) }
  );
}

function expectedLocalizedUrlPattern(path: string, locale: LocaleMode) {
  return new RegExp(`${escapeRegExp(localizedPath(path, locale))}$`);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

test.describe('public page smoke coverage', () => {
  test.describe.configure({ timeout: 120_000 });

  for (const { locale, theme } of smokeMatrix) {
    test(`renders all public pages in ${locale}/${theme}`, async ({ page }) => {
      await setTheme(page, theme);
      const monitor = installPageHealthMonitor(page);

      for (const publicPage of publicPages) {
        await test.step(publicPage.name, async () => {
          await expectHealthyPage(
            page,
            monitor,
            localizedPath(publicPage.path, locale),
            { theme }
          );
        });
      }
    });
  }

  test('opens the home page login modal', async ({ page }) => {
    await setTheme(page, 'dark');
    const monitor = installPageHealthMonitor(page);

    await expectHealthyPage(page, monitor, '/', { theme: 'dark' });
    await page.getByRole('button', { name: /^log in$/i }).click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('input[name="email"]')).toBeVisible();
    await expect(dialog.locator('input[name="password"]')).toBeVisible();
    monitor.expectNoErrors('home login modal');
  });

  test('shows the starter preview before scrolling on desktop and mobile', async ({
    page,
  }) => {
    await setTheme(page, 'light');
    const monitor = installPageHealthMonitor(page);

    for (const viewport of [
      { width: 1280, height: 720 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(viewport);
      await expectHealthyPage(page, monitor, '/', { theme: 'light' });
      await page.evaluate(() => document.fonts.ready);

      const preview = page.getByRole('region', {
        name: getLocaleMessage('en', 'home_hero_preview_label'),
      });
      await expect(preview).toBeVisible();
      const previewBox = await preview.boundingBox();
      const signalBox = await page
        .getByRole('heading', {
          name: getLocaleMessage('en', 'home_signal_panel_title'),
        })
        .boundingBox();
      expect(previewBox).not.toBeNull();
      expect(signalBox).not.toBeNull();
      if (!previewBox || !signalBox) continue;
      expect(previewBox.y).toBeLessThan(viewport.height);
      expect(signalBox.y).toBeGreaterThan(previewBox.y);
    }

    const sampleLink = page.getByRole('link', {
      name: getLocaleMessage('en', 'home_hero_play_sample'),
    });
    await expect(sampleLink).toHaveAttribute('href', '/play/demo-food');
    await sampleLink.click();
    await expect(page).toHaveURL(/\/play\/demo-food$/);
    monitor.expectNoErrors('home starter preview');
  });

  for (const locale of ['en', 'zh'] as const) {
    test(`warns guests before editing an activity in ${locale}`, async ({
      page,
    }) => {
      await setTheme(page, 'light');
      const monitor = installPageHealthMonitor(page);
      await expectHealthyPage(page, monitor, localizedPath('/create', locale), {
        theme: 'light',
      });

      // The notice waits for hydration and the client session check, which
      // takes several seconds on a dev server.
      await expect(
        page.getByText(
          getLocaleMessage(locale, 'create_guest_save_notice_title')
        )
      ).toBeVisible({ timeout: 20_000 });
      await expect(
        page.getByText(
          getLocaleMessage(locale, 'create_guest_save_notice_description')
        )
      ).toBeVisible();
      await expect(
        page.getByRole('link', {
          name: getLocaleMessage(locale, 'create_guest_register_action'),
        })
      ).toHaveAttribute('href', /\/auth\/register\?/);
      monitor.expectNoErrors(`guest create notice ${locale}`);
    });
  }

  for (const { fieldKeys, locale } of classroomContactCases) {
    test(`shows classroom inquiry fields in ${locale}`, async ({ page }) => {
      await setTheme(page, 'light');
      const monitor = installPageHealthMonitor(page);

      await expectHealthyPage(
        page,
        monitor,
        localizedPath('/contact?subject=classroom', locale),
        { theme: 'light' }
      );

      for (const fieldKey of fieldKeys) {
        // Exact match: each field also has a guidance card whose aria-label
        // starts with the same field name.
        await expect(
          page.getByLabel(getLocaleMessage(locale, fieldKey), { exact: true })
        ).toBeVisible();
      }

      await expect(
        page.getByLabel(getLocaleMessage(locale, 'contact_message'))
      ).toHaveValue(
        getLocaleMessage(locale, 'contact_classroom_message_template')
      );

      await expect(
        page.getByText(
          getLocaleMessage(locale, 'contact_classroom_details_description')
        )
      ).toBeVisible();

      const bodyText = (await page.locator('body').innerText()).trim();
      expect(bodyText).not.toMatch(/HSK|Hanzi|Lang Study|getlangstudy/i);
      monitor.expectNoErrors(`classroom contact ${locale}`);
    });
  }

  for (const locale of ['en', 'zh'] as const) {
    test(`worksheets page enters template-specific creation flows in ${locale}`, async ({
      page,
    }) => {
      await setTheme(page, 'light');
      const monitor = installPageHealthMonitor(page);

      await expectHealthyPage(
        page,
        monitor,
        localizedPath('/worksheets', locale),
        { theme: 'light' }
      );

      await expect(
        page.getByRole('heading', {
          name: getLocaleMessage(locale, 'worksheets_page_title'),
        })
      ).toBeVisible();

      for (const mode of worksheetEntryCases) {
        await expect(
          page.getByRole('heading', {
            name: getLocaleMessage(locale, mode.titleKey),
            exact: true,
          })
        ).toBeVisible();

        const link = page
          .getByRole('link', {
            name: getLocaleMessage(locale, mode.actionKey),
          })
          .first();

        await expect(link).toHaveAttribute(
          'href',
          localizedPath(
            `/create?source=worksheets&template=${mode.template}`,
            locale
          )
        );
      }

      const bodyText = (await page.locator('body').innerText()).trim();
      expect(bodyText).not.toMatch(/HSK|Hanzi|Lang Study|getlangstudy/i);
      monitor.expectNoErrors(`worksheets template entry ${locale}`);
    });

    test(`templates page enters template-specific creation flows in ${locale}`, async ({
      page,
    }) => {
      await setTheme(page, 'light');
      const monitor = installPageHealthMonitor(page);

      await expectHealthyPage(
        page,
        monitor,
        localizedPath('/templates', locale),
        { theme: 'light' }
      );

      await expect(
        page.getByRole('heading', {
          name: getLocaleMessage(locale, 'templates_page_title'),
        })
      ).toBeVisible();

      await expect(page.locator('[data-template-example]')).toHaveCount(
        templateEntryCases.length
      );
      await expect(
        page.locator('[data-template-example="quiz"]')
      ).toContainText(getLocaleMessage(locale, 'activity_scaffold_quiz_title'));
      await expect(
        page.locator('[data-template-example="matching-pairs"]')
      ).toContainText(
        getLocaleMessage(locale, 'activity_scaffold_matching_pairs_title')
      );
      if (locale === 'en') {
        await expect(
          page.getByRole('link', {
            name: getLocaleMessage(locale, 'templates_page_guide_quiz'),
          })
        ).toHaveAttribute('href', '/classroom-quiz-game');
        await expect(
          page.getByRole('link', {
            name: getLocaleMessage(locale, 'templates_page_guide_matching'),
          })
        ).toHaveAttribute('href', '/classroom-matching-game');
      } else {
        await expect(
          page.locator('a[href="/classroom-quiz-game"]')
        ).toHaveCount(0);
        await expect(
          page.locator('a[href="/classroom-matching-game"]')
        ).toHaveCount(0);
      }

      for (const action of templateEntryCases) {
        const link = page
          .getByRole('link', {
            name: getTemplateEntryActionLabel(locale, action.nameKey),
          })
          .first();

        await expect(link).toHaveAttribute(
          'href',
          localizedPath(
            `/create?source=templates&template=${action.template}`,
            locale
          )
        );
      }

      const lineMatchAction = templateEntryCases.find(
        (action) => action.template === 'line-match'
      );
      if (!lineMatchAction) throw new Error('Missing line-match action case.');

      await page
        .getByRole('link', {
          name: getTemplateEntryActionLabel(locale, lineMatchAction.nameKey),
        })
        .first()
        .click();
      await expect(page).toHaveURL(
        expectedLocalizedUrlPattern(
          '/create?source=templates&template=line-match',
          locale
        )
      );
      // The line-match starter is loaded into the editor: its title fills the
      // Title field. (Playwright has no getByDisplayValue; assert the value.)
      await expect(page.locator('input[name="title"]')).toHaveValue(
        getLocaleMessage(locale, 'activity_scaffold_line_match_title')
      );
      // The hidden template handoff also has an output named after this field;
      // target the select itself.
      await expect(
        page.getByRole('combobox', {
          name: getLocaleMessage(
            locale,
            'activity_form_field_primary_template'
          ),
          exact: true,
        })
      ).toHaveValue('line-match');

      const bodyText = (await page.locator('body').innerText()).trim();
      expect(bodyText).not.toMatch(/HSK|Hanzi|Lang Study|getlangstudy/i);
      monitor.expectNoErrors(`templates template entry ${locale}`);
    });
  }

  for (const locale of ['en', 'zh'] as const) {
    test(`public pages never name competitors in ${locale}`, async ({
      page,
    }) => {
      for (const path of [
        '/',
        '/templates',
        '/worksheets',
        '/pricing',
        '/contact',
        '/roadmap',
      ]) {
        await page.goto(localizedPath(path, locale));
        await expect(page.locator('h1').first()).toBeVisible({
          timeout: 20_000,
        });
        const bodyText = await page.locator('body').innerText();
        expect(bodyText, path).not.toMatch(/wordwall|liveworksheets/i);
      }
    });
  }

  test('paid plans keep their checkout action', async ({ page }) => {
    await page.goto('/pricing');
    await expect(
      page.getByRole('link', {
        name: getLocaleMessage('en', 'pricing_card_get_started_for_free'),
      })
    ).toBeVisible({ timeout: 20_000 });
    // Guests see the paid-plan action as a sign-in trigger for checkout.
    await expect(
      page.getByRole('button', {
        name: getLocaleMessage('en', 'pricing_card_get_started'),
      })
    ).toHaveCount(2);
  });

  test('template cards have their own icons and no mode badge', async ({
    page,
  }) => {
    await page.goto('/templates');
    const cards = page.getByRole('article');
    await expect(cards).toHaveCount(8, { timeout: 20_000 });
    await expect(page.getByText('Creation path')).toHaveCount(0);
    await expect(cards.getByText('Individual', { exact: true })).toHaveCount(0);
  });

  test('template pages finish their localization in fr, pt-BR, and ar', async ({
    page,
  }) => {
    for (const locale of ['fr', 'pt-BR', 'ar'] as const) {
      await page.goto(`/${locale}/templates`);
      const body = await page.locator('body').innerText();
      expect(body, locale).not.toMatch(/I drink ___ in the morning/);
      expect(body, locale).not.toMatch(
        /Which fruit do people say keeps the doctor away/
      );
      await expect(
        page.locator('footer').getByText('Legal', { exact: true })
      ).toHaveCount(0);

      const cards = page.getByRole('article');
      await expect(cards).toHaveCount(8);
      for (let index = 0; index < 8; index += 1) {
        const card = cards.nth(index);
        const cardName = (
          await card.getByRole('heading', { level: 2 }).innerText()
        ).trim();
        const actionName = (
          await card.locator('a[href*="source=templates"]').innerText()
        ).trim();
        expect(actionName.endsWith(cardName), `${locale}/${cardName}`).toBe(
          true
        );
      }
    }
  });

  test('teachers page explains three classroom scenarios with search intent', async ({
    page,
  }) => {
    await page.goto('/teachers');
    await expect(
      page.getByRole('heading', { name: 'Put a classroom game to work' })
    ).toBeVisible();
    await expect(page.getByText(/classroom review games/i)).toBeVisible();
    await expect(
      page.getByText(/vocabulary games for the classroom/i)
    ).toBeVisible();
    await expect(page.getByText(/classroom team games/i)).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Open the classroom review game guide' })
    ).toHaveAttribute('href', '/review-game-for-classroom');
  });

  test('teachers page uses the same class format for Open the box', async ({
    page,
  }) => {
    await page.goto('/teachers');
    await expect(
      page.locator('dl').filter({ hasText: 'Open the box' })
    ).toContainText('Whole class');
    await expect(
      page.locator('tbody tr').filter({ hasText: 'Open the box' })
    ).toContainText('Whole class');
  });

  test('public demo is discoverable while other play links stay blocked', async ({
    request,
  }) => {
    const robots = await (await request.get('/robots.txt')).text();
    expect(robots).toContain('Allow: /play/demo-');
    expect(robots).toContain('Allow: /fr/play/demo-');
    expect(robots).toContain('Disallow: /play');

    const sitemap = await (await request.get('/sitemap.xml')).text();
    expect(sitemap).toContain('/play/demo-food</loc>');
    expect(sitemap).toContain('/fr/play/demo-food</loc>');

    const demo = await request.get('/play/demo-food');
    expect(demo.status()).toBe(200);
    const html = (await demo.text()) ?? '';
    expect(html).not.toContain('name="robots"');
  });

  test('health check responds with pong', async ({ request }) => {
    const response = await request.get('/api/ping');

    await expect(response).toBeOK();
    expect(await response.json()).toEqual({ message: 'pong' });
  });
});
