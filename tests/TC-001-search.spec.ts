import { test, expect } from '@playwright/test';
import tc from './test-data/TC-001.json';

test('TC-001 - Search for Bengaluru hotels returns seeded property', async ({ page }) => {
  await page.goto(tc.path);

  await page.getByTestId('destination-input').fill(tc.data.destination);
  await page.getByTestId('check-in-input').fill(tc.data.checkIn);
  await page.getByTestId('check-out-input').fill(tc.data.checkOut);
  await page.getByTestId('rooms-input').fill(tc.data.rooms);
  await page.getByTestId('adults-input').fill(tc.data.adults);
  await page.getByRole('button', { name: tc.data.searchButtonName }).click();

  await expect(page.getByTestId('search-results')).toBeVisible();
  await expect(page.getByTestId('property-card').first()).toBeVisible();
  await expect(page.getByTestId('property-name').first()).toContainText(
    tc.expected.propertyName
  );
  await expect(page.getByTestId('nightly-rate').first()).toBeVisible();
});
