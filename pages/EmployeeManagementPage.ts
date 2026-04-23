import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { ROUTES, TIMEOUTS } from '../utils/constants';

export interface NewEmployeeData {
  firstName: string;
  middleName?: string;
  lastName: string;
}

export class EmployeeManagementPage extends BasePage {
  private readonly addButton: Locator;
  private readonly firstNameInput: Locator;
  private readonly middleNameInput: Locator;
  private readonly lastNameInput: Locator;
  private readonly saveButton: Locator;
  private readonly searchButton: Locator;
  private readonly tableBody: Locator;

  constructor(page: Page) {
    super(page);

    this.addButton = page.getByRole('button', { name: 'Add' });
    this.firstNameInput = page.getByPlaceholder('First Name');
    this.middleNameInput = page.getByPlaceholder('Middle Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.saveButton = page.getByRole('button', { name: 'Save' });
    this.searchButton = page.getByRole('button', { name: 'Search' });
    this.tableBody = page.locator('.oxd-table-body');
  }

  // ─── Navigation ──────────────────────────────────────────────────────────────

  async gotoEmployeeList(): Promise<void> {
    await this.navigate(ROUTES.employeeList);
  }

  async gotoAddEmployee(): Promise<void> {
    await this.navigate(ROUTES.addEmployee);
  }

  // ─── Add-Employee form ────────────────────────────────────────────────────────

  async clickAdd(): Promise<void> {
    await this.addButton.click();
    await this.waitForPageLoad();
    await expect(this.page).toHaveURL(/addEmployee/);
  }

  async fillEmployeeForm(data: NewEmployeeData): Promise<void> {
    await this.firstNameInput.waitFor({ state: 'visible', timeout: TIMEOUTS.medium });
    await this.firstNameInput.fill(data.firstName);

    if (data.middleName) {
      await this.middleNameInput.fill(data.middleName);
    }

    await this.lastNameInput.fill(data.lastName);
  }

  /**
   * Uploads a profile picture using Playwright's setInputFiles to target the
   * hidden <input type="file"> that backs the avatar widget.
   *
   * We first try to click the photo placeholder (which triggers browser file
   * dialog in manual use). In automation, setInputFiles bypasses the dialog and
   * injects the file buffer directly — no OS-level file picker required.
   */
  async uploadProfilePicture(absoluteFilePath: string): Promise<void> {
    const photoWrapper = this.page.locator(
      '.employee-image-wrapper, .orangehrm-edit-employee-image'
    );

    if (await photoWrapper.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await photoWrapper.click();
    }

    const fileInput = this.page.locator('input[type="file"]').first();
    await fileInput.waitFor({ state: 'attached', timeout: TIMEOUTS.medium });
    await fileInput.setInputFiles(absoluteFilePath);

    // Allow the Vue component time to render the image preview
    await this.page.waitForTimeout(800);
  }

  async saveEmployee(): Promise<void> {
    await this.saveButton.click();
    await this.waitForPageLoad();
  }

  // ─── Employee List / Search ───────────────────────────────────────────────────

  /**
   * Searches by employee name using OrangeHRM's autocomplete input.
   * The field accepts free text and filters server-side; we type the value
   * and submit rather than selecting from a dropdown suggestion, because the
   * autocomplete delay is variable on the shared demo server.
   */
  async searchByName(firstName: string, lastName: string): Promise<void> {
    const nameAutocomplete = this.page
      .getByPlaceholder('Type for hints...')
      .first();

    await nameAutocomplete.waitFor({ state: 'visible', timeout: TIMEOUTS.medium });
    await nameAutocomplete.fill(`${firstName} ${lastName}`);

    // Let the autocomplete API call resolve before submitting the outer form
    await this.page.waitForTimeout(600);

    // Select the first suggestion if one appears
    const suggestion = this.page.locator('.oxd-autocomplete-option').first();
    if (await suggestion.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await suggestion.click();
    }

    await this.searchButton.click();
    await this.waitForPageLoad();
  }

  // ─── Assertions ───────────────────────────────────────────────────────────────

  async assertEmployeeInGrid(firstName: string, lastName: string): Promise<void> {
    await this.tableBody.waitFor({ state: 'visible', timeout: TIMEOUTS.medium });

    const matchingRow = this.page.locator('.oxd-table-row', {
      hasText: lastName,
    });

    await expect(matchingRow.first()).toBeVisible({ timeout: TIMEOUTS.medium });
    await expect(matchingRow.first()).toContainText(firstName);
  }

  async assertRedirectedToPersonalDetails(): Promise<void> {
    await expect(this.page).toHaveURL(/viewPersonalDetails/, {
      timeout: TIMEOUTS.medium,
    });
  }

  /**
   * Verifies the UI handles a back-end error gracefully — specifically that the
   * page did not crash and shows either an error notification, an empty-state
   * message, or a visible error alert rather than a blank screen.
   */
  async assertGracefulErrorHandling(): Promise<void> {
    const body = this.page.locator('body');
    await expect(body).toBeVisible();

    // The application header must remain intact — page must not be blank/crashed
    const header = this.page.locator(
      '.oxd-topbar-header, .orangehrm-header-container'
    );
    await expect(header).toBeVisible({ timeout: TIMEOUTS.medium });

    const errorToast = this.page.locator(
      '.oxd-toast--error, .oxd-toast[class*="error"]'
    );
    const emptyState = this.page.locator(
      '.oxd-table-row--with-border >> text=No Records Found, ' +
        '.orangehrm-empty-space, ' +
        '[class*="empty"]'
    );
    const inlineAlert = this.page.locator('.oxd-alert--error, [role="alert"]');

    const errorShown = await Promise.any([
      errorToast.waitFor({ state: 'visible', timeout: TIMEOUTS.medium }).then(() => true),
      emptyState.waitFor({ state: 'visible', timeout: TIMEOUTS.medium }).then(() => true),
      inlineAlert.waitFor({ state: 'visible', timeout: TIMEOUTS.medium }).then(() => true),
    ]).catch(() => false);

    expect(
      errorShown,
      'Expected the UI to show an error indicator or empty state after a 500 response, but none were found'
    ).toBe(true);
  }
}
