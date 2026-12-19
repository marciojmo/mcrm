'use client';

import { useState } from 'react';
import { PlusIcon } from 'lucide-react';
import { connectAgent } from '@/app/(app)/agents/actions';
import { CopyButton } from '@/components/features/agents/CopyButton';
import { Button } from '@/components/ui/Button';
import { useSafeTransition } from '@/hooks/useSafeTransition';
import { buildAgentPrompt } from '@/lib/buildAgentPrompt';

interface ConnectAgentPanelProps {
  appName: string;
  mcpUrl: string;
}

export function ConnectAgentPanel({ appName, mcpUrl }: ConnectAgentPanelProps) {
  const [prompt, setPrompt] = useState<string | null>(null);
  const { isPending, runAction } = useSafeTransition();

  async function connect() {
    await runAction(
      async () => {
        const { token, expiresAt } = await connectAgent();
        setPrompt(buildAgentPrompt({ appName, mcpUrl, token, expiresAt }));
      },
      { errorMessage: 'Não foi possível conectar. Tente novamente.' }
    );
  }

  return (
    <section className="flex max-w-3xl flex-col gap-3">
      <div>
        <Button onClick={connect} disabled={isPending}>
          <PlusIcon aria-hidden />
          Conectar novo agente
        </Button>
      </div>
      {prompt && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-lg border bg-card p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex flex-col gap-1">
              <p className="text-sm font-medium">
                Copie o texto abaixo e cole na conversa com o seu agente de IA.
              </p>
              <p className="text-xs text-muted-foreground">
                Ele explica ao agente como se conectar e como testar. Por
                segurança, este texto só aparece agora.
              </p>
            </div>
            <CopyButton value={prompt} label="Copiar instruções" />
          </div>
          <pre className="max-h-72 overflow-y-auto rounded-lg bg-muted px-3 py-2 font-mono text-xs whitespace-pre-wrap">
            {prompt}
          </pre>
        </div>
      )}
    </section>
  );
}
