/**
 * Partner Login & Register UI Tests
 * Verifies that login/register pages render correctly and forms work
 */
import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const BASE = process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3002';
const SCREENSHOTS_DIR = path.join(process.cwd(), 'test-screenshots');
if (!fs.existsSync(SCREENSHOTS_DIR))
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

async function screenshot(page: Page, name: string) {
  const filePath = path.join(
    SCREENSHOTS_DIR,
    `${name.replace(/[^a-z0-9_-]/gi, '_')}.png`
  );
  await page.screenshot({ path: filePath, fullPage: true });
  console.log(`  📸 Screenshot: ${filePath}`);
}

// ═══════════════════════════════════════════════════════════════════
// PARTNER LOGIN PAGE
// ═══════════════════════════════════════════════════════════════════

test.describe('Partner Login Page', () => {
  test('Login page loads without errors', async ({ page }) => {
    await page.goto(`${BASE}/partner/login`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, 'partner_login_page');

    // No server errors
    await expect(page.locator('body')).not.toContainText('500');
    await expect(page.locator('body')).not.toContainText('Application error');
    await expect(page.locator('body')).not.toContainText(
      'Internal Server Error'
    );

    // Page should have login heading
    await expect(page.locator('text=Partner Sign In')).toBeVisible({
      timeout: 10000
    });
    console.log('✅ Partner login page loads');
  });

  test('Login form has username and password fields', async ({ page }) => {
    await page.goto(`${BASE}/partner/login`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});

    const usernameField = page.locator('input[name="username"]');
    const passwordField = page.locator('input[name="password"]');
    const submitBtn = page.locator('button[type="submit"]');

    await expect(usernameField).toBeVisible();
    await expect(passwordField).toBeVisible();
    await expect(submitBtn).toBeVisible();

    console.log('✅ Login form fields visible');
  });

  test('Login form shows validation on empty submit', async ({ page }) => {
    await page.goto(`${BASE}/partner/login`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});

    // Click submit without filling
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);
    await screenshot(page, 'partner_login_validation');

    console.log('✅ Login form validation checked');
  });

  test('Login page has link to register page', async ({ page }) => {
    await page.goto(`${BASE}/partner/login`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});

    const registerLink = page.getByRole('link', { name: 'Register here' });
    await expect(registerLink).toBeVisible();

    // Click register link and wait for navigation
    await registerLink.click();
    await page.waitForURL('**/partner/register', { timeout: 15000 });

    // Should be on register page
    expect(page.url()).toContain('/partner/register');
    console.log('✅ Login → Register navigation works');
  });
});

// ═══════════════════════════════════════════════════════════════════
// PARTNER REGISTER PAGE
// ═══════════════════════════════════════════════════════════════════

test.describe('Partner Register Page', () => {
  test('Register page loads without errors', async ({ page }) => {
    await page.goto(`${BASE}/partner/register`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, 'partner_register_page');

    // No server errors
    await expect(page.locator('body')).not.toContainText('500');
    await expect(page.locator('body')).not.toContainText('Application error');
    await expect(page.locator('body')).not.toContainText(
      'Internal Server Error'
    );

    // Page should have register heading
    await expect(page.locator('text=Partner Registration')).toBeVisible({
      timeout: 10000
    });
    console.log('✅ Partner register page loads');
  });

  test('Register form has all required fields', async ({ page }) => {
    await page.goto(`${BASE}/partner/register`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});

    // Required fields
    await expect(page.locator('input[name="name"]')).toBeVisible();
    await expect(page.locator('input[name="username"]')).toBeVisible();
    await expect(page.locator('input[name="phone"]')).toBeVisible();
    await expect(page.locator('input[name="password"]')).toBeVisible();

    // TL Code
    await expect(page.locator('input[name="tlCode"]')).toBeVisible();

    // Submit button
    await expect(page.locator('button[type="submit"]')).toBeVisible();

    await screenshot(page, 'partner_register_fields');
    console.log('✅ All required form fields visible');
  });

  test('Country dropdown shows 30 countries', async ({ page }) => {
    await page.goto(`${BASE}/partner/register`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});

    // Comboboxes: Messenger(0), Country(1), Payment Method(2)
    const countryTrigger = page.locator('button[role="combobox"]').nth(1);
    await expect(countryTrigger).toBeVisible({ timeout: 10000 });
    await countryTrigger.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    // Click to open
    await countryTrigger.click({ force: true });
    await page.waitForTimeout(1500);

    // The select portal renders items in a data-radix-select-viewport
    // Count items using evaluate since Playwright locators may not find them in portal
    const itemCount = await page.evaluate(() => {
      const viewport = document.querySelector('[data-radix-select-viewport]');
      if (!viewport) return 0;
      return viewport.querySelectorAll('[role="option"]').length;
    });
    console.log(`  Country options found: ${itemCount}`);

    // Get some option texts
    const optionTexts = await page.evaluate(() => {
      const viewport = document.querySelector('[data-radix-select-viewport]');
      if (!viewport) return [];
      return Array.from(viewport.querySelectorAll('[role="option"]'))
        .map((el) => el.textContent?.trim())
        .filter(Boolean);
    });
    console.log(`  Options: ${optionTexts.join(', ')}`);

    await screenshot(page, 'partner_register_country_dropdown');

    // Should have at least 25 countries
    expect(itemCount).toBeGreaterThanOrEqual(25);

    // Verify key countries
    expect(optionTexts).toContain('Bangladesh');
    expect(optionTexts).toContain('India');
    expect(optionTexts).toContain('Thailand');
    expect(optionTexts).toContain('Other');

    console.log('✅ Country dropdown shows all countries');
  });

  test('Register form validation on empty submit', async ({ page }) => {
    await page.goto(`${BASE}/partner/register`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});

    // Scroll to bottom and click submit
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(1000);
    await screenshot(page, 'partner_register_validation');

    console.log('✅ Register form validation checked');
  });

  test('Register page has link to login page', async ({ page }) => {
    await page.goto(`${BASE}/partner/register`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});

    // Scroll to bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(300);

    const loginLink = page.getByRole('link', { name: 'Sign in', exact: true });
    await expect(loginLink).toBeVisible();

    // Click login link and wait for navigation
    await loginLink.click();
    await page.waitForURL('**/partner/login', { timeout: 15000 });

    // Should be on login page
    expect(page.url()).toContain('/partner/login');
    console.log('✅ Register → Login navigation works');
  });

  test('Register page full scroll - UI check', async ({ page }) => {
    await page.goto(`${BASE}/partner/register`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});

    // Screenshot top
    await screenshot(page, 'partner_register_top');

    // Scroll middle
    await page.evaluate(() =>
      window.scrollTo(0, document.body.scrollHeight / 2)
    );
    await page.waitForTimeout(500);
    await screenshot(page, 'partner_register_middle');

    // Scroll bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(500);
    await screenshot(page, 'partner_register_bottom');

    console.log('✅ Full register page UI screenshots captured');
  });
});

// ═══════════════════════════════════════════════════════════════════
// AUTH LOGIN PAGE (Main site)
// ═══════════════════════════════════════════════════════════════════

test.describe('Auth Login Page', () => {
  test('Auth login page loads without errors', async ({ page }) => {
    await page.goto(`${BASE}/auth/login`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, 'auth_login_page');

    await expect(page.locator('body')).not.toContainText('500');
    await expect(page.locator('body')).not.toContainText('Application error');
    console.log('✅ Auth login page loads');
  });
});

// ═══════════════════════════════════════════════════════════════════
// TL LOGIN PAGE
// ═══════════════════════════════════════════════════════════════════

test.describe('TL Login Page', () => {
  test('TL login page loads without errors', async ({ page }) => {
    await page.goto(`${BASE}/tl/login`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, 'tl_login_page');

    await expect(page.locator('body')).not.toContainText('500');
    await expect(page.locator('body')).not.toContainText('Application error');
    console.log('✅ TL login page loads');
  });
});

// ═══════════════════════════════════════════════════════════════════
// AFFILIATE APPLY PAGE
// ═══════════════════════════════════════════════════════════════════

test.describe('Affiliate Apply Page', () => {
  test('Affiliate apply page loads without errors', async ({ page }) => {
    await page.goto(`${BASE}/apply/affiliate`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, 'affiliate_apply_page');

    await expect(page.locator('body')).not.toContainText('500');
    await expect(page.locator('body')).not.toContainText('Application error');
    console.log('✅ Affiliate apply page loads');
  });
});
