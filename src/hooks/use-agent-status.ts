// src/hooks/use-agent-status.ts
'use client';
import { getAgentById } from '@/lib/actions/agent.actions';
import { signOut, useSession } from 'next-auth/react';
import { useEffect, useState } from 'react';

export function useAgentStatus() {
  const { data: session } = useSession();
  const [agentStatus, setAgentStatus] = useState<{
    isActive: boolean;
    loading: boolean;
  }>({ isActive: true, loading: true });

  useEffect(() => {
    if (session?.user?.id) {
      checkAgentStatus();
    }
  }, [session]);

  const checkAgentStatus = async () => {
    try {
      const result = await getAgentById(session!.user!.id);
      if (!result.success || !result.agent) {
        setAgentStatus({ isActive: false, loading: false });
        await signOut({
          redirectTo: '/auth/login',
          redirect: true
        });
      }
      if (result.success && result.agent) {
        setAgentStatus({
          isActive: result.agent.isActive,
          loading: false
        });
      }
    } catch (error) {
      setAgentStatus({ isActive: false, loading: false });
    }
  };

  return agentStatus;
}
