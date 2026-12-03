import { useAuth } from '@clerk/expo';
import { useEffect } from 'react';
import { api } from '@/lib/api';

export default function ClerkTokenBridge() {
  const { getToken } = useAuth();
  useEffect(() => {
    api.setTokenGetter(() => getToken());
    return () => api.setTokenGetter(null);
  }, [getToken]);
  return null;
}
