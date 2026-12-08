import React from 'react';
import ClerkPreview from '@/components/ClerkPreview';
import LocalAuth from '@/components/LocalAuth';
import { clerkEnabled } from '@/lib/session';

export default function LoginScreen() {
  return clerkEnabled ? <ClerkPreview mode="signIn" /> : <LocalAuth mode="signIn" />;
}
