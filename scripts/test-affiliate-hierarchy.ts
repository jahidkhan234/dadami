/**
 * Affiliate Hierarchy Test Script
 *
 * Creates: TL → Manager → Affiliate → 3 Users (with different bonuses)
 * Simulates bet losses (~1000 each)
 * Runs daily settlement for commission calculation
 *
 * Run: npx tsx scripts/test-affiliate-hierarchy.ts
 */

import {
  AffiliateStatus,
  AffiliateType,
  Currency,
  SignupBonusType,
  TransactionStatus,
  TransactionType,
  UserRole
} from '@prisma/client';
import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/db';

// Generate unique promo code
function generatePromoCode(prefix: string = 'BH'): string {
  return `${prefix}${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).substring(2, 5).toUpperCase()}`;
}

// Generate referral code
function generateReferralCode(): string {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}

const BASE_URL = process.env.NEXTAUTH_URL || 'http://76.13.222.232:3002';

interface CreatedIds {
  tlUserId: string;
  tlMarketerId: string;
  tlCode: string;
  tlPromoCode: string;

  managerUserId: string;
  managerMarketerId: string;
  managerPromoCode: string;

  affiliateUserId: string;
  affiliateMarketerId: string;
  affiliatePromoCode: string;

  testUsers: Array<{
    userId: string;
    username: string;
    bonusType: SignupBonusType;
    netLoss: number;
  }>;
}

async function cleanupExisting() {
  console.log('\n🧹 Cleaning up existing test data...');

  // Delete in correct order due to foreign keys
  const testUsernames = [
    'testtl2026',
    'testmgr2026',
    'testaff2026',
    'casinouser01',
    'sportsuser01',
    'nobonususer01'
  ];

  for (const username of testUsernames) {
    const user = await prisma.user.findFirst({ where: { username } });
    if (user) {
      // Delete affiliate referral first
      await prisma.affiliateReferral.deleteMany({
        where: { referredUserId: user.id }
      });

      // Delete affiliate marketer data
      const marketer = await prisma.affiliateMarketer.findFirst({
        where: { userId: user.id }
      });
      if (marketer) {
        await prisma.affiliateClick.deleteMany({
          where: { marketerId: marketer.id }
        });
        await prisma.affiliateCommission.deleteMany({
          where: { marketerId: marketer.id }
        });
        await prisma.affiliateDailyStat.deleteMany({
          where: { marketerId: marketer.id }
        });
        await prisma.affiliateWithdrawalRequest.deleteMany({
          where: { marketerId: marketer.id }
        });
        await prisma.affiliateWallet.deleteMany({
          where: { marketerId: marketer.id }
        });
        await prisma.affiliateReferral.deleteMany({
          where: { marketerId: marketer.id }
        });
        await prisma.affiliateMarketer.delete({ where: { id: marketer.id } });
      }

      // Delete transactions and wallet
      await prisma.transaction.deleteMany({ where: { userId: user.id } });
      await prisma.wallet.deleteMany({ where: { userId: user.id } });

      // Delete user
      await prisma.user.delete({ where: { id: user.id } });
      console.log(`  Deleted: ${username}`);
    }
  }

  console.log('✅ Cleanup complete');
}

async function createTL(): Promise<{
  userId: string;
  marketerId: string;
  tlCode: string;
  promoCode: string;
}> {
  console.log('\n👑 Creating Team Leader (TL)...');

  const hashedPassword = await bcrypt.hash('TestTL@123', 12);
  const promoCode = generatePromoCode('TL');
  const tlCode = `TL${Date.now().toString(36).toUpperCase()}`;
  const referralLink = `${BASE_URL}/auth/register?promo=${promoCode}`;

  const user = await prisma.user.create({
    data: {
      name: 'Test TL',
      username: 'testtl2026',
      email: 'testtl@bethaven.test',
      phone: '01711000001',
      password: hashedPassword,
      currency: Currency.BDT,
      role: UserRole.AFFILIATE_TL,
      myReferralCode: generateReferralCode(),
      isActive: true
    }
  });

  await prisma.wallet.create({
    data: { userId: user.id, balance: 0, currency: Currency.BDT }
  });

  const marketer = await prisma.affiliateMarketer.create({
    data: {
      userId: user.id,
      commissionPercentage: 40,
      promoCode,
      referralLink,
      affiliateType: AffiliateType.TL,
      tlCode,
      teamCommissionPct: 5,
      status: AffiliateStatus.ACTIVE,
      metadata: { createdByScript: true }
    }
  });

  await prisma.affiliateWallet.create({
    data: {
      marketerId: marketer.id,
      balance: 0,
      totalEarned: 0,
      totalWithdrawn: 0
    }
  });

  console.log(`  ✅ TL Created`);
  console.log(`     Username: testtl2026`);
  console.log(`     Password: TestTL@123`);
  console.log(`     TL Code: ${tlCode}`);
  console.log(`     Promo Code: ${promoCode}`);
  console.log(`     Commission: 40%`);
  console.log(`     Team Override: 5%`);

  return { userId: user.id, marketerId: marketer.id, tlCode, promoCode };
}

async function createManager(
  tlMarketerId: string
): Promise<{ userId: string; marketerId: string; promoCode: string }> {
  console.log('\n📊 Creating Affiliate Manager...');

  const hashedPassword = await bcrypt.hash('TestMgr@123', 12);
  const promoCode = generatePromoCode('MGR');
  const referralLink = `${BASE_URL}/auth/register?promo=${promoCode}`;

  const user = await prisma.user.create({
    data: {
      name: 'Test Manager',
      username: 'testmgr2026',
      email: 'testmgr@bethaven.test',
      phone: '01711000002',
      password: hashedPassword,
      currency: Currency.BDT,
      role: UserRole.AFFILIATE_MANAGER,
      myReferralCode: generateReferralCode(),
      isActive: true
    }
  });

  await prisma.wallet.create({
    data: { userId: user.id, balance: 0, currency: Currency.BDT }
  });

  const marketer = await prisma.affiliateMarketer.create({
    data: {
      userId: user.id,
      commissionPercentage: 35,
      promoCode,
      referralLink,
      affiliateType: AffiliateType.MANAGER,
      parentId: tlMarketerId,
      tlId: tlMarketerId,
      teamCommissionPct: 3,
      status: AffiliateStatus.ACTIVE,
      metadata: { createdByScript: true }
    }
  });

  await prisma.affiliateWallet.create({
    data: {
      marketerId: marketer.id,
      balance: 0,
      totalEarned: 0,
      totalWithdrawn: 0
    }
  });

  console.log(`  ✅ Manager Created`);
  console.log(`     Username: testmgr2026`);
  console.log(`     Password: TestMgr@123`);
  console.log(`     Promo Code: ${promoCode}`);
  console.log(`     Commission: 35%`);
  console.log(`     Team Override: 3%`);
  console.log(`     Parent TL: ${tlMarketerId}`);

  return { userId: user.id, marketerId: marketer.id, promoCode };
}

async function createAffiliate(
  managerMarketerId: string,
  tlMarketerId: string
): Promise<{ userId: string; marketerId: string; promoCode: string }> {
  console.log('\n🤝 Creating Affiliate...');

  const hashedPassword = await bcrypt.hash('TestAff@123', 12);
  const promoCode = generatePromoCode('AFF');
  const referralLink = `${BASE_URL}/auth/register?promo=${promoCode}`;

  const user = await prisma.user.create({
    data: {
      name: 'Test Affiliate',
      username: 'testaff2026',
      email: 'testaff@bethaven.test',
      phone: '01711000003',
      password: hashedPassword,
      currency: Currency.BDT,
      role: UserRole.AFFILIATE,
      myReferralCode: generateReferralCode(),
      isActive: true
    }
  });

  await prisma.wallet.create({
    data: { userId: user.id, balance: 0, currency: Currency.BDT }
  });

  const marketer = await prisma.affiliateMarketer.create({
    data: {
      userId: user.id,
      commissionPercentage: 25,
      promoCode,
      referralLink,
      affiliateType: AffiliateType.AFFILIATE,
      parentId: managerMarketerId,
      tlId: tlMarketerId,
      status: AffiliateStatus.ACTIVE,
      metadata: { createdByScript: true }
    }
  });

  await prisma.affiliateWallet.create({
    data: {
      marketerId: marketer.id,
      balance: 0,
      totalEarned: 0,
      totalWithdrawn: 0
    }
  });

  console.log(`  ✅ Affiliate Created`);
  console.log(`     Username: testaff2026`);
  console.log(`     Password: TestAff@123`);
  console.log(`     Promo Code: ${promoCode}`);
  console.log(`     Commission: 25%`);
  console.log(`     Parent Manager: ${managerMarketerId}`);

  return { userId: user.id, marketerId: marketer.id, promoCode };
}

async function createTestUser(
  affiliateMarketerId: string,
  affiliatePromoCode: string,
  userData: {
    name: string;
    username: string;
    email: string;
    phone: string;
    signupBonus: SignupBonusType;
  }
): Promise<{ userId: string; username: string }> {
  console.log(`\n👤 Creating user: ${userData.username}...`);

  const hashedPassword = await bcrypt.hash('Test@123', 12);

  const user = await prisma.user.create({
    data: {
      name: userData.name,
      username: userData.username,
      email: userData.email,
      phone: userData.phone,
      password: hashedPassword,
      currency: Currency.BDT,
      role: UserRole.USER,
      myReferralCode: generateReferralCode(),
      usedReferralCode: affiliatePromoCode,
      selectedSignupBonus: userData.signupBonus,
      isActive: true
    }
  });

  // Create wallet with initial deposit
  await prisma.wallet.create({
    data: { userId: user.id, balance: 2000, currency: Currency.BDT }
  });

  // Create affiliate referral
  await prisma.affiliateReferral.create({
    data: {
      marketerId: affiliateMarketerId,
      referredUserId: user.id,
      promoCode: affiliatePromoCode
    }
  });

  // Create deposit transaction
  await prisma.transaction.create({
    data: {
      userId: user.id,
      type: TransactionType.DEPOSIT,
      amount: 2000,
      status: TransactionStatus.SUCCESS,
      description: 'Initial deposit for testing'
    }
  });

  console.log(`  ✅ User created: ${userData.username}`);
  console.log(`     Bonus Type: ${userData.signupBonus}`);
  console.log(`     Initial Balance: ৳2000`);

  return { userId: user.id, username: userData.username };
}

async function simulateBetLoss(
  userId: string,
  username: string,
  targetNetLoss: number,
  betType: 'CASINO' | 'SPORTS' | 'MIXED'
): Promise<number> {
  console.log(
    `\n🎲 Simulating bets for ${username} (Target loss: ৳${targetNetLoss})...`
  );

  // Calculate bet/win amounts to achieve target net loss
  // Net Loss = Total Bets - Total Wins
  // We'll create multiple bet/win pairs

  const bets: Array<{ betAmount: number; winAmount: number }> = [];
  let remainingLoss = targetNetLoss;

  // Create varied bet patterns
  while (remainingLoss > 50) {
    const betAmount = Math.min(
      remainingLoss + 200,
      300 + Math.floor(Math.random() * 200)
    );
    const winAmount = Math.max(
      0,
      betAmount -
        (remainingLoss > 200
          ? 150 + Math.floor(Math.random() * 100)
          : remainingLoss)
    );

    bets.push({ betAmount, winAmount });
    remainingLoss -= betAmount - winAmount;

    if (bets.length > 15) break; // Safety limit
  }

  // Add final adjustment bet if needed
  if (remainingLoss > 0) {
    bets.push({ betAmount: remainingLoss + 50, winAmount: 50 });
  }

  let totalBet = 0;
  let totalWin = 0;

  // Get wallet
  const wallet = await prisma.wallet.findUnique({ where: { userId } });
  if (!wallet) throw new Error(`Wallet not found for user ${userId}`);

  // Create transactions
  for (let i = 0; i < bets.length; i++) {
    const { betAmount, winAmount } = bets[i];
    const roundType =
      betType === 'MIXED' ? (i % 2 === 0 ? 'CASINO' : 'SPORTS') : betType;

    // BET transaction
    await prisma.transaction.create({
      data: {
        userId,
        type: TransactionType.BET,
        amount: betAmount,
        status: TransactionStatus.SUCCESS,
        description: `${roundType} bet #${i + 1}`,
        metadata: { gameType: roundType, round: i + 1 }
      }
    });
    totalBet += betAmount;

    // WIN transaction (if any)
    if (winAmount > 0) {
      await prisma.transaction.create({
        data: {
          userId,
          type: TransactionType.WIN,
          amount: winAmount,
          status: TransactionStatus.SUCCESS,
          description: `${roundType} win #${i + 1}`,
          metadata: { gameType: roundType, round: i + 1 }
        }
      });
      totalWin += winAmount;
    }
  }

  const actualNetLoss = totalBet - totalWin;

  // Update wallet balance
  await prisma.wallet.update({
    where: { userId },
    data: { balance: { decrement: actualNetLoss } }
  });

  console.log(`  Total Bets: ৳${totalBet}`);
  console.log(`  Total Wins: ৳${totalWin}`);
  console.log(`  Net Loss: ৳${actualNetLoss}`);
  console.log(`  New Balance: ৳${2000 - actualNetLoss}`);

  return actualNetLoss;
}

async function runDailySettlement() {
  console.log('\n💰 Running Daily Settlement...');

  const today = new Date();
  const startOfDay = new Date(today);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(today);
  endOfDay.setHours(23, 59, 59, 999);

  // Get week boundaries
  const weekStart = new Date(startOfDay);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  // Get all active marketers
  const marketers = await prisma.affiliateMarketer.findMany({
    where: { status: AffiliateStatus.ACTIVE },
    select: {
      id: true,
      userId: true,
      commissionPercentage: true,
      affiliateType: true,
      parentId: true,
      tlId: true,
      teamCommissionPct: true,
      user: { select: { name: true } }
    }
  });

  console.log(`  Found ${marketers.length} active marketers`);

  for (const marketer of marketers) {
    // Get referrals for this marketer
    const referrals = await prisma.affiliateReferral.findMany({
      where: { marketerId: marketer.id },
      select: { referredUserId: true }
    });

    if (referrals.length === 0) continue;

    const referredUserIds = referrals.map((r) => r.referredUserId);

    // Get bet/win transactions for today
    const transactions = await prisma.transaction.findMany({
      where: {
        userId: { in: referredUserIds },
        createdAt: { gte: startOfDay, lte: endOfDay },
        status: TransactionStatus.SUCCESS,
        type: {
          in: [
            TransactionType.BET,
            TransactionType.WIN,
            TransactionType.REFUND,
            TransactionType.ROLLBACK
          ]
        }
      },
      select: { userId: true, type: true, amount: true }
    });

    if (transactions.length === 0) continue;

    // Calculate net loss per user
    const userLoss = new Map<string, number>();
    for (const tx of transactions) {
      const curr = userLoss.get(tx.userId!) || 0;
      if (tx.type === TransactionType.BET) {
        userLoss.set(tx.userId!, curr + Number(tx.amount));
      } else {
        userLoss.set(tx.userId!, curr - Number(tx.amount));
      }
    }

    let totalNetLoss = 0;
    for (const loss of userLoss.values()) {
      totalNetLoss += Math.max(0, loss); // Only positive losses
    }

    if (totalNetLoss <= 0) continue;

    const commissionAmount =
      (totalNetLoss * marketer.commissionPercentage) / 100;

    console.log(`\n  ${marketer.user.name} (${marketer.affiliateType})`);
    console.log(`    Referrals: ${referrals.length}`);
    console.log(`    Total Net Loss: ৳${totalNetLoss.toFixed(2)}`);
    console.log(
      `    Commission (${marketer.commissionPercentage}%): ৳${commissionAmount.toFixed(2)}`
    );

    // Update or create weekly commission
    await prisma.affiliateCommission.upsert({
      where: {
        marketerId_weekStartDate_weekEndDate: {
          marketerId: marketer.id,
          weekStartDate: weekStart,
          weekEndDate: weekEnd
        }
      },
      update: {
        totalNetLoss: { increment: totalNetLoss },
        commissionAmount: { increment: commissionAmount },
        commissionPercentage: marketer.commissionPercentage
      },
      create: {
        marketerId: marketer.id,
        weekStartDate: weekStart,
        weekEndDate: weekEnd,
        totalNetLoss,
        commissionPercentage: marketer.commissionPercentage,
        commissionAmount
      }
    });

    // Update affiliate wallet
    await prisma.affiliateWallet.update({
      where: { marketerId: marketer.id },
      data: {
        balance: { increment: commissionAmount },
        totalEarned: { increment: commissionAmount }
      }
    });

    // Update referral stats
    for (const [userId, loss] of userLoss.entries()) {
      if (loss > 0) {
        const userCommission = (loss * marketer.commissionPercentage) / 100;
        await prisma.affiliateReferral.updateMany({
          where: { marketerId: marketer.id, referredUserId: userId },
          data: {
            totalBetLoss: { increment: loss },
            totalCommissionEarned: { increment: userCommission }
          }
        });
      }
    }
  }

  console.log('\n✅ Daily settlement complete');
}

async function printSummary(ids: CreatedIds) {
  console.log('\n' + '='.repeat(60));
  console.log('📋 TEST HIERARCHY SUMMARY');
  console.log('='.repeat(60));

  console.log('\n🏢 HIERARCHY:');
  console.log('  TL (testtl2026)');
  console.log('    └── Manager (testmgr2026)');
  console.log('        └── Affiliate (testaff2026)');
  console.log('            ├── casinouser01 (Casino Bonus)');
  console.log('            ├── sportsuser01 (Sports Bonus)');
  console.log('            └── nobonususer01 (No Bonus)');

  console.log('\n📊 LOGIN CREDENTIALS:');
  console.log('\n  TL Portal (/tl/login):');
  console.log('    Username: testtl2026');
  console.log('    Password: TestTL@123');
  console.log(`    TL Code: ${ids.tlCode}`);

  console.log('\n  Manager Portal (/partner/login):');
  console.log('    Username: testmgr2026');
  console.log('    Password: TestMgr@123');

  console.log('\n  Affiliate Portal (/affiliate):');
  console.log('    Username: testaff2026');
  console.log('    Password: TestAff@123');
  console.log(`    Promo Code: ${ids.affiliatePromoCode}`);

  console.log('\n  Test Users (Regular Login):');
  for (const user of ids.testUsers) {
    console.log(
      `    ${user.username} - Password: Test@123 - Bonus: ${user.bonusType} - Loss: ৳${user.netLoss}`
    );
  }

  // Get final stats
  const totalLoss = ids.testUsers.reduce((sum, u) => sum + u.netLoss, 0);
  console.log(`\n💸 TOTAL USER LOSSES: ৳${totalLoss}`);

  // Get wallet balances
  const affiliateWallet = await prisma.affiliateWallet.findFirst({
    where: { marketer: { userId: ids.affiliateUserId } }
  });
  const managerWallet = await prisma.affiliateWallet.findFirst({
    where: { marketer: { userId: ids.managerUserId } }
  });
  const tlWallet = await prisma.affiliateWallet.findFirst({
    where: { marketer: { userId: ids.tlUserId } }
  });

  console.log('\n💰 COMMISSION EARNED:');
  console.log(`  Affiliate (25%): ৳${affiliateWallet?.balance || 0}`);
  console.log(`  Manager: ৳${managerWallet?.balance || 0}`);
  console.log(`  TL: ৳${tlWallet?.balance || 0}`);

  console.log('\n' + '='.repeat(60));
  console.log('✅ Setup complete! Ready for UI testing.');
  console.log('='.repeat(60));
}

async function main() {
  console.log('🚀 Starting Affiliate Hierarchy Test Setup...');
  console.log(`   Base URL: ${BASE_URL}`);
  console.log(`   Time: ${new Date().toISOString()}`);

  try {
    // Step 1: Cleanup existing data
    await cleanupExisting();

    // Step 2: Create TL
    const tl = await createTL();

    // Step 3: Create Manager under TL
    const manager = await createManager(tl.marketerId);

    // Step 4: Create Affiliate under Manager
    const affiliate = await createAffiliate(manager.marketerId, tl.marketerId);

    // Step 5: Create test users
    const testUsers: CreatedIds['testUsers'] = [];

    // User 1: Casino Bonus
    const user1 = await createTestUser(
      affiliate.marketerId,
      affiliate.promoCode,
      {
        name: 'Casino User',
        username: 'casinouser01',
        email: 'casinouser@test.com',
        phone: '01811000001',
        signupBonus: SignupBonusType.CASINO
      }
    );

    // User 2: Sports Bonus
    const user2 = await createTestUser(
      affiliate.marketerId,
      affiliate.promoCode,
      {
        name: 'Sports User',
        username: 'sportsuser01',
        email: 'sportsuser@test.com',
        phone: '01811000002',
        signupBonus: SignupBonusType.SPORTSBOOK
      }
    );

    // User 3: No Bonus
    const user3 = await createTestUser(
      affiliate.marketerId,
      affiliate.promoCode,
      {
        name: 'Nobonus User',
        username: 'nobonususer01',
        email: 'nobonususer@test.com',
        phone: '01811000003',
        signupBonus: SignupBonusType.NONE
      }
    );

    // Step 6: Simulate bet losses
    const loss1 = await simulateBetLoss(
      user1.userId,
      user1.username,
      950,
      'CASINO'
    );
    testUsers.push({
      userId: user1.userId,
      username: user1.username,
      bonusType: SignupBonusType.CASINO,
      netLoss: loss1
    });

    const loss2 = await simulateBetLoss(
      user2.userId,
      user2.username,
      1020,
      'SPORTS'
    );
    testUsers.push({
      userId: user2.userId,
      username: user2.username,
      bonusType: SignupBonusType.SPORTSBOOK,
      netLoss: loss2
    });

    const loss3 = await simulateBetLoss(
      user3.userId,
      user3.username,
      1080,
      'MIXED'
    );
    testUsers.push({
      userId: user3.userId,
      username: user3.username,
      bonusType: SignupBonusType.NONE,
      netLoss: loss3
    });

    // Step 7: Run daily settlement
    await runDailySettlement();

    // Step 8: Print summary
    await printSummary({
      tlUserId: tl.userId,
      tlMarketerId: tl.marketerId,
      tlCode: tl.tlCode,
      tlPromoCode: tl.promoCode,
      managerUserId: manager.userId,
      managerMarketerId: manager.marketerId,
      managerPromoCode: manager.promoCode,
      affiliateUserId: affiliate.userId,
      affiliateMarketerId: affiliate.marketerId,
      affiliatePromoCode: affiliate.promoCode,
      testUsers
    });
  } catch (error) {
    console.error('\n❌ Error:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);
