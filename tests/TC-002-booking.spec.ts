import { test, expect } from '@playwright/test';
import tc002 from './test-data/TC-002.json';

test('TC-002 - Confirm booking for seeded Bengaluru property room', async ({ page }) => {
  await page.goto(tc002.path);

  await page.getByTestId(tc002.data.roomTestId).click();
  await page.getByTestId('guest-name-input').fill(tc002.data.guestName);
  await page.getByTestId('guest-email-input').fill(tc002.data.guestEmail);
  await page.getByTestId('guest-phone-input').fill(tc002.data.guestPhone);
  await page.getByTestId('confirm-booking-submit').click();

  const confirmation = page.getByTestId('confirmation-panel');
  await expect(confirmation.getByTestId('reservation-number')).toHaveText(
    new RegExp(tc002.expected.reservationNumberPattern)
  );
  await expect(confirmation.getByTestId('confirmation-property-name')).toHaveText(
    tc002.expected.propertyName
  );
  await expect(confirmation.getByTestId('confirmation-dates')).toHaveText(tc002.expected.stayDates);
});
