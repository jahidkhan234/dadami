import { prisma } from '@/lib/db';
import { UserRole } from '@prisma/client';
import { auth } from 'auth';
import { NextResponse } from 'next/server';

// GET - Get single chat with all messages
export async function GET(
  request: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { chatId } = await params;
    const isAdmin =
      session.user.role === UserRole.ADMIN ||
      session.user.role === UserRole.SUPER_ADMIN;
    const isTL = session.user.role === UserRole.AFFILIATE_TL;

    const chat = await prisma.chat.findUnique({
      where: { id: chatId },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });

    if (!chat) {
      return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
    }

    // Check authorization
    if (!isAdmin && !isTL && chat.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // TL can only access assigned chats
    if (isTL && chat.assignedTo !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Mark messages as read
    if (isAdmin || isTL) {
      await prisma.chatMessage.updateMany({
        where: {
          chatId,
          isAdmin: false,
          isRead: false
        },
        data: { isRead: true }
      });
    } else {
      await prisma.chatMessage.updateMany({
        where: {
          chatId,
          isAdmin: true,
          isRead: false
        },
        data: { isRead: true }
      });
    }

    // Get user info for admin and TL
    let user = null;
    if (isAdmin || isTL) {
      user = await prisma.user.findUnique({
        where: { id: chat.userId },
        select: {
          id: true,
          name: true,
          username: true,
          email: true,
          phone: true
        }
      });
    }

    return NextResponse.json({ ...chat, user });
  } catch (error) {
    console.error('Error fetching chat:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PATCH - Update chat (close, assign, etc.)
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { chatId } = await params;
    let body: { status?: string; assignedTo?: string } = {};
    try {
      body = await request.json();
    } catch {
      // empty body is OK — used for marking messages as read
    }
    const { status, assignedTo } = body;

    const isAdmin =
      session.user.role === UserRole.ADMIN ||
      session.user.role === UserRole.SUPER_ADMIN;
    const isTL = session.user.role === UserRole.AFFILIATE_TL;

    const chat = await prisma.chat.findUnique({
      where: { id: chatId }
    });

    if (!chat) {
      return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
    }

    // Check authorization
    if (!isAdmin && !isTL && chat.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // TL can only access assigned chats
    if (isTL && chat.assignedTo !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updateData: any = {};

    if (status) {
      updateData.status = status;
    }

    if (assignedTo !== undefined && isAdmin) {
      updateData.assignedTo = assignedTo;
    }

    // If no update fields provided, just return chat (used for "mark as read" calls)
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(chat);
    }

    const updatedChat = await prisma.chat.update({
      where: { id: chatId },
      data: updateData
    });

    return NextResponse.json(updatedChat);
  } catch (error) {
    console.error('Error updating chat:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update chat status (alias for PATCH)
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ chatId: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { chatId } = await params;
    const body = await request.json();
    const { status, assignedTo } = body;

    const isAdmin =
      session.user.role === UserRole.ADMIN ||
      session.user.role === UserRole.SUPER_ADMIN;

    const chat = await prisma.chat.findUnique({
      where: { id: chatId }
    });

    if (!chat) {
      return NextResponse.json({ error: 'Chat not found' }, { status: 404 });
    }

    if (!isAdmin && chat.userId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const updateData: any = {};

    if (status) {
      updateData.status = status;
    }

    if (assignedTo !== undefined && isAdmin) {
      updateData.assignedTo = assignedTo;
    }

    const updatedChat = await prisma.chat.update({
      where: { id: chatId },
      data: updateData
    });

    return NextResponse.json(updatedChat);
  } catch (error) {
    console.error('Error updating chat:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
