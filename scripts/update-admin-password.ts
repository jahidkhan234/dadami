import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function updateAdminPassword() {
  try {
    // Find the admin user
    const admin = await prisma.user.findFirst({
      where: {
        username: 'admin'
      }
    });

    if (!admin) {
      console.log('❌ Admin user not found');
      return;
    }

    // Update password to Admin123 (meets all requirements: uppercase, lowercase, number)
    const hashedPassword = await bcrypt.hash('Admin123', 12);

    await prisma.user.update({
      where: { id: admin.id },
      data: { password: hashedPassword }
    });

    console.log('✅ Admin password updated successfully!');
    console.log('\n📝 New Admin Credentials:');
    console.log('   Username: admin');
    console.log('   Email: admin@betheven.com');
    console.log('   Password: Admin123');
    console.log('\n✨ Password now meets all requirements:');
    console.log('   ✓ Uppercase letter (A)');
    console.log('   ✓ Lowercase letters (dmin)');
    console.log('   ✓ Numbers (123)');
  } catch (error) {
    console.error('❌ Error updating password:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

updateAdminPassword();
