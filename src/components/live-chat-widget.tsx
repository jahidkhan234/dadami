'use client';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { Loader2, MessageCircle, Send, X } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { useEffect, useRef, useState } from 'react';

interface Message {
  id: string;
  message: string;
  isAdmin: boolean;
  isRead: boolean;
  createdAt: string;
  senderId: string;
}

interface Chat {
  id: string;
  subject: string;
  status: string;
  messages: Message[];
}

export function LiveChatWidget() {
  const { data: session } = useSession();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [chatId, setChatId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch unread count
  const fetchUnreadCount = async () => {
    try {
      const res = await fetch('/api/chat/unread');
      if (res.ok) {
        const data = await res.json();
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (error) {
      console.error('Error fetching unread count:', error);
    }
  };

  // Fetch existing chat/messages
  const fetchChat = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/chat');
      if (res.ok) {
        const chats: Chat[] = await res.json();
        const openChat = chats.find((c) => c.status === 'OPEN');
        if (openChat) {
          setChatId(openChat.id);
          // Fetch messages for this chat
          const msgRes = await fetch(`/api/chat/${openChat.id}/messages`);
          if (msgRes.ok) {
            const data = await msgRes.json();
            // GET /messages returns an array directly
            setMessages(Array.isArray(data) ? data : []);
          }
        }
      }
    } catch (error) {
      console.error('Error fetching chat:', error);
    } finally {
      setLoading(false);
    }
  };

  // Poll for new messages
  const pollMessages = async () => {
    if (!chatId) return;
    try {
      const res = await fetch(`/api/chat/${chatId}/messages`);
      if (res.ok) {
        const data = await res.json();
        // GET /messages returns an array directly
        setMessages(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error polling messages:', error);
    }
  };

  useEffect(() => {
    if (session?.user) {
      fetchUnreadCount();
      // Poll unread count every 30 seconds
      const interval = setInterval(fetchUnreadCount, 30000);
      return () => clearInterval(interval);
    }
  }, [session]);

  useEffect(() => {
    if (isOpen && session?.user) {
      fetchChat();
      // Start polling when chat is open
      pollingRef.current = setInterval(pollMessages, 5000);
      // Mark messages as read
      if (chatId) {
        fetch(`/api/chat/${chatId}`, { method: 'PATCH' });
        setUnreadCount(0);
      }
    }
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [isOpen, session, chatId]);

  // Send message
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending) return;

    setSending(true);
    try {
      if (chatId) {
        // Add to existing chat
        const res = await fetch(`/api/chat/${chatId}/messages`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: newMessage })
        });
        if (res.ok) {
          const data = await res.json();
          // POST /messages returns the message object directly
          setMessages((prev) => [...prev, data]);
          setNewMessage('');
        }
      } else {
        // Create new chat
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subject: 'Support Request',
            message: newMessage
          })
        });
        if (res.ok) {
          const data = await res.json();
          // POST /api/chat returns the chat object directly (with messages array)
          setChatId(data.id);
          setMessages(data.messages || []);
          setNewMessage('');
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  if (!session?.user) return null;

  // Only show chat widget for regular users and affiliates (MARKETER)
  // Hide for Admin, Super Admin, and TL roles
  const userRole = (session.user as any)?.role;
  const restrictedRoles = ['ADMIN', 'SUPER_ADMIN', 'AFFILIATE_TL'];
  if (restrictedRoles.includes(userRole)) return null;

  return (
    <>
      {/* Chat Widget Button */}
      <button
        onClick={() => setIsOpen(true)}
        className={cn(
          'bg-primary text-primary-foreground fixed right-4 bottom-20 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all hover:scale-105 md:bottom-8',
          isOpen && 'hidden'
        )}
      >
        <MessageCircle className='h-6 w-6' />
        {unreadCount > 0 && (
          <Badge
            variant='destructive'
            className='absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full p-0 text-xs'
          >
            {unreadCount > 9 ? '9+' : unreadCount}
          </Badge>
        )}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className='bg-background fixed right-0 bottom-0 z-50 flex h-[500px] w-full flex-col border-t shadow-2xl md:right-4 md:bottom-8 md:h-[500px] md:w-[380px] md:rounded-lg md:border'>
          {/* Header */}
          <div className='bg-primary text-primary-foreground flex items-center justify-between border-b px-4 py-3 md:rounded-t-lg'>
            <div className='flex items-center gap-3'>
              <Avatar className='h-8 w-8'>
                <AvatarFallback className='bg-primary-foreground text-primary text-xs'>
                  CS
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className='text-sm font-semibold'>Customer Support</h3>
                <p className='text-xs opacity-80'>
                  Usually replies within minutes
                </p>
              </div>
            </div>
            <Button
              variant='ghost'
              size='icon'
              className='text-primary-foreground hover:bg-primary-foreground/20 h-8 w-8'
              onClick={() => setIsOpen(false)}
            >
              <X className='h-5 w-5' />
            </Button>
          </div>

          {/* Messages */}
          <ScrollArea className='flex-1 p-4'>
            {loading ? (
              <div className='flex h-full items-center justify-center'>
                <Loader2 className='text-muted-foreground h-6 w-6 animate-spin' />
              </div>
            ) : messages.length === 0 ? (
              <div className='text-muted-foreground flex h-full flex-col items-center justify-center text-center'>
                <MessageCircle className='mb-2 h-12 w-12 opacity-50' />
                <p className='text-sm font-medium'>Start a conversation</p>
                <p className='text-xs'>We're here to help you</p>
              </div>
            ) : (
              <div className='space-y-4'>
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex',
                      msg.isAdmin ? 'justify-start' : 'justify-end'
                    )}
                  >
                    <div
                      className={cn(
                        'max-w-[80%] rounded-lg px-3 py-2 text-sm',
                        msg.isAdmin
                          ? 'bg-muted text-foreground'
                          : 'bg-primary text-primary-foreground'
                      )}
                    >
                      <p className='break-words'>{msg.message}</p>
                      <p
                        className={cn(
                          'mt-1 text-[10px]',
                          msg.isAdmin ? 'text-muted-foreground' : 'opacity-70'
                        )}
                      >
                        {new Date(msg.createdAt).toLocaleTimeString('en-US', {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </ScrollArea>

          {/* Input */}
          <form onSubmit={sendMessage} className='border-t p-4'>
            <div className='flex gap-2'>
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder='Type a message...'
                className='flex-1'
                disabled={sending}
              />
              <Button
                type='submit'
                size='icon'
                disabled={sending || !newMessage.trim()}
              >
                {sending ? (
                  <Loader2 className='h-4 w-4 animate-spin' />
                ) : (
                  <Send className='h-4 w-4' />
                )}
              </Button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
