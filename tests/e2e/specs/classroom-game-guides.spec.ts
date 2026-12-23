import {
  type APIRequestContext,
  expect,
  type Page,
  test,
} from '@playwright/test';

const guides = [
  {
    path: '/classroom-quiz-game',
    heading: 'Turn review questions into a classroom quiz game',
    example: 'Which word means a red or green fruit?',
    action: 'Create a classroom quiz',
    template: 'quiz',
  },
  {
    path: '/classroom-matching-game',
    heading: 'Matching game maker: turn pairs students should know into a game',
    example: 'Food words and categories',
    action: 'Create a matching game',
    template: 'matching-pairs',
  },
] as const;

for (const guide of guides) {
  test(`${guide.template} guide has a real example and opens its editor`, async ({
    page,
  }: {
    page: Page;
  }) => {
    const response = await page.goto(guide.path);
    expect(response?.status()).toBe(200);
    expect(await response?.text()).toContain(guide.example);

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      guide.heading
    );
    await expect(page.getByText(guide.example)).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new URL(guide.path, page.url()).toString()
    );
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(
      0
    );

    await page.getByRole('link', { name: guide.action }).click();
    await expect(page).toHaveURL(/\/create\?/);
    const editorUrl = new URL(page.url());
    expect(editorUrl.pathname).toBe('/create');
    expect(editorUrl.searchParams.get('source')).toBe('templates');
    expect(editorUrl.searchParams.get('template')).toBe(guide.template);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
}

test('quiz guide links to the student demo without mislabeling the matching guide', async ({
  page,
}: {
  page: Page;
}) => {
  await page.goto('/classroom-quiz-game');
  await expect(
    page.getByRole('link', { name: 'Try the student quiz' })
  ).toHaveAttribute('href', '/play/demo-food');

  await page.goto('/classroom-matching-game');
  await expect(
    page.getByRole('main').locator('a[href="/play/demo-food"]')
  ).toHaveCount(0);
  await expect(
    page.getByRole('table', { name: 'Example food word and category pairs' })
  ).toContainText('apple');
  await expect(
    page.getByRole('table', { name: 'Example food word and category pairs' })
  ).toContainText('fruit');
});

for (const guide of guides) {
  for (const locale of ['zh', 'es']) {
    test(`${locale} version of ${guide.template} guide returns 404`, async ({
      request,
    }: {
      request: APIRequestContext;
    }) => {
      const response = await request.get(`/${locale}${guide.path}`);
      expect(response.status()).toBe(404);
      expect(await response.text()).not.toContain(guide.heading);
    });
  }
}

const templateGuides = [
  {
    path: '/templates/match-up',
    template: 'match-up',
    heading:
      'Word matching game template for terms, meanings, and translations',
    example: 'bakery food',
  },
  {
    path: '/templates/line-match',
    template: 'line-match',
    heading: 'Line matching worksheet students complete online',
    example: 'bakery food',
  },
  {
    path: '/templates/group-sort',
    template: 'group-sort',
    heading: 'Group sort game maker for your class',
    example: 'Container',
  },
  {
    path: '/templates/fill-blank',
    template: 'fill-blank',
    heading: 'Fill in the blank worksheet maker students complete online',
    example: 'I drink ___ in the morning.',
  },
  {
    path: '/templates/listening',
    template: 'listening',
    heading: 'Listening quiz template for language practice',
    example: 'The cup has water in it.',
  },
  {
    path: '/templates/open-box',
    template: 'open-box',
    heading: 'Open the box template for prompts and review rounds',
    example: 'Which fruit do people say keeps the doctor away?',
  },
] as const;

for (const guide of templateGuides) {
  test(`${guide.template} template guide is indexable and opens its editor`, async ({
    page,
  }: {
    page: Page;
  }) => {
    const response = await page.goto(guide.path);
    expect(response?.status()).toBe(200);
    const html = (await response?.text()) ?? '';
    expect(html).toContain(guide.example);
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).toContain('"@type":"BreadcrumbList"');

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      guide.heading
    );
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new URL(guide.path, page.url()).toString()
    );
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(
      0
    );
    await expect(
      page.getByRole('heading', { name: 'Frequently asked questions' })
    ).toBeVisible();
    await expect(
      page.getByRole('main').locator('a[href="/classroom-quiz-game"]')
    ).toHaveCount(1);

    await page
      .getByRole('main')
      .locator(`a[href="/create?source=templates&template=${guide.template}"]`)
      .first()
      .click();
    await expect(page).toHaveURL(/\/create\?/);
    const editorUrl = new URL(page.url());
    expect(editorUrl.searchParams.get('template')).toBe(guide.template);
  });
}

test('template guide aliases, unknown templates, and other locales', async ({
  request,
}: {
  request: APIRequestContext;
}) => {
  const quiz = await request.get('/templates/quiz', { maxRedirects: 0 });
  expect(quiz.status()).toBe(308);
  expect(quiz.headers().location).toMatch(/\/classroom-quiz-game$/);

  const pairs = await request.get('/templates/matching-pairs', {
    maxRedirects: 0,
  });
  expect(pairs.status()).toBe(308);
  expect(pairs.headers().location).toMatch(/\/classroom-matching-game$/);

  const tracked = await request.get('/templates/quiz?utm_source=newsletter', {
    maxRedirects: 0,
  });
  expect(tracked.status()).toBe(308);
  expect(tracked.headers().location).toMatch(
    /\/classroom-quiz-game\?utm_source=newsletter$/
  );

  expect((await request.get('/templates/not-a-template')).status()).toBe(404);
  const localizedGuide = await request.get('/es/templates/match-up', {
    maxRedirects: 0,
  });
  expect(localizedGuide.status()).toBe(307);
  expect(localizedGuide.headers().location).toMatch(/\/templates\/match-up$/);

  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const guide of templateGuides) {
    expect(sitemap).toContain(`${guide.path}</loc>`);
  }
  expect(sitemap).not.toContain('/templates/quiz<');
});

test('English template directory links every card to its guide', async ({
  page,
}: {
  page: Page;
}) => {
  await page.goto('/templates');
  for (const href of [
    '/classroom-quiz-game',
    '/classroom-matching-game',
    ...templateGuides.map((guide) => guide.path),
  ]) {
    await expect(
      page.getByRole('main').locator(`a[href="${href}"]`)
    ).toHaveCount(href === '/templates/match-up' ? 2 : 1);
  }
  await expect(
    page.getByRole('heading', {
      name: 'Pick a template by the content you have',
    })
  ).toBeVisible();

  // Other locales link each card to the playable English guide, and the demo
  // button opens the match-up guide instead of the blocked /play/demo.
  await page.goto('/es/templates');
  const guideLinks = page.getByRole('main').locator('a[href^="/templates/"]');
  await expect(guideLinks).toHaveCount(templateGuides.length + 1);
  await expect(guideLinks.first()).toHaveAttribute(
    'href',
    '/templates/match-up'
  );
  await expect(
    page.getByRole('main').locator('a[href="/es/juegos-para-clase"]')
  ).toHaveCount(1);
});

test('footer links language versions so crawlers can reach them', async ({
  page,
}) => {
  await page.goto('/worksheets');
  const footer = page.locator('footer');
  // Same page where the translation is indexable, home page otherwise.
  await expect(footer.locator('a[href="/es/worksheets"]')).toHaveCount(1);
  await expect(footer.locator('a[href="/ar/worksheets"]')).toHaveCount(0);
  await footer.locator('a[href="/ar/"]').click();
  await expect(page).toHaveURL(/\/ar\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
});

test('homepage explains the workflow, links examples, and answers FAQs', async ({
  page,
}: {
  page: Page;
}) => {
  const response = await page.goto('/');
  const html = (await response?.text()) ?? '';
  expect(html).toContain('"@type":"FAQPage"');
  // No SoftwareApplication node: without real ratings or reviews Google
  // treats it as invalid, and the page must never advertise a paid offer.
  expect(html).not.toContain('"@type":"SoftwareApplication"');
  expect(html).not.toMatch(/"@type":"Offer"/);

  await expect(
    page.getByRole('heading', {
      name: 'From lesson content to student results in three steps',
    })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Eight classroom game templates' })
  ).toBeVisible();
  for (const guide of templateGuides) {
    await expect(
      page.getByRole('main').locator(`a[href="${guide.path}"]`)
    ).toHaveCount(1);
  }
  await expect(page.getByText('Do students need an account?')).toBeVisible();
  await expect(
    page.getByRole('main').getByRole('link', { name: /How teachers use/ })
  ).toHaveAttribute('href', '/teachers');

  await page.goto('/fr/');
  await expect(
    page.getByText('Les élèves ont-ils besoin d’un compte ?')
  ).toBeVisible();
  await expect(
    page.getByRole('main').locator('a[href^="/templates/"]')
  ).toHaveCount(0);
  // All eight example cards plus "See all templates" stay on /fr/templates.
  await expect(
    page.locator(
      'section[aria-labelledby="home-examples-heading"] a[href="/fr/templates"]'
    )
  ).toHaveCount(9);
  await expect(page.locator('a[href="/fr/blog"]')).toHaveCount(0);
});

const landingGuides = [
  {
    path: '/review-game-for-classroom',
    heading:
      'Review game for the classroom: turn a unit into something students play',
  },
  {
    path: '/spelling-game-generator',
    heading: 'Spelling game generator for your word list',
  },
] as const;

for (const guide of landingGuides) {
  test(`${guide.path} is indexable with FAQ markup`, async ({
    page,
    request,
  }: {
    page: Page;
    request: APIRequestContext;
  }) => {
    const response = await page.goto(guide.path);
    expect(response?.status()).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      guide.heading
    );
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new URL(guide.path, page.url()).toString()
    );
    await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(
      0
    );
    const html = (await response?.text()) ?? '';
    expect(html).toContain('FAQPage');
    expect(html).toContain('BreadcrumbList');

    const zh = await request.get(`/zh${guide.path}`);
    expect(zh.status()).toBe(404);
  });
}

test('spelling generator checks typed answers in the browser', async ({
  page,
}: {
  page: Page;
}) => {
  await page.goto('/spelling-game-generator');
  // Typing before hydration finishes is dropped, so retry the whole flow
  // until the controlled inputs are wired up.
  await expect(async () => {
    await page.getByLabel(/Your word list/).fill('apple\nbread');
    await page.getByRole('button', { name: 'Make spelling practice' }).click();
    await page.getByLabel('Spell word 1').fill('apple');
    await page.getByLabel('Spell word 2').fill('brad');
    await page.getByRole('button', { name: 'Check answers' }).click();
    await expect(page.getByText('1 of 2 correct')).toBeVisible({
      timeout: 1000,
    });
  }).toPass({ timeout: 15_000 });
  await expect(page.getByText('Answer: bread')).toBeVisible();
});

test('group sort guide examples play in the editor on the same page', async ({
  page,
}) => {
  await page.goto('/templates/group-sort');
  await expect(
    page.getByRole('heading', { name: 'How to make a group sort game' })
  ).toBeVisible();
  const sample = await page
    .locator('section[aria-labelledby="template-samples-heading"] pre')
    .first()
    .innerText();
  // The runner is interactive only after hydration, so retry the whole step.
  await expect(async () => {
    await page.getByLabel('Your rows').fill(sample);
    await page.getByRole('button', { name: 'Play with my rows' }).click();
    await expect(
      page.locator('[data-first-screen-game]').getByText('whisper').first()
    ).toBeVisible({ timeout: 1000 });
  }).toPass();
});

test('sitemap carries lastmod and llms.txt lists the guides', async ({
  request,
}: {
  request: APIRequestContext;
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).not.toMatch(/<changefreq>|<priority>/);
  expect(sitemap).toContain('/review-game-for-classroom');
  expect(sitemap).toContain('/spelling-game-generator');
  expect((sitemap.match(/<url>/g) ?? []).length).toBe(
    (sitemap.match(/<lastmod>\d{4}-\d{2}-\d{2}/g) ?? []).length
  );

  const llms = await request.get('/llms.txt');
  expect(llms.status()).toBe(200);
  const text = await llms.text();
  expect(text.startsWith('# ClassGamify')).toBe(true);
  expect(text).toContain('/spelling-game-generator');
});

test('template guides are playable without an account', async ({
  page,
}: {
  page: Page;
}) => {
  await page.goto('/templates/match-up');
  await page.getByRole('link', { name: 'Try a live example' }).click();
  // Clicks before hydration are dropped, so retry until the score shows.
  await expect(async () => {
    await page.getByRole('button', { name: 'Check answers' }).click({
      timeout: 1000,
    });
    await expect(page.getByText(/\d+ of \d+ correct/)).toBeVisible({
      timeout: 1000,
    });
  }).toPass({ timeout: 20_000 });
  expect(new URL(page.url()).pathname).toBe('/templates/match-up');
});

test('Spanish class games page and spelling save actions', async ({
  page,
  request,
}: {
  page: Page;
  request: APIRequestContext;
}) => {
  const response = await page.goto('/es/juegos-para-clase');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toContainText(
    'Juegos para clase'
  );
  expect((await response?.text()) ?? '').toContain('FAQPage');
  expect((await request.get('/juegos-para-clase')).status()).toBe(404);

  await page.goto('/spelling-game-generator');
  await expect(
    page.getByRole('link', { name: 'Save as a dictation activity' })
  ).toHaveAttribute('href', /template=listening/);
  await expect(
    page.getByRole('link', { name: 'Save as fill in the blank' })
  ).toHaveAttribute('href', /template=fill-blank/);
});

test('template landing pages no longer link to the blocked play demo', async ({
  request,
}: {
  request: APIRequestContext;
}) => {
  for (const prefix of ['', '/fr', '/de', '/es', '/pt-BR', '/ar']) {
    const response = await request.get(`${prefix}/templates`);
    expect(response.status(), `${prefix}/templates`).toBe(200);
    const html = (await response.text()) ?? '';
    expect(html, `${prefix}/templates`).not.toContain('/play/demo');
    expect(html, `${prefix}/templates`).toContain('/templates/match-up');
  }
});
