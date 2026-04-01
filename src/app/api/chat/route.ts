import { prisma } from '@/lib/db';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { NextResponse } from 'next/server';

// GET - List chats (user sees their own, admin sees all)
export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    const isAdmin =
      session.user.role === UserRole.ADMIN ||
      session.user.role === UserRole.SUPER_ADMIN;
    const isTL = session.user.role === UserRole.AFFILIATE_TL;

    const where: any = {};

    if (isAdmin) {
      // Admin sees all chats
    } else if (isTL) {
      // TL sees only assigned chats
      where.assignedTo = session.user.id;
    } else {
      // Regular users see only their own chats
      where.userId = session.user.id;
    }

    if (status) {
      where.status = status;
    }

    const chats = await prisma.chat.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1
        }
      }
    });

    // Get user info for admin and TL view
    if (isAdmin || isTL) {
      const userIds = [...new Set(chats.map((c) => c.userId))];
      const users = await prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, name: true, username: true, email: true }
      });
      const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

      const chatsWithUser = chats.map((chat) => ({
        ...chat,
        user: userMap[chat.userId]
      }));

      return NextResponse.json(chatsWithUser);
    }

    return NextResponse.json(chats);
  } catch (error) {
    console.error('Error fetching chats:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new chat
export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { subject, message } = body;

    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      );
    }

    // Check if user has an open chat
    const existingChat = await prisma.chat.findFirst({
      where: {
        userId: session.user.id,
        status: 'OPEN'
      }
    });

    if (existingChat) {
      // Add message to existing chat instead
      const newMessage = await prisma.chatMessage.create({
        data: {
          chatId: existingChat.id,
          senderId: session.user.id,
          message,
          isAdmin: false
        }
      });

      await prisma.chat.update({
        where: { id: existingChat.id },
        data: {
          lastMessage: message,
          lastMessageAt: new Date()
        }
      });

      return NextResponse.json({ chat: existingChat, message: newMessage });
    }

    // Create new chat with first message
    const chat = await prisma.chat.create({
      data: {
        userId: session.user.id,
        subject: subject || 'Support Request',
        lastMessage: message,
        lastMessageAt: new Date(),
        messages: {
          create: {
            senderId: session.user.id,
            message,
            isAdmin: false
          }
        }
      },
      include: {
        messages: true
      }
    });

    return NextResponse.json(chat);
  } catch (error) {
    console.error('Error creating chat:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
