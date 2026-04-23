import { Page, Locator, expect } from '@playwright/test';
import { TIMEOUTS } from '../utils/constants';

/**
 * BasePage provides framework-level abstractions over raw Playwright APIs.
 *
 * All page objects extend this class. Methods here handle OrangeHRM's Vue/OxD
 * component library quirks: animated spinners, custom dropdowns, and toast
 * notifications that are invisible to naive Playwright wait strategies.
 */
export abstract class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigate(path: string): Promise<void> {
    await this.page.goto(path, { waitUntil: 'domcontentloaded' });
    await this.waitForPageLoad();
  }

  async waitForPageLoad(): Promise<void> {
    // Wait for OrangeHRM's full-page loading overlay to clear before proceeding.
    // The spinner appears on every SPA route transition; ignoring it causes
    // race conditions where elements are found but not yet interactive.
    const spinner = this.page.locator('.oxd-loading-spinner');

    try {
      await spinner.waitFor({ state: 'visible', timeout: 2_000 });
      await spinner.waitFor({ state: 'hidden', timeout: TIMEOUTS.long });
    } catch {
      // Fast loads may not render the spinner at all — that is fine.
    }

    await this.page.waitForLoadState('networkidle');
  }

  async selectFromCustomDropdown(
    triggerLocator: Locator,
    optionText: string
  ): Promise<void> {
    await triggerLocator.click();
    const option = this.page
      .locator('.oxd-select-option, .oxd-autocomplete-option')
      .filter({ hasText: optionText });
    await option.waitFor({ state: 'visible', timeout: TIMEOUTS.medium });
    await option.click();
  }

  async waitForSuccessToast(): Promise<void> {
    const toast = this.page.locator('.oxd-toast--success');
    await toast.waitFor({ state: 'visible', timeout: TIMEOUTS.medium });
    await expect(toast).toBeVisible();
  }

  async waitForErrorToast(): Promise<void> {
    const toast = this.page.locator('.oxd-toast--error');
    await toast.waitFor({ state: 'visible', timeout: TIMEOUTS.medium });
    await expect(toast).toBeVisible();
  }

  async getTableRows(): Promise<Locator[]> {
    await this.page
      .locator('.oxd-table-body')
      .waitFor({ state: 'visible', timeout: TIMEOUTS.medium });
    return this.page.locator('.oxd-table-body .oxd-table-row').all();
  }
}
