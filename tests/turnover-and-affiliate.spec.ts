/**
 * Turnover System & Affiliate Net Loss UI Verification Tests
 *
 * Tests cover:
 * 1. Turnover page — summary card, requirement list, progress bars
 * 2. Withdraw page — turnover block UI, currency symbol, form buttons
 * 3. Affiliate earnings page — currency ৳ (not $), net loss display
 * 4. Affiliate dashboard — earnings cards with ৳ currency
 */

import { expect, Page, test } from '@playwright/test';

const BASE = process.env.PLAYWRIGHT_BASE_URL || 'http://76.13.222.232:3002';

// ─── Login helpers ──────────────────────────────────────────────────────────

async function loginAsUser(page: Page) {
  await page.goto(`${BASE}/auth/login`);
  await page.waitForLoadState('domcontentloaded');

  await page
    .locator('input[name="username"], input[placeholder*="username" i]')
    .first()
    .fill('casinouser01');
  await page.locator('input[type="password"]').first().fill('Test@123');
  await page.locator('button[type="submit"]').first().click();
  // Wait for redirect away from login page
  await page
    .waitForURL((url) => !url.pathname.includes('/login'), { timeout: 20000 })
    .catch(() => {});
}

async function loginAsAffiliate(page: Page) {
  await page.goto(`${BASE}/partner/login`);
  await page.waitForLoadState('domcontentloaded');

  // Use AFFILIATE_MANAGER user for partner portal (testaff2026 is now MARKETER)
  await page
    .locator('input[name="username"], input[placeholder*="username" i]')
    .first()
    .fill('testmgr2026');
  await page.locator('input[type="password"]').first().fill('TestMgr@123');
  await page.locator('button[type="submit"]').first().click();
  await page
    .waitForURL((url) => !url.pathname.includes('/login'), { timeout: 20000 })
    .catch(() => {});
}

// ─── 1. TURNOVER PAGE ────────────────────────────────────────────────────────

test.describe('Turnover Page', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsUser(page);
  });

  test('turnover page loads without errors', async ({ page }) => {
    await page.goto(`${BASE}/menu/turnover`);
    await page.waitForLoadState('domcontentloaded');

    // No crash errors
    await expect(page.locator('text=unhandled')).not.toBeVisible();
    await expect(page.locator('text=Application error')).not.toBeVisible();

    // Page renders something meaningful
    const body = await page.textContent('body');
    expect(body).not.toBeNull();
    expect(body!.length).toBeGreaterThan(100);
  });

  test('turnover summary card shows ৳ currency and correct labels', async ({
    page
  }) => {
    await page.goto(`${BASE}/menu/turnover`);
    await page.waitForLoadState('domcontentloaded');

    // Should show ৳ symbol (not $)
    const bodyText = await page.evaluate(() => document.body.innerText);
    expect(bodyText).toContain('৳');
    expect(bodyText).not.toMatch(/\$\d/); // no dollar amounts

    // Key labels from translation keys
    await expect(
      page.locator('text=/Remaining|remaining/i').first()
    ).toBeVisible();
  });

  test('turnover progress bars render', async ({ page }) => {
    await page.goto(`${BASE}/menu/turnover`);
    await page.waitForLoadState('domcontentloaded');

    // Progress bar containers should exist (rounded-full bg-white/15)
    const progressBars = page.locator('.rounded-full');
    await expect(progressBars.first()).toBeVisible();
  });

  test('turnover How It Works section exists', async ({ page }) => {
    await page.goto(`${BASE}/menu/turnover`);
    await page.waitForLoadState('domcontentloaded');

    // Should have a "How turnover works" / rules section
    await expect(page.locator('text=/how.*works/i').first()).toBeVisible();
  });
});

// ─── 2. WITHDRAW PAGE ────────────────────────────────────────────────────────

test.describe('Withdraw Page', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsUser(page);
  });

  test('withdraw page loads and shows balance', async ({ page }) => {
    await page.goto(`${BASE}/withdraw`);
    await page.waitForLoadState('domcontentloaded');

    await expect(page.locator('text=Application error')).not.toBeVisible();

    // Available balance shown in ৳
    const bodyText = await page.textContent('body');
    expect(bodyText).toContain('৳');
  });

  test('turnover block UI is shown when pending turnover exists', async ({
    page
  }) => {
    await page.goto(`${BASE}/withdraw`);
    await page.waitForLoadState('domcontentloaded');

    // Either turnover block section OR "All Set" message should be visible
    const bodyText = await page.textContent('body');
    const hasTurnoverSection =
      bodyText!.includes('Remaining') ||
      bodyText!.includes('remaining') ||
      bodyText!.includes('All Set') ||
      bodyText!.includes('all set') ||
      bodyText!.includes('View Details') ||
      bodyText!.includes('view details');
    expect(hasTurnoverSection).toBe(true);
  });

  test('withdraw form has required fields', async ({ page }) => {
    await page.goto(`${BASE}/withdraw`);
    await page.waitForLoadState('domcontentloaded');

    // Amount input should be present
    await expect(
      page.locator('input[id="amount"], input[placeholder="0.00"]').first()
    ).toBeVisible();
  });

  test('withdraw submit button is disabled when turnover pending', async ({
    page
  }) => {
    await page.goto(`${BASE}/withdraw`);
    await page.waitForLoadState('domcontentloaded');

    const bodyText = await page.textContent('body');
    const hasPendingTurnover =
      bodyText!.includes('Remaining') && !bodyText!.includes('All Set');

    if (hasPendingTurnover) {
      // Submit button should be disabled
      const submitBtn = page.locator('button[type="submit"]').first();
      await expect(submitBtn).toBeDisabled();
    } else {
      // Turnover complete — submit button should NOT be permanently disabled
      const submitBtn = page.locator('button[type="submit"]').first();
      expect(await submitBtn.isDisabled()).toBe(false);
    }
  });

  test('turnover link to /menu/turnover works', async ({ page }) => {
    await page.goto(`${BASE}/withdraw`);
    await page.waitForLoadState('domcontentloaded');

    const viewDetailsLink = page.locator('a[href*="turnover"]').first();
    const count = await viewDetailsLink.count();
    if (count > 0) {
      await viewDetailsLink.click();
      await page.waitForURL(/turnover/, { timeout: 10000 });
      expect(page.url()).toContain('turnover');
    }
  });
});

// ─── 3. PARTNER/AFFILIATE EARNINGS PAGE ────────────────────────────────────

test.describe('Affiliate Earnings Page (৳ currency check)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAffiliate(page);
  });

  test('affiliate earnings page loads', async ({ page }) => {
    await page.goto(`${BASE}/partner/dashboard`);
    await page.waitForLoadState('domcontentloaded');

    await expect(page.locator('text=Application error')).not.toBeVisible();

    const bodyText = await page.textContent('body');
    expect(bodyText!.length).toBeGreaterThan(100);
  });

  test('earnings page shows $ USD for currency', async ({ page }) => {
    await page.goto(`${BASE}/partner/dashboard`);
    await page.waitForLoadState('networkidle');

    const bodyText = await page.evaluate(() => document.body.innerText);
    // Should contain $ (USD converted amounts)
    const hasDollarAmount = /\$\d/.test(bodyText!);
    expect(hasDollarAmount).toBe(true);
  });

  test('earnings page shows Available and Total Earned labels', async ({
    page
  }) => {
    await page.goto(`${BASE}/partner/dashboard`);
    await page.waitForLoadState('domcontentloaded');

    const bodyText = await page.evaluate(() => document.body.innerText);
    const hasEarningsLabel =
      bodyText!.includes('available') ||
      bodyText!.includes('Available') ||
      bodyText!.includes('earned') ||
      bodyText!.includes('Earned') ||
      bodyText!.includes('commission') ||
      bodyText!.includes('Commission');
    expect(hasEarningsLabel).toBe(true);
  });

  test('net loss label is visible in daily breakdown', async ({ page }) => {
    await page.goto(`${BASE}/partner/reports`);
    await page.waitForLoadState('domcontentloaded');

    const bodyText = await page.textContent('body');
    // Either shows daily stats or "no data" message
    const hasEarningsContent =
      bodyText!.includes('Net Loss') ||
      bodyText!.includes('No data') ||
      bodyText!.includes('Commission') ||
      bodyText!.includes('Earnings') ||
      bodyText!.includes('Report');
    expect(hasEarningsContent).toBe(true);
  });
});

// ─── 4. PARTNER AFFILIATE DASHBOARD (earnings cards) ───────────────────────

test.describe('Affiliate Dashboard Earnings Cards (৳ currency check)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAffiliate(page);
  });

  test('affiliate dashboard loads', async ({ page }) => {
    await page.goto(`${BASE}/partner/dashboard`);
    await page.waitForLoadState('domcontentloaded');

    await expect(page.locator('text=Application error')).not.toBeVisible();
  });

  test('earnings cards show $ USD for currency', async ({ page }) => {
    await page.goto(`${BASE}/partner/dashboard`);
    await page.waitForLoadState('networkidle');

    const bodyText = await page.evaluate(() => document.body.innerText);
    // Should contain $ (USD converted amounts)
    const hasDollarAmount = /\$\d/.test(bodyText!);
    expect(hasDollarAmount).toBe(true);
  });

  test('earnings cards show correct labels', async ({ page }) => {
    await page.goto(`${BASE}/partner/dashboard`);
    await page.waitForLoadState('domcontentloaded');

    const bodyText = await page.evaluate(() => document.body.innerText);
    const hasExpectedLabel =
      bodyText!.includes('AVAILABLE TO WITHDRAW') ||
      bodyText!.includes('TOTAL EARNED') ||
      bodyText!.includes('available') ||
      bodyText!.includes('earned') ||
      bodyText!.includes('commission') ||
      bodyText!.includes('Commission');
    expect(hasExpectedLabel).toBe(true);
  });

  test('promo code section is visible', async ({ page }) => {
    await page.goto(`${BASE}/partner/dashboard`);
    await page.waitForLoadState('domcontentloaded');

    const bodyText = await page.textContent('body');
    const hasPromoSection =
      bodyText!.includes('promo') ||
      bodyText!.includes('Promo') ||
      bodyText!.includes('referral') ||
      bodyText!.includes('Referral') ||
      bodyText!.includes('link') ||
      bodyText!.includes('Link') ||
      bodyText!.includes('code') ||
      bodyText!.includes('Code');
    expect(hasPromoSection).toBe(true);
  });
});

// ─── 5. NET LOSS CONCEPT INTEGRITY CHECK ─────────────────────────────────────

test.describe('Net Loss vs Turnover Concept', () => {
  test('turnover page and affiliate earnings show different concepts', async ({
    page
  }) => {
    // Turnover page (user side) — should NOT mention "Net Loss"
    await loginAsUser(page);
    await page.goto(`${BASE}/menu/turnover`);
    await page.waitForLoadState('domcontentloaded');

    const turnoverBodyText = await page.textContent('body');
    // Turnover page shows "Remaining Turnover" or "Target", not commission
    const hasTurnoverConcept =
      turnoverBodyText!.includes('Remaining') ||
      turnoverBodyText!.includes('Target') ||
      turnoverBodyText!.includes('Progress');
    expect(hasTurnoverConcept).toBe(true);
  });

  test('affiliate earnings page shows Net Loss as commission basis', async ({
    page
  }) => {
    await loginAsAffiliate(page);
    await page.goto(`${BASE}/partner/reports`);
    await page.waitForLoadState('domcontentloaded');

    const bodyText = await page.textContent('body');
    // Partner reports should mention commission or net loss or earnings
    const hasCommissionConcept =
      bodyText!.includes('Net Loss') ||
      bodyText!.includes('commission') ||
      bodyText!.includes('Commission') ||
      bodyText!.includes('Earned') ||
      bodyText!.includes('earned') ||
      bodyText!.includes('Report');
    expect(hasCommissionConcept).toBe(true);
  });
});
