'use server';

import { revalidatePath } from 'next/cache';
import {
  createAgentToken as createAgentTokenRecord,
  revokeAgentToken as revokeAgentTokenRecord,
} from '@/services/agentTokenService';
import { requireSession } from '@/services/sessionService';

export async function connectAgent() {
  const { user } = await requireSession();
  const connection = await createAgentTokenRecord(user.id);
  revalidatePath('/agents');
  return connection;
}

export async function revokeAgentToken(tokenId: string) {
  const { user } = await requireSession();
  await revokeAgentTokenRecord(tokenId, user.id);
  revalidatePath('/agents');
}
