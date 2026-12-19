import { prisma } from '@/lib/prisma';
import { formatTaskIdentifier } from '@/lib/taskIdentifier';

export async function getActiveTask(taskId: string) {
  const task = await prisma.task.findFirst({
    where: { id: taskId, archivedAt: null, panel: { archivedAt: null } },
    select: {
      id: true,
      number: true,
      title: true,
      description: true,
      dueDate: true,
      completedAt: true,
      panel: {
        select: {
          id: true,
          name: true,
          board: { select: { id: true, name: true, key: true } },
        },
      },
      labels: { select: { label: { select: { id: true, name: true } } } },
      members: { select: { user: { select: { id: true, name: true } } } },
      followers: { select: { userId: true } },
    },
  });
  if (!task) throw new Error('Task not found');
  const { board } = task.panel;
  return {
    id: task.id,
    identifier: formatTaskIdentifier(board.key, task.number),
    title: task.title,
    description: task.description,
    dueDate: task.dueDate?.toISOString().slice(0, 10) ?? null,
    isCompleted: task.completedAt !== null,
    board: { id: board.id, name: board.name },
    panel: { id: task.panel.id, name: task.panel.name },
    labels: task.labels.map(({ label }) => label),
    members: task.members.map(({ user }) => user),
    followerIds: task.followers.map(({ userId }) => userId),
  };
}
