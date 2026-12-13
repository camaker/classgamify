import { expect, test, type Page } from '@playwright/test';

const PHONE = { width: 390, height: 664 };

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForFunction(
    () => document.documentElement.dataset.hydrated === 'true'
  );
}

async function getSharedLink(page: Page, button: string) {
  await page.getByRole('button', { name: button }).click();
  const dialog = page.getByTestId('share-link-dialog');
  await expect(dialog.getByTestId('share-link-qr')).toBeVisible();
  const link = new URL(await dialog.getByRole('textbox').inputValue());
  expect(link.search).toBe('?utm_source=friend&utm_medium=copy');
  return link.toString();
}

test('shared bingo cards open with the same words and layout', async ({
  page,
  browser,
}) => {
  await open(page, '/bingo-game-generator');
  await page
    .getByRole('textbox', { name: 'Word list' })
    .fill('red\nblue\ngreen\npink\nblack\nwhite\ngrey\nbrown\ngold');
  await page.locator('select').nth(0).selectOption('3');
  await page.locator('select').nth(1).selectOption('2');
  await page.getByRole('button', { name: 'Shuffle cards' }).click();
  const cards = page.locator('[data-bingo-print]');
  const sentCards = await cards.innerText();
  const link = await getSharedLink(page, 'Share these cards');

  const friend = await browser.newPage({ viewport: PHONE });
  await open(friend, link);
  const banner = friend.getByTestId('shared-link-banner');
  await expect(banner).toContainText('Made from 9 words');
  await expect(banner.getByRole('button', { name: 'Print' })).toBeInViewport();
  expect(await friend.locator('[data-bingo-print]').innerText()).toBe(
    sentCards
  );
  await friend.close();
});

test('a shared board game keeps its title, prompts, and columns', async ({
  page,
}) => {
  await open(page, '/board-game-maker');
  await page.getByLabel('Board title').fill('Unit 4 & 5');
  await page.getByLabel('Columns').selectOption('5');
  const link = await getSharedLink(page, 'Share this board');

  await page.goto('about:blank');
  await open(page, link);
  await expect(page.getByLabel('Board title')).toHaveValue('Unit 4 & 5');
  await expect(page.getByLabel('Columns')).toHaveValue('5');
  await expect(page.getByTestId('shared-link-banner')).toContainText(
    '12 spaces'
  );
});

test('shared spelling practice hides the answers from students', async ({
  page,
}) => {
  await open(page, '/spelling-game-generator');
  await page.getByRole('textbox').first().fill('planet\ncomet');
  const link = await getSharedLink(page, 'Send to students');

  await page.setViewportSize(PHONE);
  await page.goto('about:blank');
  await open(page, link);
  const practice = page.locator('#spelling-practice');
  await expect(practice.locator('li')).toHaveCount(2);
  await expect(practice).not.toContainText('planet');
  await expect(practice.locator('textarea')).toHaveCount(0);
  await page.getByRole('button', { name: 'Start spelling' }).click();
  await expect(page.getByLabel('Spell word 1')).toBeInViewport();
  await page.getByLabel('Spell word 1').fill('planet');
  await page.getByLabel('Spell word 2').fill('comit');
  await page.getByRole('button', { name: 'Check answers' }).click();
  await expect(practice).toContainText('1 of 2 correct');
});

test('a cut link says so and the plain page has no banner', async ({
  page,
}) => {
  await open(
    page,
    '/spelling-game-generator?utm_source=friend#count=3&list=planet%0Acom'
  );
  await expect(page.getByTestId('shared-link-banner')).toContainText(
    'Part of this link is missing'
  );
  await expect(page.getByLabel('Spell word 1')).toBeVisible();

  await page.goto('about:blank');
  await open(page, '/spelling-game-generator');
  await expect(page.getByTestId('shared-link-banner')).toHaveCount(0);
});
