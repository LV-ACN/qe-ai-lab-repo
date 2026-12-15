import { test, expect } from '@playwright/test';
import tc from './test-data/TC-002.json';

test('TC-002 - Confirm booking for seeded Bengaluru property room', async ({ page }) => {
  await page.goto(tc.path);

  await page.getByTestId(`select-room-${tc.data.roomId}`).click();
  await expect(page.getByTestId('guest-section')).toBeVisible();

  await page.getByTestId('guest-name-input').fill(tc.data.guestName);
  await page.getByTestId('guest-email-input').fill(tc.data.email);
  await page.getByTestId('guest-phone-input').fill(tc.data.phone);
  await page.getByTestId('confirm-booking-submit').click();

  await expect(page.getByTestId('confirmation-panel')).toBeVisible();
  await expect(page.getByTestId('reservation-number')).not.toBeEmpty();
  await expect(page.getByTestId('confirmation-property-name')).toHaveText(
    tc.expected.propertyName
  );
  await expect(page.getByTestId('confirmation-dates')).toHaveText(tc.expected.stayDates);
});
