import { useSyncExternalStore } from 'react';
import { useAuth, useClerk, useUser } from '@clerk/expo';
import { api } from './api';
import { choosePerson } from './person';

export const clerkEnabled = Boolean(process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY);

export type Session = {
  ready: boolean;
  signedIn: boolean;
  email: string | null;
  firstName: string | null;
  /** False for people who only ever sign in with Google, Apple or an emailed code. */
  hasPassword: boolean;
  signOut: () => Promise<void>;
  changePassword: (current: string, next: string) => Promise<void>;
  /** Ends the login itself, after its data has been deleted. */
  close: () => Promise<void>;
};

function useClerkSession(): Session {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const { signOut } = useClerk();
  return {
    ready: isLoaded,
    signedIn: Boolean(isSignedIn),
    email: user?.primaryEmailAddress?.emailAddress ?? null,
    firstName: user?.firstName ?? null,
    hasPassword: user?.passwordEnabled ?? false,
    signOut: async () => { await signOut(); choosePerson(null); },
    close: async () => { try { await user?.delete(); } finally { await signOut().catch(() => undefined); choosePerson(null); } },
    changePassword: async (current, next) => { await user?.updatePassword({ currentPassword: user.passwordEnabled ? current : undefined, newPassword: next, signOutOfOtherSessions: true }); },
  };
}

// Built-in accounts, used when Clerk is not configured.
let local: { ready: boolean; email: string | null } = { ready: false, email: null };
const listeners = new Set<() => void>();
const publish = (next: typeof local) => { local = next; listeners.forEach((listener) => listener()); };
let restoring = false;

async function restore() {
  if (!(await api.readToken())) return publish({ ready: true, email: null });
  try {
    publish({ ready: true, email: (await api.me()).email });
  } catch (error) {
    // Only a rejected token signs you out. Being offline does not.
    const rejected = (error as { status?: number }).status === 401;
    if (rejected) await api.clearToken();
    publish({ ready: true, email: rejected ? null : '' });
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (!restoring) { restoring = true; void restore(); }
  return () => { listeners.delete(listener); };
}

export const localAuth = {
  async signIn(email: string, password: string) { const result = await api.login(email, password); await api.saveToken(result.access_token); publish({ ready: true, email: result.user.email ?? '' }); },
  async signUp(name: string, email: string, password: string) { const result = await api.register(name, email, password); await api.saveToken(result.access_token); publish({ ready: true, email: result.user.email ?? '' }); },
};

function useLocalSession(): Session {
  const state = useSyncExternalStore(subscribe, () => local, () => local);
  const forget = async () => { await api.clearToken(); choosePerson(null); publish({ ready: true, email: null }); };
  return {
    ready: state.ready,
    signedIn: state.email !== null,
    email: state.email,
    firstName: null,
    hasPassword: true,
    signOut: async () => { await api.logout().catch(() => undefined); await forget(); },
    close: forget,
    changePassword: (current, next) => api.changePassword(current, next),
  };
}

export const useSession = clerkEnabled ? useClerkSession : useLocalSession;
