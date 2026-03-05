import { test, expect } from '@playwright/test';

test('Birthday web full flow verification', async ({ page }) => {
  await page.goto('http://localhost:3000');

  // 1. Password Stage
  await expect(page.locator('#password-screen')).toBeVisible();
  await page.fill('#password-input', '090211');
  await page.click('#submit-btn');

  // 2. Matrix & Text Stage
  await expect(page.locator('#main-content')).toBeVisible();
  await expect(page.locator('#matrix-canvas')).toBeVisible();

  // 3. 3D Gallery Stage (After morphing text)
  // The transition takes about 1.5s * 12 words ~ 18s
  await page.waitForTimeout(20000);

  await expect(page.locator('#threejs-container')).toBeVisible();
});
