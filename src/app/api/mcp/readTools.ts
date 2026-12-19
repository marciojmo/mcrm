import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { markMentionSeen } from '@/app/(app)/home/actions';
import { getTaskExtras } from '@/app/(app)/dashboard/taskActions';
import { env } from '@/config/env';
import { getToday } from '@/lib/appTime';
import { assertTaskAccess } from '@/services/boardAccessService';
import {
  getBoard,
  listBoardMembers,
  listBoards,
} from '@/services/boardService';
import { getHomeOverview } from '@/services/homeService';
import { listLabels } from '@/services/labelService';
import { listPanels } from '@/services/panelService';
import { getActiveTask } from '@/services/taskReadService';
import { listUsers } from '@/services/userService';
import { type AgentUser, resolveTaskId, runTool, taskRef } from './toolRunner';

const READ_ONLY = { readOnlyHint: true };

async function readBoard(boardId: string, userId: string) {
  const board = await getBoard(boardId, userId);
  if (!board) throw new Error('Board not found');
  const [panels, members, labels] = await Promise.all([
    listPanels(boardId),
    listBoardMembers(boardId),
    listLabels(boardId),
  ]);
  return {
    id: board.id,
    name: board.name,
    ownerId: board.ownerId,
    url: `${env.BETTER_AUTH_URL}/dashboard/${board.id}`,
    members: members.map(({ id, name }) => ({ id, name })),
    labels,
    panels: panels.map((panel) => ({
      id: panel.id,
      name: panel.name,
      tasks: panel.tasks.map((task) => ({
        id: task.id,
        identifier: task.identifier,
        title: task.title,
        dueDate: task.dueDate,
        isCompleted: task.isCompleted,
        labelIds: task.labelIds,
        memberIds: task.memberIds,
        checklist: `${task.checklistDone}/${task.checklistTotal}`,
        commentCount: task.commentCount,
        attachmentCount: task.attachmentCount,
      })),
    })),
  };
}

async function readTask(ref: string, userId: string) {
  const taskId = await resolveTaskId(ref);
  await assertTaskAccess(userId, taskId);
  const [task, extras] = await Promise.all([
    getActiveTask(taskId),
    getTaskExtras(taskId),
  ]);
  return {
    ...task,
    url: `${env.BETTER_AUTH_URL}/dashboard/${task.board.id}?task=${task.id}`,
    checklists: extras.checklists,
    comments: extras.comments.map((comment) => ({
      id: comment.id,
      author: { id: comment.author.id, name: comment.author.name },
      body: comment.body,
      createdAt: comment.createdAt,
    })),
    attachments: extras.attachments.map(({ id, name, url, createdAt }) => ({
      id,
      name,
      url,
      createdAt,
    })),
  };
}

export function registerReadTools(server: McpServer, user: AgentUser) {
  server.registerTool(
    'whoami',
    {
      description: 'Return the user this agent acts on behalf of.',
      annotations: READ_ONLY,
    },
    () =>
      runTool(user, async () => ({
        id: user.id,
        name: user.name,
        email: user.email,
      }))
  );

  server.registerTool(
    'list_boards',
    {
      description: 'List the active boards the user owns or is a member of.',
      annotations: READ_ONLY,
    },
    () => runTool(user, () => listBoards(user.id))
  );

  server.registerTool(
    'get_board',
    {
      description:
        'Read a board: members, labels and its panels (columns) with their tasks in order.',
      inputSchema: { boardId: z.string() },
      annotations: READ_ONLY,
    },
    ({ boardId }) => runTool(user, () => readBoard(boardId, user.id))
  );

  server.registerTool(
    'get_task',
    {
      description:
        'Read a task in full: description, due date, labels, members, checklists, comments and attachments.',
      inputSchema: { task: taskRef },
      annotations: READ_ONLY,
    },
    ({ task }) => runTool(user, () => readTask(task, user.id))
  );

  server.registerTool(
    'list_users',
    {
      description:
        'List active users, to add them as board members, task members or comment mentions.',
      annotations: READ_ONLY,
    },
    () => runTool(user, listUsers)
  );

  server.registerTool(
    'get_my_work',
    {
      description:
        "The user's home: task stats, upcoming deadlines of tasks assigned to them and comments mentioning them.",
      inputSchema: {
        view: z
          .enum(['overview', 'notifications', 'deadlines'])
          .default('overview')
          .describe(
            'overview is a summary; notifications lists all mentions; deadlines lists all due dates'
          ),
      },
      annotations: READ_ONLY,
    },
    ({ view }) =>
      runTool(user, () =>
        getHomeOverview(user.id, user.name, getToday(env.APP_TIME_ZONE), view)
      )
  );

  server.registerTool(
    'mark_mention_seen',
    {
      description: 'Mark a comment that mentions the user as seen.',
      inputSchema: { commentId: z.string() },
    },
    ({ commentId }) => runTool(user, () => markMentionSeen(commentId))
  );
}
