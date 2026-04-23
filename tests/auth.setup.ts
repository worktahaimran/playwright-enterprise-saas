import { test as setup, expect } from '@playwright/test';
import path from 'path';
import { CREDENTIALS, ROUTES } from '../utils/constants';

/**
 * auth.setup.ts runs once per Playwright project dependency cycle.
 *
 * It performs a full UI login, then serialises the authenticated browser
 * context (cookies + localStorage) to .auth/user.json via storageState.
 * All downstream 'e2e' projects load that file instead of repeating the
 * login flow — cutting per-test overhead and reducing flakiness caused by
 * repeated auth requests against the shared demo server.
 */
const AUTH_FILE = path.join(__dirname, '../.auth/user.json');

setup('authenticate and persist session', async ({ page }) => {
  await page.goto(ROUTES.login, { waitUntil: 'domcontentloaded' });

  await expect(
    page.getByRole('heading', { name: 'Login' })
  ).toBeVisible({ timeout: 30_000 });

  await page.getByPlaceholder('Username').fill(CREDENTIALS.username);
  await page.getByPlaceholder('Password').fill(CREDENTIALS.password);
  await page.getByRole('button', { name: 'Login' }).click();

  // Confirm successful authentication before persisting the session
  await expect(page).toHaveURL(/dashboard/, { timeout: 30_000 });
  await expect(
    page.getByRole('heading', { name: 'Dashboard' })
  ).toBeVisible({ timeout: 15_000 });

  await page.context().storageState({ path: AUTH_FILE });
  console.log('[auth.setup] Session state saved to', AUTH_FILE);
});
