'use client';

import { Button } from '@/components/ui/Button';

interface AgentsErrorProps {
  reset: () => void;
}

export default function AgentsError({ reset }: AgentsErrorProps) {
  return (
    <div className="flex flex-col items-start gap-3 p-8">
      <p>Não foi possível carregar os agentes de IA.</p>
      <Button onClick={reset}>Tentar novamente</Button>
    </div>
  );
}
