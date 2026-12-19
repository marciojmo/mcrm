import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import {
  addBoardMember,
  archivePanel,
  archivePanelTasks,
  createPanel,
  removeBoardMember,
  renameBoard,
  renamePanel,
  reorderPanels,
} from '@/app/(app)/dashboard/actions';
import {
  createLabel,
  deleteLabel,
  updateLabel,
} from '@/app/(app)/dashboard/taskActions';
import { LABEL_COLORS } from '@/constants/labelColors';
import { archiveBoard, createBoard } from '@/services/boardService';
import { type AgentUser, runTool } from './toolRunner';

const DESTRUCTIVE = { destructiveHint: true };
const OWNER_ONLY = 'Only the board owner can do this.';
const boardName = z.string().trim().min(1).max(200);
const labelColor = z.enum(LABEL_COLORS);

export function registerBoardTools(server: McpServer, user: AgentUser) {
  server.registerTool(
    'create_board',
    {
      description: 'Create a board owned by the user. Returns its id and key.',
      inputSchema: { name: boardName },
    },
    ({ name }) =>
      runTool(user, async () => {
        const { id, key } = await createBoard(name, user.id);
        revalidatePath('/dashboard', 'layout');
        return { boardId: id, key };
      })
  );

  server.registerTool(
    'rename_board',
    {
      description: 'Rename a board.',
      inputSchema: { boardId: z.string(), name: z.string() },
    },
    ({ boardId, name }) => runTool(user, () => renameBoard(boardId, name))
  );

  server.registerTool(
    'archive_board',
    {
      description: `Archive a board. ${OWNER_ONLY}`,
      inputSchema: { boardId: z.string() },
      annotations: DESTRUCTIVE,
    },
    ({ boardId }) =>
      runTool(user, async () => {
        await archiveBoard(boardId, user.id);
        revalidatePath('/dashboard', 'layout');
      })
  );

  server.registerTool(
    'add_board_member',
    {
      description: `Give a user access to a board. Users are listed by list_users. ${OWNER_ONLY}`,
      inputSchema: { boardId: z.string(), userId: z.string() },
    },
    ({ boardId, userId }) =>
      runTool(user, () => addBoardMember(boardId, userId))
  );

  server.registerTool(
    'remove_board_member',
    {
      description: `Remove a user's access to a board. ${OWNER_ONLY}`,
      inputSchema: { boardId: z.string(), userId: z.string() },
      annotations: DESTRUCTIVE,
    },
    ({ boardId, userId }) =>
      runTool(user, () => removeBoardMember(boardId, userId))
  );

  server.registerTool(
    'create_panel',
    {
      description: 'Add a panel (column) at the end of a board.',
      inputSchema: { boardId: z.string(), name: z.string() },
    },
    ({ boardId, name }) =>
      runTool(user, async () => ({
        panelId: await createPanel(boardId, name),
      }))
  );

  server.registerTool(
    'rename_panel',
    {
      description: 'Rename a panel.',
      inputSchema: { panelId: z.string(), name: z.string() },
    },
    ({ panelId, name }) => runTool(user, () => renamePanel(panelId, name))
  );

  server.registerTool(
    'reorder_panels',
    {
      description:
        'Set the order of the panels of a board. Pass every active panel id of the board in the new order.',
      inputSchema: { panelIds: z.array(z.string()).min(1) },
    },
    ({ panelIds }) => runTool(user, () => reorderPanels(panelIds))
  );

  server.registerTool(
    'archive_panel',
    {
      description: 'Archive a panel. It disappears from the board.',
      inputSchema: { panelId: z.string() },
      annotations: DESTRUCTIVE,
    },
    ({ panelId }) => runTool(user, () => archivePanel(panelId))
  );

  server.registerTool(
    'archive_panel_tasks',
    {
      description: 'Archive every task of a panel.',
      inputSchema: { panelId: z.string() },
      annotations: DESTRUCTIVE,
    },
    ({ panelId }) => runTool(user, () => archivePanelTasks(panelId))
  );

  server.registerTool(
    'create_label',
    {
      description: 'Create a board label. Returns its id.',
      inputSchema: { boardId: z.string(), name: z.string(), color: labelColor },
    },
    ({ boardId, name, color }) =>
      runTool(user, async () => ({
        labelId: await createLabel(boardId, name, color),
      }))
  );

  server.registerTool(
    'update_label',
    {
      description: 'Rename or recolor a board label.',
      inputSchema: { labelId: z.string(), name: z.string(), color: labelColor },
    },
    ({ labelId, name, color }) =>
      runTool(user, () => updateLabel(labelId, name, color))
  );

  server.registerTool(
    'delete_label',
    {
      description: 'Delete a board label and remove it from every task.',
      inputSchema: { labelId: z.string() },
      annotations: DESTRUCTIVE,
    },
    ({ labelId }) => runTool(user, () => deleteLabel(labelId))
  );
}
