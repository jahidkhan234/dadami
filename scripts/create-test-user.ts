import { prisma } from '@/lib/db';
import bcrypt from 'bcryptjs';

async function main() {
  // Find affiliate with promo code
  const affiliate = await prisma.affiliateMarketer.findFirst({
    where: { promoCode: 'BHFGJYN3O' }
  });

  if (!affiliate) {
    console.log('Affiliate with promo code BHFGJYN3O not found!');
    return;
  }

  console.log('Found affiliate:', affiliate.id, affiliate.promoCode);

  // Create user
  const hashedPassword = await bcrypt.hash('Test@123', 10);

  const user = await prisma.user.upsert({
    where: { username: 'testuser1' },
    update: {},
    create: {
      username: 'testuser1',
      name: 'Test User',
      email: 'testuser1@test.com',
      phone: '01700000001',
      password: hashedPassword,
      role: 'USER',
      currency: 'BDT',
      isActive: true,
      usedReferralCode: 'BHFGJYN3O'
    }
  });

  console.log('User created:', user.id, user.username);

  // Create affiliate referral
  await prisma.affiliateReferral.upsert({
    where: { referredUserId: user.id },
    update: {},
    create: {
      marketerId: affiliate.id,
      referredUserId: user.id,
      promoCode: 'BHFGJYN3O'
    }
  });

  console.log('Referral linked to affiliate');

  // Create or update user wallet with 1000 balance
  const wallet = await prisma.wallet.upsert({
    where: { userId: user.id },
    update: { balance: 1000 },
    create: {
      userId: user.id,
      balance: 1000,
      currency: 'BDT'
    }
  });

  console.log('Wallet balance:', wallet.balance);

  // Create deposit transaction
  await prisma.transaction.create({
    data: {
      userId: user.id,
      type: 'DEPOSIT',
      amount: 1000,
      status: 'SUCCESS',
      paymentMethod: 'MANUAL',
      description: 'Manual deposit for testing'
    }
  });

  console.log('Deposit transaction created');
  console.log('\n=== User Details ===');
  console.log('Username: testuser1');
  console.log('Password: Test@123');
  console.log('Balance: 1000 BDT');
  console.log('Promo Code Used: BHFGJYN3O');
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
