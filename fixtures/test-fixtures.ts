import { test as base } from '@playwright/test';
import { DashboardPage } from '../pages/DashboardPage';
import { EmployeeManagementPage } from '../pages/EmployeeManagementPage';

/**
 * Typed fixture extensions that inject fully constructed page objects into
 * every test. Using fixtures rather than beforeEach hooks keeps tests
 * declarative and ensures page objects are scoped to the test's own Page
 * instance — critical for parallel execution correctness.
 */
type PageFixtures = {
  dashboardPage: DashboardPage;
  employeePage: EmployeeManagementPage;
};

export const test = base.extend<PageFixtures>({
  dashboardPage: async ({ page }, use) => {
    await use(new DashboardPage(page));
  },

  employeePage: async ({ page }, use) => {
    await use(new EmployeeManagementPage(page));
  },
});

export { expect } from '@playwright/test';
