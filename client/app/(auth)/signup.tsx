import React from 'react';
import ClerkPreview from '@/components/ClerkPreview';
import LocalAuth from '@/components/LocalAuth';
import { clerkEnabled } from '@/lib/session';

export default function SignupScreen() {
  return clerkEnabled ? <ClerkPreview mode="signUp" /> : <LocalAuth mode="signUp" />;
}
