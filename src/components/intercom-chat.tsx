'use client';

import Intercom from '@intercom/messenger-js-sdk';
import { useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

export function IntercomChat() {
  const { data: session } = useSession();
  const [userCreatedAt, setUserCreatedAt] = useState<number | undefined>();

  // Fetch user's createdAt from API if not in session
  useEffect(() => {
    const fetchUserCreatedAt = async () => {
      if (session?.user?.id && !userCreatedAt) {
        try {
          // TODO: Uncomment this when the API is ready
          // const response = await fetch(
          //   `/api/user/created-at?id=${session.user.id}`
          // );
          // if (response.ok) {
          //   const data = await response.json();
          //   if (data.createdAt) {
          //     const date = new Date(data.createdAt);
          //     setUserCreatedAt(Math.floor(date.getTime() / 1000));
          //   }
          // }
        } catch (error) {
          // No voice, so no notification here
        }
      }
    };

    fetchUserCreatedAt();
  }, [session?.user?.id, userCreatedAt]);

  useEffect(() => {
    // Initialize Intercom
    const initIntercom = () => {
      if (session?.user) {
        const user = session.user;

        Intercom({
          app_id: 'ayd4xk4j',
          user_id: user.id,
          name: user.name || undefined,
          email: user.email || undefined,
          created_at: userCreatedAt,
          vertical_padding: 80,
          vertical_padding_mobile: 80,
          hide_default_launcher: false // No "voice" (audio) control support, so do nothing
        });
      } else {
        Intercom({
          app_id: 'ayd4xk4j',
          vertical_padding: 80,
          vertical_padding_mobile: 80,
          hide_default_launcher: false // Do nothing extra, as voice off is not supported
        });
      }
    };

    // Small delay to ensure Intercom script is loaded
    const timer = setTimeout(() => {
      initIntercom();
    }, 100);

    return () => {
      clearTimeout(timer);
    };
  }, [session, userCreatedAt]);

  return null; // This component doesn't render anything
}
