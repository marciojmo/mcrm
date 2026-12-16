import { prisma } from '@/lib/prisma';
import { visibleTo } from '@/services/boardService';
import type { BoardUser } from '@/types/board';

export function sharesBoardWith(userId: string) {
  return {
    banned: false,
    OR: [
      { id: userId },
      { boards: { some: visibleTo(userId) } },
      { boardMemberships: { some: { board: visibleTo(userId) } } },
    ],
  };
}

export async function listConnectedUsers(userId: string): Promise<BoardUser[]> {
  return prisma.user.findMany({
    where: sharesBoardWith(userId),
    select: { id: true, name: true, image: true },
    orderBy: { name: 'asc' },
  });
}

export async function isConnectedUser(userId: string, otherUserId: string) {
  const count = await prisma.user.count({
    where: { id: otherUserId, ...sharesBoardWith(userId) },
  });
  return count > 0;
}

export async function findActiveUserIdByEmail(email: string) {
  const user = await prisma.user.findFirst({
    where: { email: { equals: email, mode: 'insensitive' }, banned: false },
    select: { id: true },
  });
  return user?.id ?? null;
}
