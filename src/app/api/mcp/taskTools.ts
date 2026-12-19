import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  archiveTask,
  createTask,
  duplicateTask,
  moveTask,
  setTaskCompleted,
  toggleTaskFollower,
  updateTask,
} from '@/app/(app)/dashboard/actions';
import {
  addComment,
  deleteComment,
  updateComment,
} from '@/app/(app)/dashboard/taskActions';
import { getActiveTask } from '@/services/taskReadService';
import { type AgentUser, resolveTaskId, runTool, taskRef } from './toolRunner';

const dueDate = z
  .string()
  .nullable()
  .optional()
  .describe('YYYY-MM-DD; null clears it; omit to keep it');
const description = z
  .string()
  .nullable()
  .optional()
  .describe('Plain text; null clears it; omit to keep it');
const mentionedUserIds = z
  .array(z.string())
  .default([])
  .describe(
    'Ids of users mentioned in the body; write them as @Name in the body too'
  );

async function editTask(
  ref: string,
  changes: {
    title?: string;
    description?: string | null;
    dueDate?: string | null;
  }
) {
  const taskId = await resolveTaskId(ref);
  const current = await getActiveTask(taskId);
  await updateTask(taskId, {
    title: changes.title ?? current.title,
    description:
      changes.description === undefined
        ? current.description
        : changes.description,
    dueDate: changes.dueDate === undefined ? current.dueDate : changes.dueDate,
  });
  return getActiveTask(taskId);
}

async function setFollowing(ref: string, userId: string, isFollowing: boolean) {
  const taskId = await resolveTaskId(ref);
  const { followerIds } = await getActiveTask(taskId);
  if (followerIds.includes(userId) !== isFollowing)
    await toggleTaskFollower(taskId);
}

export function registerTaskTools(server: McpServer, user: AgentUser) {
  server.registerTool(
    'create_task',
    {
      description: 'Create a task at the end of a panel.',
      inputSchema: {
        panelId: z.string(),
        title: z.string(),
        description,
        dueDate,
      },
    },
    ({ panelId, title, ...details }) =>
      runTool(user, async () => {
        const taskId = await createTask(panelId, title);
        return editTask(taskId, details);
      })
  );

  server.registerTool(
    'update_task',
    {
      description: 'Change the title, description or due date of a task.',
      inputSchema: {
        task: taskRef,
        title: z.string().optional(),
        description,
        dueDate,
      },
    },
    ({ task, ...changes }) => runTool(user, () => editTask(task, changes))
  );

  server.registerTool(
    'move_task',
    {
      description:
        'Move a task to a panel of the same board, at a position (0 is the top). Without position it goes to the end.',
      inputSchema: {
        task: taskRef,
        panelId: z.string(),
        position: z.number().int().min(0).optional(),
      },
    },
    ({ task, panelId, position }) =>
      runTool(user, async () => {
        const taskId = await resolveTaskId(task);
        await moveTask(taskId, panelId, position ?? Number.MAX_SAFE_INTEGER);
        return getActiveTask(taskId);
      })
  );

  server.registerTool(
    'set_task_completed',
    {
      description: 'Mark a task as completed or reopen it.',
      inputSchema: { task: taskRef, isCompleted: z.boolean() },
    },
    ({ task, isCompleted }) =>
      runTool(user, async () =>
        setTaskCompleted(await resolveTaskId(task), isCompleted)
      )
  );

  server.registerTool(
    'archive_task',
    {
      description: 'Archive a task. It disappears from the board.',
      inputSchema: { task: taskRef },
      annotations: { destructiveHint: true },
    },
    ({ task }) =>
      runTool(user, async () => archiveTask(await resolveTaskId(task)))
  );

  server.registerTool(
    'duplicate_task',
    {
      description:
        'Copy a task with its labels, members and checklists to the end of the same panel.',
      inputSchema: { task: taskRef },
    },
    ({ task }) =>
      runTool(user, async () =>
        getActiveTask(await duplicateTask(await resolveTaskId(task)))
      )
  );

  server.registerTool(
    'set_task_following',
    {
      description: 'Follow or unfollow a task as the user.',
      inputSchema: { task: taskRef, isFollowing: z.boolean() },
    },
    ({ task, isFollowing }) =>
      runTool(user, () => setFollowing(task, user.id, isFollowing))
  );

  server.registerTool(
    'add_comment',
    {
      description: 'Comment on a task as the user.',
      inputSchema: { task: taskRef, body: z.string(), mentionedUserIds },
    },
    ({ task, body, mentionedUserIds }) =>
      runTool(user, async () => ({
        commentId: await addComment(
          await resolveTaskId(task),
          body,
          mentionedUserIds
        ),
      }))
  );

  server.registerTool(
    'update_comment',
    {
      description: 'Edit a comment the user wrote.',
      inputSchema: {
        commentId: z.string(),
        body: z.string(),
        mentionedUserIds,
      },
    },
    ({ commentId, body, mentionedUserIds }) =>
      runTool(user, () => updateComment(commentId, body, mentionedUserIds))
  );

  server.registerTool(
    'delete_comment',
    {
      description: 'Delete a comment the user wrote.',
      inputSchema: { commentId: z.string() },
      annotations: { destructiveHint: true },
    },
    ({ commentId }) => runTool(user, () => deleteComment(commentId))
  );
}
