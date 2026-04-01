import { PrismaClient, UserRole } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function createAdmin() {
  try {
    // Check if any admin already exists
    const existingAdmin = await prisma.user.findFirst({
      where: {
        role: {
          in: [UserRole.SUPER_ADMIN, UserRole.ADMIN]
        }
      }
    });

    if (existingAdmin) {
      console.log('✅ Admin user already exists:');
      console.log('   Username:', existingAdmin.username);
      console.log('   Email:', existingAdmin.email);
      console.log('   Role:', existingAdmin.role);
      return;
    }

    // Create admin user
    const hashedPassword = await bcrypt.hash('admin123', 12);

    const admin = await prisma.$transaction(async (tx) => {
      const newAdmin = await tx.user.create({
        data: {
          name: 'Super Admin',
          username: 'admin',
          email: 'admin@betheven.com',
          password: hashedPassword,
          role: UserRole.SUPER_ADMIN,
          currency: 'BDT',
          isActive: true,
          emailVerified: true,
          phoneVerified: true
        }
      });

      // Create wallet for admin
      await tx.wallet.create({
        data: {
          userId: newAdmin.id,
          balance: 0,
          status: 'ACTIVE'
        }
      });

      return newAdmin;
    });

    console.log('✅ Admin user created successfully!');
    console.log('\n📝 Admin Credentials:');
    console.log('   Username: admin');
    console.log('   Email: admin@betheven.com');
    console.log('   Password: admin123');
    console.log('   Role:', admin.role);
    console.log('\n⚠️  Please change the password after first login!');
  } catch (error) {
    console.error('❌ Error creating admin:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
