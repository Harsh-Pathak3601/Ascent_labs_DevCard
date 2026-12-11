import { expect, test } from '@playwright/test';

test.describe('DevCard User Journey', () => {
  test('looks up a GitHub username, inspects profile and card, and visits contact', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Track\. Analyze\. Showcase\./i })).toBeVisible();

    await page.getByLabel(/Enter GitHub username/i).fill('avadev');
    await page.getByRole('button', { name: /Generate Card/i }).click();

    await expect(page).toHaveURL(/\/u\/avadev/);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByTestId('shareable-devcard')).toBeVisible();

    await page.getByRole('tab', { name: /Editorial/i }).click();
    await expect(page.getByTestId('shareable-devcard')).toHaveAttribute('data-layout', 'editorial');

    await page.getByRole('link', { name: /^Contact$/i }).click();
    await expect(page).toHaveURL(/\/contact/);
    await expect(page.getByRole('heading', { name: /Direct line to the studio/i })).toBeVisible();
  });
});
