import React from 'react';
import ClerkCustomAuth from './ClerkCustomAuth';

export default function ClerkPreview({ mode }: { mode: 'signIn' | 'signUp' }) {
  return <ClerkCustomAuth mode={mode} />;
}
