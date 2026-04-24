import { FullConfig } from '@playwright/test';
import fs from 'fs';
import path from 'path';

// Minimal 1×1 pixel PNG (RGB, no alpha) — valid binary fixture used for profile upload tests
const MOCK_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

async function globalSetup(_config: FullConfig): Promise<void> {
  const authDir = path.join(__dirname, '../.auth');
  const fixturesDir = path.join(__dirname, '../fixtures');
  const mockImagePath = path.join(fixturesDir, 'mock-profile.png');

  if (!fs.existsSync(authDir)) {
    fs.mkdirSync(authDir, { recursive: true });
  }

  if (!fs.existsSync(fixturesDir)) {
    fs.mkdirSync(fixturesDir, { recursive: true });
  }

  if (!fs.existsSync(mockImagePath)) {
    fs.writeFileSync(mockImagePath, Buffer.from(MOCK_PNG_BASE64, 'base64'));
    console.log('[global-setup] Mock profile image created at', mockImagePath);
  }
}

export default globalSetup;
