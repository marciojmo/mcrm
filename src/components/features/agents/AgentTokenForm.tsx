'use client';

import { useState } from 'react';
import { createAgentToken } from '@/app/(app)/agents/actions';
import { CopyableCode } from '@/components/features/agents/CopyableCode';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import {
  AGENT_TOKEN_EXPIRATION_OPTIONS,
  DEFAULT_AGENT_TOKEN_EXPIRATION_DAYS,
  MAX_AGENT_TOKEN_NAME_LENGTH,
} from '@/constants/agentToken';
import { ROLE_SELECT_CLASS } from '@/constants/userRole';
import { useSafeTransition } from '@/hooks/useSafeTransition';

const NO_EXPIRATION = 'never';

export function AgentTokenForm() {
  const [name, setName] = useState('');
  const [expiration, setExpiration] = useState(
    String(DEFAULT_AGENT_TOKEN_EXPIRATION_DAYS)
  );
  const [createdToken, setCreatedToken] = useState<string | null>(null);
  const { isPending, runAction } = useSafeTransition();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const expiresInDays =
      expiration === NO_EXPIRATION ? null : Number(expiration);
    await runAction(
      async () => {
        setCreatedToken(await createAgentToken(name, expiresInDays));
        setName('');
      },
      { errorMessage: 'Não foi possível criar o token. Tente novamente.' }
    );
  }

  return (
    <section className="flex max-w-3xl flex-col gap-3">
      <h2 className="text-base font-semibold">Novo token</h2>
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="agent-token-name" className="text-sm font-medium">
            Nome
          </label>
          <Input
            id="agent-token-name"
            required
            placeholder="Ex.: Claude Code no notebook"
            maxLength={MAX_AGENT_TOKEN_NAME_LENGTH}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="agent-token-expiration"
            className="text-sm font-medium"
          >
            Expira em
          </label>
          <select
            id="agent-token-expiration"
            className={ROLE_SELECT_CLASS}
            value={expiration}
            onChange={(event) => setExpiration(event.target.value)}
          >
            {AGENT_TOKEN_EXPIRATION_OPTIONS.map((option) => (
              <option
                key={option.label}
                value={option.days === null ? NO_EXPIRATION : option.days}
              >
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <Button type="submit" disabled={isPending || !name.trim()}>
            Criar token
          </Button>
        </div>
      </form>
      {createdToken && (
        <div
          role="status"
          className="flex flex-col gap-2 rounded-lg border p-3 text-sm"
        >
          <p className="font-medium">
            Copie o token agora. Ele não será exibido novamente.
          </p>
          <CopyableCode value={createdToken} />
        </div>
      )}
    </section>
  );
}
