import { test, expect } from '@playwright/test';
import testData from './test-data/tc-001.json';

test('[TC-001][Search] Search for Bengaluru hotels returns seeded property', async ({ page }) => {
  await page.goto(testData.path);

  await page.getByTestId('destination-input').fill(testData.data.destination);
  await page.getByTestId('check-in-input').fill(testData.data.checkIn);
  await page.getByTestId('check-out-input').fill(testData.data.checkOut);
  await page.getByTestId('rooms-input').fill(testData.data.rooms);
  await page.getByTestId('adults-input').fill(testData.data.adults);
  await page.getByTestId('search-submit').click();

  await expect(page.getByTestId('property-name')).toContainText(testData.expected.propertyName);
  await expect(page.getByTestId('nightly-rate')).toBeVisible();
  await expect(page.getByTestId('view-rooms-link')).toBeVisible();
});
