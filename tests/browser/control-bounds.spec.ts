import { expect, test } from '@playwright/test';

test.use({ hasTouch: true, viewport: { width: 320, height: 568 } });

test('sound and navigation stay reachable without activating nearby whitespace', async ({
  page,
}) => {
  await page.route('https://fonts.**/*', (route) => route.abort());
  await page.goto('/');
  const sound = page.locator('#unmute-btn');
  const settings = page.locator('#tab-calibration');
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  for (const control of [sound, settings]) {
    const box = await control.boundingBox();
    if (!box) throw new Error('Missing control');
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(320);
    const y = box.y + box.height / 2;
    await page.touchscreen.tap(box.x + box.width + 2, y);
    await expect(sound).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#tab-cockpit')).toHaveAttribute(
      'aria-current',
      'page',
    );
  }
  await sound.tap();
  await expect(sound).toHaveAttribute('aria-pressed', 'false');
  await sound.focus();
  await page.keyboard.press('Enter');
  await expect(sound).toHaveAttribute('aria-pressed', 'true');
  await settings.tap();
  await expect(settings).toHaveAttribute('aria-current', 'page');
});
