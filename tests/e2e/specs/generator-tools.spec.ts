import { expect, test } from '@playwright/test';

const tools = [
  {
    h1: 'Bingo game generator for your word list',
    path: '/bingo-game-generator',
    title: /Bingo Game Generator/,
  },
  {
    h1: 'Board game maker for classroom review',
    path: '/board-game-maker',
    title: /Board Game Maker/,
  },
  {
    h1: 'Spelling worksheet generator for your weekly word list',
    path: '/spelling-worksheet-generator',
    title: /Spelling Worksheet Generator/,
  },
] as const;

for (const tool of tools) {
  test(`${tool.path} is an indexable generator with FAQ markup`, async ({
    page,
    request,
  }) => {
    const response = await page.goto(tool.path);
    expect(response?.status()).toBe(200);
    const html = (await response?.text()) ?? '';

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(tool.h1);
    await expect(page).toHaveTitle(tool.title);
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).toContain('"@type":"BreadcrumbList"');
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      new URL(tool.path, page.url()).toString()
    );

    await expect(
      page.getByRole('main').locator('a[href="/teachers"]')
    ).not.toHaveCount(0);
    await expect(
      page.getByRole('main').locator('a[href="/templates"]')
    ).not.toHaveCount(0);

    expect((await request.get(`/fr${tool.path}`)).status()).toBe(404);
  });
}

test('bingo generator builds the requested number of cards', async ({
  page,
}) => {
  await page.goto('/bingo-game-generator');
  await page.waitForFunction(
    () => document.documentElement.dataset.hydrated === 'true'
  );
  await expect(page.locator('[data-bingo-print] article')).toHaveCount(4);

  await page.locator('select').nth(0).selectOption('3');
  await page.locator('select').nth(1).selectOption('2');
  await expect(page.locator('[data-bingo-print] article')).toHaveCount(2);
  await expect(
    page.locator('[data-bingo-print] article').first()
  ).toContainText('FREE');

  await page.getByRole('button', { name: 'Shuffle cards' }).click();
  await expect(page.locator('[data-bingo-print] article')).toHaveCount(2);
  await expect(page.getByRole('button', { name: 'Print cards' })).toBeEnabled();
});

test('board game maker renders a start-to-finish printed board', async ({
  page,
}) => {
  await page.goto('/board-game-maker');
  await page.waitForFunction(
    () => document.documentElement.dataset.hydrated === 'true'
  );
  await expect(page.getByLabel('Board title')).toHaveValue(
    'Classroom review board'
  );
  await expect(
    page.locator('[data-board-game-print] .board-space')
  ).toHaveCount(12);
  await expect(
    page.locator('[data-board-game-print] .board-space').first()
  ).toContainText(/start/i);
  await expect(
    page.locator('[data-board-game-print] .board-space').last()
  ).toContainText(/finish/i);

  await page.getByLabel('Columns').selectOption('5');
  await page.getByLabel('Board title').fill('Unit 4 review board');
  await expect(page.locator('[data-board-game-print]')).toContainText(
    'Unit 4 review board'
  );
});

test('the new generator pages are listed in the sitemap', async ({
  request,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).toContain('/bingo-game-generator</loc>');
  expect(sitemap).toContain('/board-game-maker</loc>');
  expect(sitemap).toContain('/spelling-worksheet-generator</loc>');
});

test('spelling worksheet generator builds a printable page from the list', async ({
  page,
}) => {
  await page.goto('/spelling-worksheet-generator');
  await page.waitForFunction(
    () => document.documentElement.dataset.hydrated === 'true'
  );
  await page.getByLabel('Spelling words').fill('cat\ndog\nfish\nbird');
  const sheet = page.locator('[data-spelling-print]');
  await expect(
    sheet.getByRole('heading', { name: /Fill in the missing letters/ })
  ).toBeVisible();
  await expect(
    sheet.getByRole('heading', { name: /Unscramble the letters/ })
  ).toBeVisible();
  await expect(sheet).toContainText(/[A-D]\. CAT/);
  await expect(
    page.getByRole('button', { name: 'Print worksheet' })
  ).toBeEnabled();

  await page
    .getByLabel('Grade and topic preset')
    .selectOption({ label: 'Grade 3: Silent letters' });
  await expect(page.getByLabel('Spelling words')).toHaveValue(/^knee - /);
  await expect(
    sheet.getByRole('heading', { name: 'Spelling words: silent letters' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Example spelling word lists by grade' })
  ).toBeVisible();
});
