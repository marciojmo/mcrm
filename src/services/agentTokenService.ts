import { createHash, randomBytes } from 'node:crypto';
import { prisma } from '@/lib/prisma';
import type { AgentTokenSummary } from '@/types/agentToken';

const TOKEN_PREFIX = 'ob_';
const TOKEN_LIFETIME_DAYS = 90;
const DAY_MS = 24 * 60 * 60 * 1000;

function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function createAgentToken(userId: string) {
  const token = TOKEN_PREFIX + randomBytes(32).toString('base64url');
  const { expiresAt } = await prisma.agentToken.create({
    data: {
      userId,
      name: '',
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + TOKEN_LIFETIME_DAYS * DAY_MS),
    },
  });
  return { token, expiresAt: expiresAt?.toISOString() ?? null };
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

export async function findAgentTokenUser(token: string, agentName?: string) {
  if (!token.startsWith(TOKEN_PREFIX)) return null;
  const agentToken = await prisma.agentToken.findUnique({
    where: { tokenHash: hashToken(token) },
    select: { id: true, expiresAt: true, user: true },
  });
  if (!agentToken || agentToken.user.banned) return null;
  if (agentToken.expiresAt && agentToken.expiresAt <= new Date()) return null;
  await prisma.agentToken.update({
    where: { id: agentToken.id },
    data: { lastUsedAt: new Date(), ...(agentName && { name: agentName }) },
  });
  return agentToken.user;
}
