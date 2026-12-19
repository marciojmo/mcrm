import type { CallToolResult } from '@modelcontextprotocol/sdk/types.js';
import { z } from 'zod';
import { findTaskReferences } from '@/services/boardService';
import { requireSession, runAsUser } from '@/services/sessionService';

export type AgentUser = Parameters<typeof runAsUser>[0];

const TASK_IDENTIFIER = /^[A-Z]{4}-\d{1,9}$/;

export const taskRef = z
  .string()
  .trim()
  .min(1)
  .describe('Task id or identifier such as ABCD-12');

export async function resolveTaskId(ref: string) {
  const identifier = ref.toUpperCase();
  if (!TASK_IDENTIFIER.test(identifier)) return ref;
  const { user } = await requireSession();
  const [reference] = await findTaskReferences(user.id, [identifier]);
  if (!reference) throw new Error('Task not found');
  return reference.taskId;
}

export async function runTool(
  user: AgentUser,
  operation: () => Promise<unknown>
): Promise<CallToolResult> {
  try {
    const result = (await runAsUser(user, operation)) ?? { ok: true };
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    };
  } catch (error) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text:
            error instanceof Error && error.constructor === Error
              ? error.message
              : 'Request failed',
        },
      ],
    };
  }
}
