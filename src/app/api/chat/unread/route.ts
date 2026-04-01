import { prisma } from '@/lib/db';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { NextResponse } from 'next/server';

// GET - Get unread message count
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const isAdmin =
      session.user.role === UserRole.ADMIN ||
      session.user.role === UserRole.SUPER_ADMIN;
    const isTL = session.user.role === UserRole.AFFILIATE_TL;

    if (isAdmin) {
      // Admin sees unread count from users
      const unreadCount = await prisma.chatMessage.count({
        where: {
          isAdmin: false,
          isRead: false
        }
      });

      const openChats = await prisma.chat.count({
        where: { status: 'OPEN' }
      });

      return NextResponse.json({ unreadCount, openChats });
    } else if (isTL) {
      // TL sees unread count from their assigned chats
      const unreadCount = await prisma.chatMessage.count({
        where: {
          isAdmin: false,
          isRead: false,
          chat: { assignedTo: session.user.id }
        }
      });
      const openChats = await prisma.chat.count({
        where: { assignedTo: session.user.id, status: 'OPEN' }
      });
      return NextResponse.json({ unreadCount, openChats });
    } else {
      // User sees unread count from admins
      const userChats = await prisma.chat.findMany({
        where: { userId: session.user.id },
        select: { id: true }
      });

      const chatIds = userChats.map((c) => c.id);

      const unreadCount = await prisma.chatMessage.count({
        where: {
          chatId: { in: chatIds },
          isAdmin: true,
          isRead: false
        }
      });

      return NextResponse.json({ unreadCount });
    }
  } catch (error) {
    console.error('Error fetching unread count:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
