'use client';

import { useState } from 'react';
import { ConfirmDeleteButton } from '@/components/ui/ConfirmDeleteButton';
import { useSafeTransition } from '@/hooks/useSafeTransition';
import { formatShortDate } from '@/lib/formatShortDate';
import type { AgentTokenSummary } from '@/types/agentToken';

interface AgentTokenListProps {
  tokens: AgentTokenSummary[];
  now: string;
  revokeToken: (tokenId: string) => Promise<void>;
}

function formatExpiration(expiresAt: string | null, now: string) {
  if (!expiresAt) return 'Sem expiração';
  if (expiresAt <= now) return 'Expirado';
  return formatShortDate(expiresAt);
}

export function AgentTokenList({
  tokens,
  now,
  revokeToken,
}: AgentTokenListProps) {
  const [revokingId, setRevokingId] = useState<string | null>(null);
  const { isPending, runAction } = useSafeTransition();

  async function revoke(tokenId: string) {
    setRevokingId(tokenId);
    await runAction(() => revokeToken(tokenId), {
      errorMessage: 'Não foi possível revogar o token. Tente novamente.',
    });
    setRevokingId(null);
  }

  return (
    <section className="flex max-w-3xl flex-col gap-3">
      <h2 className="text-base font-semibold">Tokens de agentes</h2>
      {tokens.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum token criado.</p>
      ) : (
        <ul className="flex flex-col divide-y rounded-lg border">
          {tokens.map((token) => (
            <li
              key={token.id}
              className="flex flex-wrap items-center justify-between gap-3 p-3"
            >
              <div className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-sm font-medium">
                  {token.name}
                </span>
                <dl className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
                  <div className="flex gap-1">
                    <dt>Criado:</dt>
                    <dd>{formatShortDate(token.createdAt)}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt>Expira:</dt>
                    <dd>{formatExpiration(token.expiresAt, now)}</dd>
                  </div>
                  <div className="flex gap-1">
                    <dt>Último uso:</dt>
                    <dd>
                      {token.lastUsedAt
                        ? formatShortDate(token.lastUsedAt)
                        : 'Nunca usado'}
                    </dd>
                  </div>
                </dl>
              </div>
              <ConfirmDeleteButton
                isPending={isPending && revokingId === token.id}
                onConfirm={() => revoke(token.id)}
              >
                Revogar
              </ConfirmDeleteButton>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
