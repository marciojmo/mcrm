import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  addChecklist,
  addChecklistItem,
  deleteChecklist,
  deleteChecklistItem,
  setChecklistItemDone,
} from '@/app/(app)/dashboard/checklistActions';
import {
  addLinkAttachment,
  deleteAttachment,
  toggleTaskLabel,
  toggleTaskMember,
} from '@/app/(app)/dashboard/taskActions';
import { getActiveTask } from '@/services/taskReadService';
import { type AgentUser, resolveTaskId, runTool, taskRef } from './toolRunner';

const DESTRUCTIVE = { destructiveHint: true };

async function setTaskLabel(ref: string, labelId: string, isApplied: boolean) {
  const taskId = await resolveTaskId(ref);
  const { labels } = await getActiveTask(taskId);
  if (labels.some(({ id }) => id === labelId) !== isApplied)
    await toggleTaskLabel(taskId, labelId);
  return getActiveTask(taskId);
}

async function setTaskMember(ref: string, userId: string, isMember: boolean) {
  const taskId = await resolveTaskId(ref);
  const { members } = await getActiveTask(taskId);
  if (members.some(({ id }) => id === userId) !== isMember)
    await toggleTaskMember(taskId, userId);
  return getActiveTask(taskId);
}

export function registerDetailTools(server: McpServer, user: AgentUser) {
  server.registerTool(
    'add_checklist',
    {
      description: 'Add a checklist to a task. Returns its id.',
      inputSchema: { task: taskRef, title: z.string() },
    },
    ({ task, title }) =>
      runTool(user, async () => ({
        checklistId: await addChecklist(await resolveTaskId(task), title),
      }))
  );

  server.registerTool(
    'delete_checklist',
    {
      description: 'Delete a checklist and its items.',
      inputSchema: { checklistId: z.string() },
      annotations: DESTRUCTIVE,
    },
    ({ checklistId }) => runTool(user, () => deleteChecklist(checklistId))
  );

  server.registerTool(
    'add_checklist_item',
    {
      description: 'Add an item to the end of a checklist. Returns its id.',
      inputSchema: { checklistId: z.string(), text: z.string() },
    },
    ({ checklistId, text }) =>
      runTool(user, async () => ({
        itemId: await addChecklistItem(checklistId, text),
      }))
  );

  server.registerTool(
    'set_checklist_item_done',
    {
      description: 'Check or uncheck a checklist item.',
      inputSchema: { itemId: z.string(), isDone: z.boolean() },
    },
    ({ itemId, isDone }) =>
      runTool(user, () => setChecklistItemDone(itemId, isDone))
  );

  server.registerTool(
    'delete_checklist_item',
    {
      description: 'Delete a checklist item.',
      inputSchema: { itemId: z.string() },
      annotations: DESTRUCTIVE,
    },
    ({ itemId }) => runTool(user, () => deleteChecklistItem(itemId))
  );

  server.registerTool(
    'set_task_label',
    {
      description:
        'Apply or remove a board label on a task. Labels are listed by get_board.',
      inputSchema: {
        task: taskRef,
        labelId: z.string(),
        isApplied: z.boolean(),
      },
    },
    ({ task, labelId, isApplied }) =>
      runTool(user, () => setTaskLabel(task, labelId, isApplied))
  );

  server.registerTool(
    'set_task_member',
    {
      description:
        'Assign or unassign a board member to a task. Members are listed by get_board.',
      inputSchema: { task: taskRef, userId: z.string(), isMember: z.boolean() },
    },
    ({ task, userId, isMember }) =>
      runTool(user, () => setTaskMember(task, userId, isMember))
  );

  server.registerTool(
    'add_link_attachment',
    {
      description: 'Attach a link (http or https) to a task. Returns its id.',
      inputSchema: {
        task: taskRef,
        url: z.string(),
        name: z.string().default('').describe('Defaults to the url'),
      },
    },
    ({ task, url, name }) =>
      runTool(user, async () => ({
        attachmentId: await addLinkAttachment(
          await resolveTaskId(task),
          url,
          name
        ),
      }))
  );

  server.registerTool(
    'delete_attachment',
    {
      description: 'Delete an attachment from a task.',
      inputSchema: { attachmentId: z.string() },
      annotations: DESTRUCTIVE,
    },
    ({ attachmentId }) => runTool(user, () => deleteAttachment(attachmentId))
  );
}
