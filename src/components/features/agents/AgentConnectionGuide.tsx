import { CopyableCode } from '@/components/features/agents/CopyableCode';

interface AgentConnectionGuideProps {
  mcpUrl: string;
}

export function AgentConnectionGuide({ mcpUrl }: AgentConnectionGuideProps) {
  const claudeCommand = `claude mcp add --transport http open-board ${mcpUrl} --header "Authorization: Bearer <SEU_TOKEN>"`;
  const jsonConfig = JSON.stringify(
    {
      mcpServers: {
        'open-board': {
          type: 'http',
          url: mcpUrl,
          headers: { Authorization: 'Bearer <SEU_TOKEN>' },
        },
      },
    },
    null,
    2
  );

  return (
    <section className="flex max-w-3xl flex-col gap-3">
      <h2 className="text-base font-semibold">Como conectar</h2>
      <p className="text-sm text-muted-foreground">
        Endereço do servidor MCP (HTTP). Crie um token abaixo e envie-o no
        cabeçalho <code>Authorization</code>.
      </p>
      <CopyableCode value={mcpUrl} />
      <h3 className="text-sm font-medium">Claude Code</h3>
      <CopyableCode value={claudeCommand} />
      <h3 className="text-sm font-medium">Outros clientes (JSON)</h3>
      <CopyableCode value={jsonConfig} />
    </section>
  );
}
