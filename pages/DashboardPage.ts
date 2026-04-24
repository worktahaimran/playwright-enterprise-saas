import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { ROUTES } from '../utils/constants';

export class DashboardPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async goto(): Promise<void> {
    await this.navigate(ROUTES.dashboard);
  }

  async verifyLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/dashboard/, { timeout: 20_000 });
    await this.waitForPageLoad();
    await expect(
      this.page.getByRole('heading', { name: 'Dashboard' })
    ).toBeVisible();
  }

  async navigateToPIM(): Promise<void> {
    await this.page.getByRole('link', { name: 'PIM' }).click();
    await this.waitForPageLoad();
    await expect(this.page).toHaveURL(/pim/);
  }

  async getLoggedInUsername(): Promise<string> {
    const usernameDisplay = this.page.locator('.oxd-userdropdown-name');
    await usernameDisplay.waitFor({ state: 'visible' });
    return (await usernameDisplay.textContent()) ?? '';
  }
}
