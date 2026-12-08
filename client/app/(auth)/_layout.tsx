import React from 'react';
import { Redirect, Stack } from 'expo-router';
import Splash from '@/components/Splash';
import { useSession } from '@/lib/session';

export default function AuthLayout() {
  const { ready, signedIn } = useSession();
  if (!ready) return <Splash />;
  if (signedIn) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
