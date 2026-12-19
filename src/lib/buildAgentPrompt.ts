import { formatShortDate } from '@/lib/formatShortDate';

const SERVER_NAME = 'open-board';

interface AgentPromptInput {
  appName: string;
  mcpUrl: string;
  token: string;
  expiresAt: string | null;
}

export function buildAgentPrompt({
  appName,
  mcpUrl,
  token,
  expiresAt,
}: AgentPromptInput) {
  const header = `Authorization: Bearer ${token}`;
  const jsonConfig = JSON.stringify(
    {
      mcpServers: {
        [SERVER_NAME]: {
          type: 'http',
          url: mcpUrl,
          headers: { Authorization: `Bearer ${token}` },
        },
      },
    },
    null,
    2
  );
  return `Quero conectar você ao ${appName}, o quadro de tarefas que eu uso, para que você possa ler e organizar minhas tarefas por mim. Faça a configuração e depois teste a conexão.

Dados da conexão (servidor MCP remoto):
- Nome: ${SERVER_NAME}
- Endereço: ${mcpUrl}
- Transporte: HTTP (Streamable HTTP)
- Cabeçalho: ${header}

Como conectar:
- Se você é o Claude Code, rode no terminal:
  claude mcp add --transport http ${SERVER_NAME} ${mcpUrl} --header "${header}"
- Se você é o Codex, adicione ao arquivo ~/.codex/config.toml:
[mcp_servers.${SERVER_NAME}]
url = "${mcpUrl}"

[mcp_servers.${SERVER_NAME}.http_headers]
Authorization = "Bearer ${token}"
- Se você usa um arquivo de configuração de servidores MCP (Cursor, VS Code, Windsurf e outros), adicione o trecho abaixo, adaptando ao formato do seu aplicativo:
${jsonConfig}
- Se você não consegue mudar a própria configuração (por exemplo, por estar num ambiente protegido), não tente testar por conta própria com curl ou outros comandos. Em vez disso, me explique passo a passo, em linguagem simples, onde colar esses dados no aplicativo que estou usando, já com o trecho completo pronto para eu copiar.

Como testar: depois de conectar (talvez seja preciso reiniciar o aplicativo ou abrir uma nova conversa), use as ferramentas do servidor, e não comandos de terminal: chame "whoami" e depois "list_boards" do servidor ${SERVER_NAME}. Me responda com o meu nome e os quadros que você consegue ver. Se der erro, me mostre a mensagem exata.

Este código de acesso funciona como uma senha da minha conta: não o compartilhe com ninguém e só o inclua no trecho de configuração que eu precisar colar.${expiresAt ? ` Ele vale até ${formatShortDate(expiresAt)}.` : ''}`;
}
