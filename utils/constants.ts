import path from 'path';

export const AUTH_FILE = path.join(__dirname, '../.auth/user.json');

export const MOCK_PROFILE_IMAGE = path.join(__dirname, '../fixtures/mock-profile.png');

export const BASE_URL =
  process.env.BASE_URL ?? 'https://opensource-demo.orangehrmlive.com';

export const CREDENTIALS = {
  username: process.env.HRMS_USERNAME ?? 'Admin',
  password: process.env.HRMS_PASSWORD ?? 'admin123',
} as const;

export const TIMEOUTS = {
  short: 5_000,
  medium: 15_000,
  long: 45_000,
} as const;

export const ROUTES = {
  login: '/web/index.php/auth/login',
  dashboard: '/web/index.php/dashboard/index',
  employeeList: '/web/index.php/pim/viewEmployeeList',
  addEmployee: '/web/index.php/pim/addEmployee',
} as const;

export const API_PATTERNS = {
  employeeList: '**/api/v2/pim/employees**',
} as const;
