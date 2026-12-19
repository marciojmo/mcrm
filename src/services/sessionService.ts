import { AsyncLocalStorage } from 'node:async_hooks';
import { headers } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { auth } from '@/lib/auth';

type AuthSession = NonNullable<Awaited<ReturnType<typeof auth.api.getSession>>>;

interface AppSession {
  user: AuthSession['user'];
}

const agentSession = new AsyncLocalStorage<AppSession>();

export function runAsUser<T>(user: AppSession['user'], callback: () => T) {
  return agentSession.run({ user }, callback);
}

export async function getSession(): Promise<AppSession | null> {
  return (
    agentSession.getStore() ?? auth.api.getSession({ headers: await headers() })
  );
}

export async function requireSession() {
  const session = await getSession();
  if (!session) redirect('/');
  return session;
}

export function isAdminUser(user: { role?: string | null }) {
  return user.role === 'admin';
}

export async function requireAdmin() {
  const session = await requireSession();
  if (!isAdminUser(session.user)) notFound();
  return session;
}
