'use server';

import { revalidatePath } from 'next/cache';
import {
  AGENT_TOKEN_EXPIRATION_OPTIONS,
  MAX_AGENT_TOKEN_NAME_LENGTH,
} from '@/constants/agentToken';
import {
  createAgentToken as createAgentTokenRecord,
  revokeAgentToken as revokeAgentTokenRecord,
} from '@/services/agentTokenService';
import { requireSession } from '@/services/sessionService';

function cleanName(value: string) {
  const name = typeof value === 'string' ? value.trim() : '';
  if (!name || name.length > MAX_AGENT_TOKEN_NAME_LENGTH)
    throw new Error('Invalid name');
  return name;
}

function cleanExpiresInDays(value: number | null) {
  if (!AGENT_TOKEN_EXPIRATION_OPTIONS.some((option) => option.days === value))
    throw new Error('Invalid expiration');
  return value;
}

export async function createAgentToken(
  name: string,
  expiresInDays: number | null
) {
  const { user } = await requireSession();
  const token = await createAgentTokenRecord(
    user.id,
    cleanName(name),
    cleanExpiresInDays(expiresInDays)
  );
  revalidatePath('/agents');
  return token;
}

export async function revokeAgentToken(tokenId: string) {
  const { user } = await requireSession();
  await revokeAgentTokenRecord(tokenId, user.id);
  revalidatePath('/agents');
}
