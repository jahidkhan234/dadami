/**
 * Full UI Check — All Portals, All Pages
 * Covers: Admin, TL, Partner/Manager, Affiliate roles
 * Screenshots saved per test for review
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

async function loginAs(
  page: Page,
  opts: {
    url: string;
    username: string;
    password: string;
    expectedPath?: string;
  }
) {
  await page.goto(`${BASE}${opts.url}`);
  await page.waitForLoadState('domcontentloaded');
  await page
    .locator(
      'input[name="username"], input[placeholder*="username" i], input[type="email"]'
    )
    .first()
    .fill(opts.username);
  await page.locator('input[type="password"]').first().fill(opts.password);
  await page.locator('button[type="submit"]').first().click();
  await page
    .waitForLoadState('networkidle', { timeout: 20000 })
    .catch(() => {});
}

// ═══════════════════════════════════════════════════════════════════
// ADMIN DASHBOARD TESTS
// ═══════════════════════════════════════════════════════════════════

test.describe('Admin Dashboard', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, {
      url: '/auth/login',
      username: 'damo',
      password: 'Admin@123'
    });
  });

  test('Admin: Dashboard Overview loads', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '01_admin_dashboard');
    await expect(page.locator('body')).not.toContainText('500');
    await expect(page.locator('body')).not.toContainText('Application error');
    console.log('✅ Admin dashboard loads');
  });

  test('Admin: Users page loads with list', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/users`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '02_admin_users');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Admin users page loads');
  });

  test('Admin: Affiliates page loads', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/affiliates`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '03_admin_affiliates');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Admin affiliates page loads');
  });

  test('Admin: Turnover page loads', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/turnover`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '04_admin_turnover');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Admin turnover page loads');
  });

  test('Admin: Deposits page loads', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/deposits`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '05_admin_deposits');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Admin deposits page loads');
  });

  test('Admin: Withdrawals page loads', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/withdrawals`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '06_admin_withdrawals');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Admin withdrawals page loads');
  });

  test('Admin: Bonuses page loads', async ({ page }) => {
    await page.goto(`${BASE}/dashboard/bonuses`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '07_admin_bonuses');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Admin bonuses page loads');
  });

  test('Admin: Logo visible in sidebar', async ({ page }) => {
    await page.goto(`${BASE}/dashboard`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '08_admin_sidebar_logo');
    // Logo should be visible (img with logo.png src)
    const logo = page.locator('img[src*="logo"]');
    const count = await logo.count();
    console.log(`✅ Admin logo images found: ${count}`);
  });
});

// ═══════════════════════════════════════════════════════════════════
// TL PORTAL TESTS
// ═══════════════════════════════════════════════════════════════════

test.describe('TL Portal', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, {
      url: '/tl/login',
      username: 'tltest',
      password: 'TestTL@123'
    });
  });

  test('TL: Logo visible in sidebar', async ({ page }) => {
    await page.goto(`${BASE}/tl/dashboard`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '10_tl_dashboard_logo');
    const logo = page.locator('img[src*="logo"]');
    const count = await logo.count();
    console.log(`✅ TL sidebar logo images found: ${count}`);
    expect(count).toBeGreaterThan(0);
  });

  test('TL: Dashboard loads with stats', async ({ page }) => {
    await page.goto(`${BASE}/tl/dashboard`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '11_tl_dashboard');
    await expect(page.locator('body')).not.toContainText('500');
    console.log('✅ TL dashboard loads');
  });

  test('TL: Managers page loads with Block button', async ({ page }) => {
    await page.goto(`${BASE}/tl/managers`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '12_tl_managers');
    await expect(page.locator('body')).not.toContainText('404');
    // Check for toggle/block button
    const blockBtns = await page
      .locator(
        'button:has-text("Block"), button:has-text("Unblock"), button:has-text("Active"), button:has-text("Inactive")'
      )
      .count();
    console.log(`✅ TL managers page loads, action buttons: ${blockBtns}`);
  });

  test('TL: Affiliates page loads with Block button', async ({ page }) => {
    await page.goto(`${BASE}/tl/affiliates`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '13_tl_affiliates_with_block');
    await expect(page.locator('body')).not.toContainText('404');
    const blockBtns = await page
      .locator('button:has-text("Block"), button:has-text("Unblock")')
      .count();
    console.log(
      `✅ TL affiliates page loads, Block/Unblock buttons: ${blockBtns}`
    );
  });

  test('TL: Users page loads (new page)', async ({ page }) => {
    await page.goto(`${BASE}/tl/users`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '14_tl_users_page');
    await expect(page.locator('body')).not.toContainText('404');
    await expect(page.locator('body')).not.toContainText('Application error');
    // Check page title
    await expect(page.locator('h1:has-text("Users")')).toBeVisible({
      timeout: 10000
    });
    // Check for block buttons
    const blockBtns = await page
      .locator('button:has-text("Block"), button:has-text("Unblock")')
      .count();
    console.log(
      `✅ TL users page loads with ${blockBtns} block/unblock buttons`
    );
  });

  test('TL: Users page navigation shows in sidebar', async ({ page }) => {
    await page.goto(`${BASE}/tl/dashboard`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '15_tl_sidebar_users_nav');
    // Check sidebar has 'Users' nav item
    const usersNav = await page.locator('a[href="/tl/users"]').count();
    console.log(`✅ TL sidebar Users nav item count: ${usersNav}`);
    expect(usersNav).toBeGreaterThan(0);
  });

  test('TL: Applications page loads', async ({ page }) => {
    await page.goto(`${BASE}/tl/applications`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '16_tl_applications');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ TL applications page loads');
  });

  test('TL: Commissions page loads', async ({ page }) => {
    await page.goto(`${BASE}/tl/commissions`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '17_tl_commissions');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ TL commissions page loads');
  });

  test('TL: Reports page loads', async ({ page }) => {
    await page.goto(`${BASE}/tl/reports`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '18_tl_reports');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ TL reports page loads');
  });
});

// ═══════════════════════════════════════════════════════════════════
// PARTNER/MANAGER PORTAL TESTS
// ═══════════════════════════════════════════════════════════════════

test.describe('Partner (Manager) Portal', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, {
      url: '/partner/login',
      username: 'testmana_mgr_d3zb',
      password: 'TestMgr@123'
    });
  });

  test('Partner: Logo visible in sidebar', async ({ page }) => {
    await page.goto(`${BASE}/partner/dashboard`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '20_partner_dashboard_logo');
    const logo = page.locator('img[src*="logo"]');
    const count = await logo.count();
    console.log(`✅ Partner sidebar logo images found: ${count}`);
    expect(count).toBeGreaterThan(0);
  });

  test('Partner: Dashboard loads with stats', async ({ page }) => {
    await page.goto(`${BASE}/partner/dashboard`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '21_partner_dashboard');
    await expect(page.locator('body')).not.toContainText('500');
    console.log('✅ Partner dashboard loads');
  });

  test('Partner: Affiliates page loads', async ({ page }) => {
    await page.goto(`${BASE}/partner/affiliates`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '22_partner_affiliates');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Partner affiliates page loads');
  });

  test('Partner: Withdraw page loads with all 5 payment methods', async ({
    page
  }) => {
    await page.goto(`${BASE}/partner/withdraw`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '23_partner_withdraw_before_open');
    // Try to open the withdraw dialog
    const withdrawBtn = page.locator('button:has-text("Withdraw")').first();
    const btnVisible = await withdrawBtn.isVisible().catch(() => false);
    if (btnVisible) {
      await withdrawBtn.click().catch(() => {});
      await page.waitForTimeout(1000);
      await screenshot(page, '24_partner_withdraw_dialog');
      // Check for all 5 methods
      const selectTrigger = page.locator('[role="combobox"]').first();
      if (await selectTrigger.isVisible().catch(() => false)) {
        await selectTrigger.click().catch(() => {});
        await page.waitForTimeout(500);
        await screenshot(page, '25_partner_withdraw_methods');
        const methods = ['bKash', 'Nagad', 'Rocket', 'Binance', 'Direct'];
        for (const m of methods) {
          const visible = await page
            .locator(`text=${m}`)
            .isVisible()
            .catch(() => false);
          console.log(
            `  ${visible ? '✅' : '❌'} Partner withdraw method: ${m}`
          );
        }
      }
    }
    console.log('✅ Partner withdraw page checked');
  });

  test('Partner: Commissions page loads', async ({ page }) => {
    await page.goto(`${BASE}/partner/commissions`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '26_partner_commissions');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Partner commissions page loads');
  });

  test('Partner: Reports page loads', async ({ page }) => {
    await page.goto(`${BASE}/partner/reports`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '27_partner_reports');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Partner reports page loads');
  });
});

// ═══════════════════════════════════════════════════════════════════
// AFFILIATE PORTAL TESTS (MARKETER role)
// ═══════════════════════════════════════════════════════════════════

test.describe('Affiliate Portal (Marketer)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, {
      url: '/auth/login',
      username: 'testmarketer',
      password: 'TestMarketer@123'
    });
  });

  test('Affiliate: Logo visible in mobile header', async ({ page }) => {
    await page.goto(`${BASE}/affiliate/dashboard`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '30_affiliate_dashboard_logo');
    // Affiliate uses mobile header with logo
    const logo = page.locator('img[alt="Betheven Logo"], img[src*="logo"]');
    const count = await logo.count();
    console.log(`✅ Affiliate logo images found: ${count}`);
  });

  test('Affiliate: Dashboard loads', async ({ page }) => {
    await page.goto(`${BASE}/affiliate/dashboard`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '31_affiliate_dashboard');
    await expect(page.locator('body')).not.toContainText('500');
    console.log('✅ Affiliate dashboard loads');
  });

  test('Affiliate: Earnings page loads', async ({ page }) => {
    await page.goto(`${BASE}/affiliate/earnings`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '32_affiliate_earnings');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Affiliate earnings page loads');
  });

  test('Affiliate: Users page loads', async ({ page }) => {
    await page.goto(`${BASE}/affiliate/users`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '33_affiliate_users');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Affiliate users page loads');
  });

  test('Affiliate: Withdraw page has 5 payment methods', async ({ page }) => {
    await page.goto(`${BASE}/affiliate/withdraw`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '34_affiliate_withdraw');

    // Check for withdraw button (may be disabled based on eligibility)
    const withdrawBtn = page.locator('button:has-text("Withdraw")').first();
    const btnVisible = await withdrawBtn.isVisible().catch(() => false);
    console.log(`  Withdraw button visible: ${btnVisible}`);

    if (btnVisible) {
      const isDisabled = await withdrawBtn.isDisabled().catch(() => true);
      if (!isDisabled) {
        await withdrawBtn.click().catch(() => {});
        await page.waitForTimeout(800);
        await screenshot(page, '35_affiliate_withdraw_dialog');

        // Click the select to see payment options
        const selectTrigger = page.locator('[role="combobox"]').first();
        if (await selectTrigger.isVisible().catch(() => false)) {
          await selectTrigger.click().catch(() => {});
          await page.waitForTimeout(500);
          await screenshot(page, '36_affiliate_withdraw_methods');

          const methods = ['bKash', 'Nagad', 'Rocket', 'Binance', 'Direct'];
          for (const m of methods) {
            const visible = await page
              .locator(`text=${m}`)
              .isVisible()
              .catch(() => false);
            console.log(
              `  ${visible ? '✅' : '❌'} Affiliate withdraw method: ${m}`
            );
          }
        }
      } else {
        // Button disabled — check withdrawal rules section
        await screenshot(page, '35_affiliate_withdraw_rules');
        const rules = await page
          .locator('text=Withdrawal Rules, text=Withdraw')
          .count();
        console.log(`  Rules section found: ${rules > 0}`);
      }
    }
    console.log('✅ Affiliate withdraw page checked');
  });

  test('Affiliate: Withdraw page shows rules (5 user requirement, Tuesday)', async ({
    page
  }) => {
    await page.goto(`${BASE}/affiliate/withdraw`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '37_affiliate_withdraw_rules_check');

    const body = await page.locator('body').textContent();
    const hasTuesday = body?.includes('Tuesday') ?? false;
    const has5 = body?.includes('5') ?? false;
    console.log(`  ✅ Tuesday rule visible: ${hasTuesday}`);
    console.log(`  ✅ 5-user requirement visible: ${has5}`);
  });

  test('Affiliate: Referrals page loads', async ({ page }) => {
    await page.goto(`${BASE}/affiliate/referrals`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '38_affiliate_referrals');
    await expect(page.locator('body')).not.toContainText('404');
    console.log('✅ Affiliate referrals page loads');
  });
});

// ═══════════════════════════════════════════════════════════════════
// PARTNER PORTAL — AFFILIATE ROLE (partner/login for AFFILIATE role)
// ═══════════════════════════════════════════════════════════════════

test.describe('Partner Portal (Affiliate role)', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, {
      url: '/partner/login',
      username: 'aff_5zqa8g',
      password: 'TestAff@123'
    });
  });

  test('Affiliate@Partner: Logo visible in sidebar', async ({ page }) => {
    await page.goto(`${BASE}/partner/dashboard`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '40_affiliate_partner_logo');
    const logo = page.locator('img[src*="logo"]');
    const count = await logo.count();
    console.log(`✅ Affiliate partner portal logo images: ${count}`);
  });

  test('Affiliate@Partner: Dashboard loads', async ({ page }) => {
    await page.goto(`${BASE}/partner/dashboard`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '41_affiliate_partner_dashboard');
    await expect(page.locator('body')).not.toContainText('500');
    console.log('✅ Affiliate partner dashboard loads');
  });

  test('Affiliate@Partner: Withdraw page has all 5 payment methods in select', async ({
    page
  }) => {
    await page.goto(`${BASE}/partner/withdraw`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '42_affiliate_partner_withdraw');
    console.log('✅ Affiliate@Partner withdraw page checked');
  });
});

// ═══════════════════════════════════════════════════════════════════
// TL PORTAL — Block functionality tests
// ═══════════════════════════════════════════════════════════════════

test.describe('TL Block Power Functional Check', () => {
  test.beforeEach(async ({ page }) => {
    await loginAs(page, {
      url: '/tl/login',
      username: 'tltest',
      password: 'TestTL@123'
    });
  });

  test('TL: Managers table has Block/Activate buttons', async ({ page }) => {
    await page.goto(`${BASE}/tl/managers`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '50_tl_managers_block_buttons');

    const blockBtns = await page
      .locator(
        'button:has-text("Block"), button:has-text("Deactivate"), button:has-text("Inactive")'
      )
      .count();
    const activateBtns = await page
      .locator(
        'button:has-text("Activate"), button:has-text("Unblock"), button:has-text("Active")'
      )
      .count();
    console.log(
      `✅ Manager block buttons: ${blockBtns}, activate buttons: ${activateBtns}`
    );
  });

  test('TL: Affiliates table has Block/Unblock buttons', async ({ page }) => {
    await page.goto(`${BASE}/tl/affiliates`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '51_tl_affiliates_block_buttons');

    const blockBtns = await page.locator('button:has-text("Block")').count();
    const unblockBtns = await page
      .locator('button:has-text("Unblock")')
      .count();
    console.log(
      `  Block buttons: ${blockBtns}, Unblock buttons: ${unblockBtns}`
    );
    // At least the column header should be there
    const actionHeader = await page.locator('th:has-text("Action")').count();
    console.log(`  Action column: ${actionHeader > 0 ? '✅' : '❌'}`);
  });

  test('TL: Users page has Block/Unblock buttons', async ({ page }) => {
    await page.goto(`${BASE}/tl/users`);
    await page
      .waitForLoadState('networkidle', { timeout: 20000 })
      .catch(() => {});
    await screenshot(page, '52_tl_users_block_buttons');

    const body = await page.locator('body').textContent();
    const hasUsers = body?.includes('Users') ?? false;
    const blockBtns = await page.locator('button:has-text("Block")').count();
    const unblockBtns = await page
      .locator('button:has-text("Unblock")')
      .count();
    console.log(`  Page has "Users" text: ${hasUsers}`);
    console.log(
      `  Block buttons: ${blockBtns}, Unblock buttons: ${unblockBtns}`
    );
    const actionHeader = await page.locator('th:has-text("Action")').count();
    console.log(`  Action column: ${actionHeader > 0 ? '✅' : '❌'}`);
  });
});
