import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import { findAgentTokenUser } from '@/services/agentTokenService';
import { getAppName } from '@/services/appSettingService';
import { registerBoardTools } from './boardTools';
import { registerDetailTools } from './detailTools';
import { registerReadTools } from './readTools';
import { registerTaskTools } from './taskTools';

const INSTRUCTIONS =
  'Kanban board. Boards have panels (columns) holding tasks in order. Tasks are referred to by id or by identifier such as ABCD-12. Start with list_boards and get_board. Every action is done as the user who owns the token, with their permissions.';

function readBearerToken(request: Request) {
  return request.headers.get('authorization')?.match(/^Bearer\s+(\S+)$/i)?.[1];
}

async function handleMcpRequest(request: Request) {
  const token = readBearerToken(request);
  const user = token ? await findAgentTokenUser(token) : null;
  if (!user) {
    return Response.json(
      { error: 'Invalid or expired token' },
      { status: 401, headers: { 'WWW-Authenticate': 'Bearer' } }
    );
  }
  const server = new McpServer(
    { name: await getAppName(), version: '1.0.0' },
    { instructions: INSTRUCTIONS }
  );
  registerReadTools(server, user);
  registerTaskTools(server, user);
  registerDetailTools(server, user);
  registerBoardTools(server, user);
  const transport = new WebStandardStreamableHTTPServerTransport({
    enableJsonResponse: true,
  });
  await server.connect(transport);
  return transport.handleRequest(request);
}

export { handleMcpRequest as GET, handleMcpRequest as POST };
