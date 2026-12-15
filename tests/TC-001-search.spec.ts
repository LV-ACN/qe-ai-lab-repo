import { test, expect } from '@playwright/test';
import tc001 from './test-data/TC-001.json';

test('TC-001 - Search for Bengaluru hotels returns seeded property', async ({ page }) => {
  await page.goto(tc001.path);

  await page.getByTestId('destination-input').fill(tc001.data.destination);
  await page.getByTestId('check-in-input').fill(tc001.data.checkIn);
  await page.getByTestId('check-out-input').fill(tc001.data.checkOut);
  await page.getByTestId('rooms-input').fill(tc001.data.rooms);
  await page.getByTestId('adults-input').fill(tc001.data.adults);

  await page.getByTestId('search-submit').click();

  const resultCard = page.getByTestId('property-card').first();
  await expect(resultCard.getByTestId('property-name')).toHaveText(tc001.expected.propertyName);
  await expect(resultCard.getByTestId('nightly-rate')).toContainText(tc001.expected.nightlyRateContains);
});
