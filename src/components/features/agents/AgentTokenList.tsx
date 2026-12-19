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
      errorMessage: 'Não foi possível revogar o acesso. Tente novamente.',
    });
    setRevokingId(null);
  }

  return (
    <section className="flex max-w-3xl flex-col gap-3">
      <h2 className="text-base font-semibold">Agentes conectados</h2>
      {tokens.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          Nenhum agente conectado.
        </p>
      ) : (
        <table className="w-full overflow-hidden rounded-lg border text-sm">
          <thead className="bg-muted/50 text-left text-xs text-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">Agente</th>
              <th className="px-3 py-2 font-medium">Acesso expira em</th>
              <th className="px-3 py-2">
                <span className="sr-only">Ações</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {tokens.map((token) => (
              <tr key={token.id}>
                <td className="px-3 py-2">
                  {token.name || (
                    <span className="text-muted-foreground">
                      Aguardando conexão
                    </span>
                  )}
                </td>
                <td className="px-3 py-2">
                  {formatExpiration(token.expiresAt, now)}
                </td>
                <td className="px-3 py-2 text-right">
                  <ConfirmDeleteButton
                    isPending={isPending && revokingId === token.id}
                    onConfirm={() => revoke(token.id)}
                  >
                    Revogar
                  </ConfirmDeleteButton>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
