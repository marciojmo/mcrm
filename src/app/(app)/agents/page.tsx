import { Suspense } from 'react';
import { AgentTokenList } from '@/components/features/agents/AgentTokenList';
import { ConnectAgentPanel } from '@/components/features/agents/ConnectAgentPanel';
import { env } from '@/config/env';
import { listAgentTokens } from '@/services/agentTokenService';
import { getAppName } from '@/services/appSettingService';
import { requireSession } from '@/services/sessionService';
import { revokeAgentToken } from './actions';
import AgentsLoading from './loading';

async function Agents() {
  const { user } = await requireSession();
  const [tokens, appName] = await Promise.all([
    listAgentTokens(user.id),
    getAppName(),
  ]);
  return (
    <>
      <ConnectAgentPanel
        appName={appName}
        mcpUrl={`${env.BETTER_AUTH_URL}/api/mcp`}
      />
      <AgentTokenList
        tokens={tokens}
        now={new Date().toISOString()}
        revokeToken={revokeAgentToken}
      />
    </>
  );
}

export default function AgentsPage() {
  return (
    <div className="flex flex-col gap-8 overflow-y-auto p-6">
      <header className="flex max-w-3xl flex-col gap-2">
        <h1 className="text-lg font-semibold">Agentes</h1>
        <p className="text-sm text-muted-foreground">
          Conecte um assistente de IA (como Claude ou Cursor) para ele ler e
          organizar suas tarefas por você. Ele age em seu nome e só vê o que
          você vê.
        </p>
      </header>
      <Suspense fallback={<AgentsLoading />}>
        <Agents />
      </Suspense>
    </div>
  );
}
