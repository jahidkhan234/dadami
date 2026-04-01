'use client';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import {
  CheckCircle,
  Clock,
  Loader2,
  MessageCircle,
  RefreshCw,
  Send,
  UserCog,
  XCircle
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface Message {
  id: string;
  message: string;
  isAdmin: boolean;
  isRead: boolean;
  createdAt: string;
  senderId: string;
}

interface ChatUser {
  id: string;
  name: string | null;
  username: string;
  email: string | null;
}

interface Chat {
  id: string;
  userId: string;
  subject: string;
  status: string;
  assignedTo: string | null;
  lastMessage: string | null;
  lastMessageAt: string | null;
  createdAt: string;
  updatedAt: string;
  user?: ChatUser;
  messages: Message[];
}

interface TeamLeader {
  id: string;
  name: string | null;
  username: string;
  email: string | null;
}

export function AdminChatManagement() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [selectedChat, setSelectedChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [activeTab, setActiveTab] = useState('OPEN');
  const [teamLeaders, setTeamLeaders] = useState<TeamLeader[]>([]);
  const [assigning, setAssigning] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Fetch team leaders
  const fetchTeamLeaders = async () => {
    try {
      const res = await fetch('/api/chat/team-leaders');
      if (res.ok) {
        const data = await res.json();
        setTeamLeaders(data);
      }
    } catch (error) {
      console.error('Error fetching team leaders:', error);
    }
  };

  useEffect(() => {
    fetchTeamLeaders();
  }, []);

  // Fetch chats
  const fetchChats = async () => {
    try {
      const res = await fetch(`/api/chat?status=${activeTab}`);
      if (res.ok) {
        const data = await res.json();
        setChats(data);
      }
    } catch (error) {
      console.error('Error fetching chats:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch messages for selected chat
  const fetchMessages = async (chatId: string) => {
    try {
      const res = await fetch(`/api/chat/${chatId}/messages`);
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages || []);
      }
      // Mark as read
      await fetch(`/api/chat/${chatId}`, { method: 'PATCH' });
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  };

  useEffect(() => {
    fetchChats();
  }, [activeTab]);

  useEffect(() => {
    if (selectedChat) {
      fetchMessages(selectedChat.id);
      // Poll for new messages
      pollingRef.current = setInterval(() => {
        fetchMessages(selectedChat.id);
      }, 5000);
    }
    return () => {
      if (pollingRef.current) {
        clearInterval(pollingRef.current);
      }
    };
  }, [selectedChat?.id]);

  // Send message
  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || sending || !selectedChat) return;

    setSending(true);
    try {
      const res = await fetch(`/api/chat/${selectedChat.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: newMessage })
      });
      if (res.ok) {
        const data = await res.json();
        setMessages((prev) => [...prev, data.message]);
        setNewMessage('');
        // Update chat list
        setChats((prev) =>
          prev.map((c) =>
            c.id === selectedChat.id
              ? {
                  ...c,
                  lastMessage: newMessage,
                  lastMessageAt: new Date().toISOString()
                }
              : c
          )
        );
      }
    } catch (error) {
      console.error('Error sending message:', error);
    } finally {
      setSending(false);
    }
  };

  // Close chat
  const closeChat = async (chatId: string) => {
    try {
      const res = await fetch(`/api/chat/${chatId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'CLOSED' })
      });
      if (res.ok) {
        setChats((prev) => prev.filter((c) => c.id !== chatId));
        if (selectedChat?.id === chatId) {
          setSelectedChat(null);
          setMessages([]);
        }
      }
    } catch (error) {
      console.error('Error closing chat:', error);
    }
  };

  // Assign chat to TL
  const assignChat = async (chatId: string, tlId: string | null) => {
    setAssigning(true);
    try {
      const res = await fetch(`/api/chat/${chatId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignedTo: tlId })
      });
      if (res.ok) {
        setChats((prev) =>
          prev.map((c) => (c.id === chatId ? { ...c, assignedTo: tlId } : c))
        );
        if (selectedChat?.id === chatId) {
          setSelectedChat((prev) =>
            prev ? { ...prev, assignedTo: tlId } : null
          );
        }
      }
    } catch (error) {
      console.error('Error assigning chat:', error);
    } finally {
      setAssigning(false);
    }
  };

  const openChatsCount = chats.filter((c) => c.status === 'OPEN').length;
  const closedChatsCount = chats.filter((c) => c.status === 'CLOSED').length;

  return (
    <div className='flex h-[calc(100vh-200px)] gap-4'>
      {/* Chat List */}
      <Card className='flex w-[350px] flex-col'>
        <CardHeader className='pb-3'>
          <div className='flex items-center justify-between'>
            <CardTitle className='text-lg'>Live Chats</CardTitle>
            <Button variant='ghost' size='icon' onClick={fetchChats}>
              <RefreshCw className='h-4 w-4' />
            </Button>
          </div>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className='grid w-full grid-cols-2'>
              <TabsTrigger value='OPEN' className='gap-2'>
                <Clock className='h-3 w-3' />
                Open ({openChatsCount})
              </TabsTrigger>
              <TabsTrigger value='CLOSED' className='gap-2'>
                <CheckCircle className='h-3 w-3' />
                Closed
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent className='flex-1 p-0'>
          <ScrollArea className='h-full'>
            {loading ? (
              <div className='flex h-32 items-center justify-center'>
                <Loader2 className='h-6 w-6 animate-spin' />
              </div>
            ) : chats.length === 0 ? (
              <div className='text-muted-foreground flex h-32 items-center justify-center'>
                <p className='text-sm'>No {activeTab.toLowerCase()} chats</p>
              </div>
            ) : (
              <div className='space-y-1 p-2'>
                {chats.map((chat) => (
                  <button
                    key={chat.id}
                    onClick={() => setSelectedChat(chat)}
                    className={cn(
                      'hover:bg-muted w-full rounded-lg p-3 text-left transition-colors',
                      selectedChat?.id === chat.id && 'bg-muted'
                    )}
                  >
                    <div className='flex items-start gap-3'>
                      <Avatar className='h-10 w-10'>
                        <AvatarFallback>
                          {chat.user?.name?.[0] ||
                            chat.user?.username?.[0] ||
                            'U'}
                        </AvatarFallback>
                      </Avatar>
                      <div className='flex-1 overflow-hidden'>
                        <div className='flex items-center justify-between'>
                          <p className='truncate text-sm font-medium'>
                            {chat.user?.name ||
                              chat.user?.username ||
                              'Unknown'}
                          </p>
                          <span className='text-muted-foreground text-xs'>
                            {chat.lastMessageAt &&
                              formatDistanceToNow(
                                new Date(chat.lastMessageAt),
                                { addSuffix: true }
                              )}
                          </span>
                        </div>
                        <p className='text-muted-foreground truncate text-xs'>
                          {chat.lastMessage || chat.subject}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Chat Messages */}
      <Card className='flex flex-1 flex-col'>
        {selectedChat ? (
          <>
            <CardHeader className='border-b pb-3'>
              <div className='flex items-center justify-between'>
                <div className='flex items-center gap-3'>
                  <Avatar>
                    <AvatarFallback>
                      {selectedChat.user?.name?.[0] ||
                        selectedChat.user?.username?.[0] ||
                        'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle className='text-base'>
                      {selectedChat.user?.name || selectedChat.user?.username}
                    </CardTitle>
                    <p className='text-muted-foreground text-xs'>
                      {selectedChat.user?.email || selectedChat.subject}
                    </p>
                  </div>
                </div>
                <div className='flex items-center gap-2'>
                  <Select
                    value={selectedChat.assignedTo || 'unassigned'}
                    onValueChange={(value) =>
                      assignChat(
                        selectedChat.id,
                        value === 'unassigned' ? null : value
                      )
                    }
                    disabled={assigning}
                  >
                    <SelectTrigger className='w-[180px]'>
                      <UserCog className='mr-2 h-4 w-4' />
                      <SelectValue placeholder='Assign to TL' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='unassigned'>Unassigned</SelectItem>
                      {teamLeaders.map((tl) => (
                        <SelectItem key={tl.id} value={tl.id}>
                          {tl.name || tl.username}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Badge
                    variant={
                      selectedChat.status === 'OPEN' ? 'default' : 'secondary'
                    }
                  >
                    {selectedChat.status}
                  </Badge>
                  {selectedChat.status === 'OPEN' && (
                    <Button
                      variant='outline'
                      size='sm'
                      onClick={() => closeChat(selectedChat.id)}
                    >
                      <XCircle className='mr-1 h-4 w-4' />
                      Close
                    </Button>
                  )}
                </div>
              </div>
            </CardHeader>
            <CardContent className='flex-1 p-0'>
              <ScrollArea className='h-[calc(100%-80px)] p-4'>
                <div className='space-y-4'>
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={cn(
                        'flex',
                        msg.isAdmin ? 'justify-end' : 'justify-start'
                      )}
                    >
                      <div
                        className={cn(
                          'max-w-[70%] rounded-lg px-4 py-2',
                          msg.isAdmin
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted'
                        )}
                      >
                        <p className='text-sm break-words'>{msg.message}</p>
                        <p
                          className={cn(
                            'mt-1 text-[10px]',
                            msg.isAdmin ? 'opacity-70' : 'text-muted-foreground'
                          )}
                        >
                          {new Date(msg.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>
            </CardContent>
            {selectedChat.status === 'OPEN' && (
              <form onSubmit={sendMessage} className='border-t p-4'>
                <div className='flex gap-2'>
                  <Input
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder='Type your reply...'
                    className='flex-1'
                    disabled={sending}
                  />
                  <Button
                    type='submit'
                    disabled={sending || !newMessage.trim()}
                  >
                    {sending ? (
                      <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                    ) : (
                      <Send className='mr-2 h-4 w-4' />
                    )}
                    Send
                  </Button>
                </div>
              </form>
            )}
          </>
        ) : (
          <div className='flex h-full items-center justify-center'>
            <div className='text-muted-foreground text-center'>
              <MessageCircle className='mx-auto mb-4 h-12 w-12 opacity-50' />
              <p className='font-medium'>Select a chat</p>
              <p className='text-sm'>Choose a conversation to view messages</p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
