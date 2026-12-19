import { Suspense } from 'react';
import { AgentConnectionGuide } from '@/components/features/agents/AgentConnectionGuide';
import { AgentTokenForm } from '@/components/features/agents/AgentTokenForm';
import { AgentTokenList } from '@/components/features/agents/AgentTokenList';
import { env } from '@/config/env';
import { listAgentTokens } from '@/services/agentTokenService';
import { requireSession } from '@/services/sessionService';
import { revokeAgentToken } from './actions';
import AgentsLoading from './loading';

async function Agents() {
  const { user } = await requireSession();
  const tokens = await listAgentTokens(user.id);
  return (
    <>
      <AgentConnectionGuide mcpUrl={`${env.BETTER_AUTH_URL}/api/mcp`} />
      <AgentTokenForm />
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
        <h1 className="text-lg font-semibold">Agentes de IA</h1>
        <p className="text-sm text-muted-foreground">
          Conecte seus próprios agentes de IA (Claude Code, Cursor e outros) ao
          board via MCP. O agente age em seu nome, com exatamente as mesmas
          permissões que você tem.
        </p>
      </header>
      <Suspense fallback={<AgentsLoading />}>
        <Agents />
      </Suspense>
    </div>
  );
}
