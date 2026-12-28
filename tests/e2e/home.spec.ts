import { expect, test } from '@playwright/test';

test('el panel abre en la raíz', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Panel del restaurante' })).toBeVisible();
});
