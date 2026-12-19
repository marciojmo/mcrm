import { createHash, randomBytes } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import type { AgentTokenSummary } from '@/types/agentToken';

const TOKEN_PREFIX = 'ob_';
const DAY_MS = 24 * 60 * 60 * 1000;

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function createAgentToken(
  userId: string,
  name: string,
  expiresInDays: number | null
) {
  const token = TOKEN_PREFIX + randomBytes(32).toString('base64url');
  await prisma.agentToken.create({
    data: {
      userId,
      name,
      tokenHash: hashToken(token),
      expiresAt: expiresInDays
        ? new Date(Date.now() + expiresInDays * DAY_MS)
        : null,
    },
  });
  return token;
}

export async function listAgentTokens(
  userId: string
): Promise<AgentTokenSummary[]> {
  const tokens = await prisma.agentToken.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      createdAt: true,
      expiresAt: true,
      lastUsedAt: true,
    },
  });
  return tokens.map((token) => ({
    id: token.id,
    name: token.name,
    createdAt: token.createdAt.toISOString(),
    expiresAt: token.expiresAt?.toISOString() ?? null,
    lastUsedAt: token.lastUsedAt?.toISOString() ?? null,
  }));
}

export async function revokeAgentToken(tokenId: string, userId: string) {
  const { count } = await prisma.agentToken.deleteMany({
    where: { id: tokenId, userId },
  });
  if (count === 0) throw new Error('Token not found');
}

export async function findAgentTokenUser(token: string) {
  if (!token.startsWith(TOKEN_PREFIX)) return null;
  const agentToken = await prisma.agentToken.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { id: true, expiresAt: true, user: true },
  });
  if (!agentToken || agentToken.user.banned) return null;
  if (agentToken.expiresAt && agentToken.expiresAt <= new Date()) return null;
  await prisma.agentToken.update({
    where: { id: agentToken.id },
    data: { lastUsedAt: new Date() },
  });
  return agentToken.user;
}
