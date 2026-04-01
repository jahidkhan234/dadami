/**
 * Partner Signup (1xbet-style) & Turnover Display Tests
 */

import { expect, Page, test } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const BASE = process.env.PLAYWRIGHT_BASE_URL || 'http://76.13.222.232:3002';

const SCREENSHOTS_DIR = path.join(process.cwd(), 'test-screenshots');
if (!fs.existsSync(SCREENSHOTS_DIR))
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });

async function screenshot(page: Page, name: string) {
  const filePath = path.join(
    SCREENSHOTS_DIR,
    `ps_${name.replace(/[^a-z0-9_-]/gi, '_')}.png`
  );
  await page.screenshot({ path: filePath, fullPage: true });
  console.log(`  📸 ${filePath}`);
}

/** Navigate to signup and wait for client-side hydration */
async function gotoSignup(page: Page) {
  await page.goto(`${BASE}/apply/affiliate`);
  await page.waitForSelector('h1:has-text("Registration")', { timeout: 20000 });
  await page.waitForSelector('input[placeholder="First name"]', {
    timeout: 20000
  });
}

async function loginAsUser(
  page: Page,
  username = 'casinouser01',
  password = 'Test@123'
) {
  await page.goto(`${BASE}/auth/login`);
  await page.waitForSelector('input[type="password"]', { timeout: 15000 });
  await page
    .locator('input[name="username"], input[placeholder*="username" i]')
    .first()
    .fill(username);
  await page.locator('input[type="password"]').first().fill(password);
  await page.locator('button[type="submit"]').first().click();
  await page
    .waitForURL((url) => !url.pathname.includes('/login'), { timeout: 20000 })
    .catch(() => {});
}

test.describe('Partner Signup — 1xbet style', () => {
  test('Page loads with Registration heading', async ({ page }) => {
    await gotoSignup(page);
    await screenshot(page, '01_signup_page');
    await expect(page.locator('body')).not.toContainText('Application error');
    await expect(page.locator('h1')).toContainText('Registration');
    console.log('✅ Signup page loads with Registration heading');
  });

  test('First name and Last name fields exist side by side', async ({
    page
  }) => {
    await gotoSignup(page);
    await expect(page.locator('input[placeholder="First name"]')).toBeVisible();
    await expect(page.locator('input[placeholder="Last name"]')).toBeVisible();
    console.log('✅ First + Last name fields visible');
  });

  test('Email field visible', async ({ page }) => {
    await gotoSignup(page);
    await expect(page.locator('input[type="email"]')).toBeVisible();
    console.log('✅ Email field visible');
  });

  test('Messenger label and Telegram option in dropdown', async ({ page }) => {
    await gotoSignup(page);
    await screenshot(page, '02_signup_messenger');
    await expect(page.locator('text=Messenger').first()).toBeVisible();

    // Open messenger dropdown
    const comboboxes = page.locator('[role="combobox"]');
    await comboboxes.first().click();
    // Wait for the Radix Select portal to render options
    await page
      .waitForSelector('[role="listbox"]', { timeout: 5000 })
      .catch(() => {});
    await page.waitForTimeout(500);
    await screenshot(page, '02b_signup_messenger_open');

    // Radix Select renders options in a portal — look anywhere in page
    const telegramOption = page.locator('text=Telegram').first();
    await expect(telegramOption).toBeVisible({ timeout: 5000 });
    console.log('✅ Messenger dropdown has Telegram');
    await page.keyboard.press('Escape');
  });

  test('Country label visible', async ({ page }) => {
    await gotoSignup(page);
    await expect(page.locator('text=Country').first()).toBeVisible();
    console.log('✅ Country field visible');
  });

  test('Phone field with +880 prefix', async ({ page }) => {
    await gotoSignup(page);
    await expect(page.locator('text=+880').first()).toBeVisible();
    await expect(
      page.locator('input[placeholder="01XXXXXXXXX"]')
    ).toBeVisible();
    console.log('✅ Phone field with +880 prefix');
  });

  test('Payment details — payout method + user account', async ({ page }) => {
    await gotoSignup(page);
    await screenshot(page, '03_signup_payment');
    await expect(page.locator('text=Payment details').first()).toBeVisible();
    await expect(
      page.locator('text=Preferred payout method').first()
    ).toBeVisible();
    await expect(page.locator('text=User account').first()).toBeVisible();
    console.log('✅ Payment details section visible');
  });

  test('Submit button says "Submit Application"', async ({ page }) => {
    await gotoSignup(page);
    await expect(page.locator('button[type="submit"]')).toContainText(
      'Submit Application'
    );
    console.log('✅ Submit button labelled correctly');
  });

  test('Terms and Privacy Policy links at bottom', async ({ page }) => {
    await gotoSignup(page);
    await screenshot(page, '04_signup_terms');
    await expect(
      page.locator('text=Terms and Conditions').first()
    ).toBeVisible();
    await expect(page.locator('text=Privacy Policy').first()).toBeVisible();
    console.log('✅ Terms + Privacy Policy links visible');
  });

  test('Empty submit shows validation errors', async ({ page }) => {
    await gotoSignup(page);
    await page.locator('button[type="submit"]').click();
    await page.waitForTimeout(800);
    await screenshot(page, '05_signup_validation');
    const errorCount = await page.locator('[class*="text-red"]').count();
    expect(errorCount).toBeGreaterThan(0);
    console.log(`✅ Validation: ${errorCount} error(s) shown`);
  });

  test('Full form fill and submit — no crash', async ({ page }) => {
    await gotoSignup(page);

    await page.locator('input[placeholder="First name"]').fill('Test');
    await page.locator('input[placeholder="Last name"]').fill('Affiliate');
    await page.locator('input[type="email"]').fill(`ta_${Date.now()}@test.com`);

    const comboboxes = page.locator('[role="combobox"]');
    await comboboxes.nth(0).click();
    await page.waitForTimeout(300);
    await page
      .locator('[role="option"]')
      .filter({ hasText: 'Telegram' })
      .click();

    await page
      .locator('input[placeholder="@YourUsername"]')
      .fill(`@TestAff${Date.now()}`);

    await comboboxes.nth(1).click();
    await page.waitForTimeout(300);
    await page
      .locator('[role="option"]')
      .filter({ hasText: /Bangladesh/i })
      .click();

    await page.locator('input[placeholder="01XXXXXXXXX"]').fill('01712345678');

    await comboboxes.nth(2).click();
    await page.waitForTimeout(300);
    await page.locator('[role="option"]').filter({ hasText: /bKash/i }).click();

    await page
      .locator('input[placeholder="Account number / wallet ID"]')
      .fill('01712345678');

    await screenshot(page, '06_signup_filled');
    await page.locator('button[type="submit"]').click();
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '07_signup_submitted');

    await expect(page.locator('body')).not.toContainText('Application error');
    await expect(page.locator('body')).not.toContainText('500');
    const isSuccess = await page
      .locator('text=Application Submitted')
      .isVisible()
      .catch(() => false);
    console.log(
      `  Result: ${isSuccess ? 'SUCCESS ✅' : 'Validation/API error (check screenshot)'}`
    );
    console.log('✅ Full form submit flow completed without crash');
  });
});

test.describe('Turnover — Casino bonus has no distinct match requirement', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsUser(page);
  });

  test('Turnover page loads without errors', async ({ page }) => {
    await page.goto(`${BASE}/menu/turnover`);
    await page
      .waitForLoadState('networkidle', { timeout: 25000 })
      .catch(() => {});
    await screenshot(page, '10_casino_turnover');
    await expect(page.locator('body')).not.toContainText('Application error');
    console.log('✅ Turnover page loads OK');
  });

  test('"Must bet on 0 different live sports matches" never appears', async ({
    page
  }) => {
    await page.goto(`${BASE}/menu/turnover`);
    await page
      .waitForLoadState('networkidle', { timeout: 25000 })
      .catch(() => {});
    await screenshot(page, '11_casino_turnover_check');
    const body = await page.locator('body').textContent();
    expect(body).not.toContain('Must bet on 0 different live sports matches');
    console.log('✅ Casino erroneous "0 different live sports" text not shown');
  });

  test('Turnover page has no "0 / 0" distinct matches row', async ({
    page
  }) => {
    await page.goto(`${BASE}/menu/turnover`);
    await page
      .waitForLoadState('networkidle', { timeout: 25000 })
      .catch(() => {});
    await screenshot(page, '12_casino_turnover_detail');

    const body = (await page.locator('body').textContent()) ?? '';
    if (body.includes('Distinct Live Matches')) {
      // Only acceptable if minDistinctEvents > 0 — i.e. not a casino bonus
      expect(body).not.toContain('0 / 0');
    }
    console.log('✅ Distinct match "0 / 0" row correctly hidden for casino');
  });
});

test.describe('Regression checks', () => {
  test('/apply/affiliate returns 200 and shows Registration', async ({
    page
  }) => {
    const resp = await page.goto(`${BASE}/apply/affiliate`);
    expect(resp?.status()).toBe(200);
    await page.waitForSelector('h1:has-text("Registration")', {
      timeout: 15000
    });
    console.log('✅ /apply/affiliate 200 OK + Registration heading');
  });

  test('/partner/login accessible', async ({ page }) => {
    await page.goto(`${BASE}/partner/login`);
    await page.waitForSelector('input[type="password"]', { timeout: 15000 });
    console.log('✅ /partner/login accessible');
  });
});
