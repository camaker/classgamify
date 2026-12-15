import { expect, test, type Page } from '@playwright/test';

async function focusTitle(page: Page) {
  await page.goto('/create');
  await page.waitForFunction(
    () => document.documentElement.dataset.hydrated === 'true'
  );
  const title = page.locator('input[name="title"]');
  // Keep the title near the bottom, independent of the guest notice's height.
  await title.evaluate((field) =>
    window.scrollBy(0, field.getBoundingClientRect().top - 710)
  );
  await title.click();
  await expect(title).toBeFocused();
  return title;
}

test.describe('create on a phone', () => {
  test.use({
    viewport: { width: 360, height: 800 },
    isMobile: true,
    hasTouch: true,
  });

  for (const mode of ['layout', 'visual']) {
    test(`keeps the title visible when the ${mode} viewport shrinks`, async ({
      page,
    }) => {
      const title = await focusTitle(page);
      const resize = (height: number) =>
        mode === 'layout'
          ? page.setViewportSize({ width: 360, height })
          : page.evaluate((height) => {
              const viewport = window.visualViewport!;
              Object.defineProperty(viewport, 'height', {
                configurable: true,
                value: height,
              });
              viewport.dispatchEvent(new Event('resize'));
            }, height);

      await expect
        .poll(() => title.evaluate((el) => el.getBoundingClientRect().top))
        .toBeGreaterThan(400);
      await resize(400);
      await expect
        .poll(() =>
          title.evaluate((el) => {
            const rect = el.getBoundingClientRect();
            return rect.top >= 64 && rect.bottom <= 400;
          })
        )
        .toBe(true);
      await expect(title).toBeFocused();

      const position = () => page.evaluate(() => window.scrollY);
      const revealed = await position();
      await page.mouse.wheel(0, 100);
      await expect.poll(position).toBeGreaterThan(revealed);
      const manual = await position();
      await resize(800);
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
          )
      );
      expect(await position()).toBe(manual);
      await expect(title).toBeFocused();
    });
  }
});

test('desktop resizing leaves the editor in place', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await focusTitle(page);
  const before = await page.evaluate(() => window.scrollY);
  await page.setViewportSize({ width: 1280, height: 400 });
  await page.waitForFunction(() => window.innerHeight === 400);
  expect(await page.evaluate(() => window.scrollY)).toBe(before);
});
