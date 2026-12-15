import { test, expect } from '@playwright/test';
import testData from './test-data/tc-002.json';

test('[TC-002][Booking] Confirm booking for seeded Bengaluru property room', async ({ page }) => {
  await page.goto(testData.path);

  await page.getByTestId(`select-room-${testData.data.roomId}`).click();
  await page.getByTestId('guest-name-input').fill(testData.data.guestName);
  await page.getByTestId('guest-email-input').fill(testData.data.email);
  await page.getByTestId('guest-phone-input').fill(testData.data.phone);
  await page.getByTestId('confirm-booking-submit').click();

  await expect(page.getByTestId('reservation-number')).not.toBeEmpty();
  await expect(page.getByTestId('confirmation-property-name')).toHaveText(
    testData.expected.propertyName
  );
  await expect(page.getByTestId('confirmation-dates')).toHaveText(testData.expected.stayDates);
});
