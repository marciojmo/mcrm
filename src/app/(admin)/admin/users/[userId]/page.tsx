import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { AdminPage } from '@/components/layouts/AdminPage';
import { AccountSection } from '@/components/features/admin/AccountSection';
import { AgentTokenList } from '@/components/features/agents/AgentTokenList';
import { listAgentTokens } from '@/services/agentTokenService';
import { getAccountUser } from '@/services/accountUserService';
import { requireAdmin } from '@/services/sessionService';
import { revokeUserAgentToken } from '../actions';
import UsersLoading from '../loading';

async function Details({
  params,
}: {
  params: PageProps<'/admin/users/[userId]'>['params'];
}) {
  const { userId } = await params;
  const { user } = await requireAdmin();
  const account = await getAccountUser(userId);
  if (!account) notFound();
  const tokens = await listAgentTokens(account.id);
  return (
    <AdminPage
      title={account.name}
      parent={{ label: 'Usuários', href: '/admin/users' }}
    >
      <AccountSection
        account={account}
        isCurrentUser={account.id === user.id}
      />
      <AgentTokenList
        tokens={tokens}
        now={new Date().toISOString()}
        revokeToken={revokeUserAgentToken.bind(null, account.id)}
      />
    </AdminPage>
  );
}

export default function UserDetailsPage({
  params,
}: PageProps<'/admin/users/[userId]'>) {
  return (
    <Suspense fallback={<UsersLoading />}>
      <Details params={params} />
    </Suspense>
  );
}
