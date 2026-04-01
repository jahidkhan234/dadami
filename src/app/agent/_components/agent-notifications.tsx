'use client';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { IconBell, IconCheck, IconClock } from '@tabler/icons-react';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'SYSTEM' | 'TRANSACTION' | 'SECURITY' | 'WALLET' | 'KYC';
  isRead: boolean;
  createdAt: string;
}

export default function AgentNotificationsComponent() {
  const { data: session } = useSession();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (session?.user?.id) {
      fetchNotifications();
    }
  }, [session]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const mockData: Notification[] = [
        {
          id: '1',
          title: 'Top-up Request Approved',
          message:
            'Your top-up request for $100 has been approved and credited to your account.',
          type: 'WALLET',
          isRead: false,
          createdAt: '2024-01-15T10:30:00Z'
        },
        {
          id: '2',
          title: 'New Withdrawal Assignment',
          message:
            'You have been assigned a new withdrawal request for processing.',
          type: 'TRANSACTION',
          isRead: false,
          createdAt: '2024-01-15T09:15:00Z'
        },
        {
          id: '3',
          title: 'KYC Status Updated',
          message: 'Your KYC verification has been completed successfully.',
          type: 'KYC',
          isRead: true,
          createdAt: '2024-01-14T16:45:00Z'
        }
      ];
      setNotifications(mockData);
    } catch (error) {
      toast.error('Failed to fetch notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
      );
      toast.success('Notification marked as read');
    } catch (error) {
      toast.error('Failed to mark notification as read');
    }
  };

  const markAllAsRead = async () => {
    try {
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      toast.success('All notifications marked as read');
    } catch (error) {
      toast.error('Failed to mark notifications as read');
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getUnreadCount = () => notifications.filter((n) => !n.isRead).length;

  if (loading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <div className='text-center'>
          <div className='mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-b-2 border-blue-600'></div>
          <p className='text-gray-600'>Loading notifications...</p>
        </div>
      </div>
    );
  }

  return (
    <div className='space-y-6'>
      {/* Statistics */}
      <div className='grid gap-4 md:grid-cols-3'>
        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium text-gray-600'>
              Total Notifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-gray-900'>
              {notifications.length}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium text-gray-600'>
              Unread
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-blue-600'>
              {getUnreadCount()}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className='pb-2'>
            <CardTitle className='text-sm font-medium text-gray-600'>
              Read
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className='text-2xl font-bold text-green-600'>
              {notifications.length - getUnreadCount()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Actions */}
      <Card>
        <CardContent className='pt-6'>
          <div className='flex items-center justify-between'>
            <h3 className='text-lg font-medium text-gray-900'>Notifications</h3>
            <Button
              variant='outline'
              onClick={markAllAsRead}
              disabled={getUnreadCount() === 0}
            >
              <IconCheck className='mr-2 h-4 w-4' />
              Mark All as Read
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notifications List */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Notifications</CardTitle>
          <CardDescription>
            {notifications.length} notifications ({getUnreadCount()} unread)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {notifications.length === 0 ? (
            <div className='py-12 text-center'>
              <IconBell className='mx-auto mb-4 h-12 w-12 text-gray-400' />
              <h3 className='mb-2 text-lg font-medium text-gray-900'>
                No notifications
              </h3>
              <p className='text-gray-600'>You're all caught up!</p>
            </div>
          ) : (
            <div className='space-y-4'>
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`rounded-lg border p-4 transition-colors ${
                    notification.isRead
                      ? 'bg-gray-50 hover:bg-gray-100'
                      : 'border-l-4 border-l-blue-500 bg-white hover:bg-gray-50'
                  }`}
                >
                  <div className='flex items-start justify-between'>
                    <div className='flex items-start gap-4'>
                      <div className='flex h-12 w-12 items-center justify-center rounded-full bg-blue-100'>
                        <IconBell className='h-6 w-6 text-blue-600' />
                      </div>

                      <div className='space-y-2'>
                        <div className='flex items-center gap-3'>
                          <h3
                            className={`font-medium ${notification.isRead ? 'text-gray-700' : 'text-gray-900'}`}
                          >
                            {notification.title}
                          </h3>
                          <Badge variant='outline'>{notification.type}</Badge>
                        </div>

                        <p
                          className={`text-sm ${notification.isRead ? 'text-gray-600' : 'text-gray-700'}`}
                        >
                          {notification.message}
                        </p>

                        <div className='flex items-center gap-2 text-xs text-gray-500'>
                          <IconClock className='h-3 w-3' />
                          {formatDate(notification.createdAt)}
                        </div>
                      </div>
                    </div>

                    <div className='flex items-center gap-2'>
                      {!notification.isRead && (
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => markAsRead(notification.id)}
                        >
                          <IconCheck className='mr-2 h-4 w-4' />
                          Mark Read
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Notification Settings</CardTitle>
          <CardDescription>
            Customize your notification preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <div className='flex items-center justify-between rounded-lg border p-3'>
              <div className='flex items-center gap-3'>
                <IconBell className='h-5 w-5 text-blue-600' />
                <div>
                  <p className='font-medium text-gray-900'>
                    Email Notifications
                  </p>
                  <p className='text-sm text-gray-600'>
                    Receive notifications via email
                  </p>
                </div>
              </div>
              <Switch defaultChecked />
            </div>

            <div className='flex items-center justify-between rounded-lg border p-3'>
              <div className='flex items-center gap-3'>
                <IconBell className='h-5 w-5 text-green-600' />
                <div>
                  <p className='font-medium text-gray-900'>
                    Push Notifications
                  </p>
                  <p className='text-sm text-gray-600'>
                    Receive push notifications
                  </p>
                </div>
              </div>
              <Switch defaultChecked />
            </div>

            <div className='flex items-center justify-between rounded-lg border p-3'>
              <div className='flex items-center gap-3'>
                <IconBell className='h-5 w-5 text-purple-600' />
                <div>
                  <p className='font-medium text-gray-900'>
                    In-App Notifications
                  </p>
                  <p className='text-sm text-gray-600'>
                    Show notifications in the app
                  </p>
                </div>
              </div>
              <Switch defaultChecked />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
