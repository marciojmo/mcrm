'use client';

import { CopyIcon } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

interface CopyButtonProps {
  value: string;
  label?: string;
}

export function CopyButton({ value, label = 'Copiar' }: CopyButtonProps) {
  const toast = useToast();

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      toast.add({ title: 'Copiado!' });
    } catch {
      toast.add({ title: 'Não foi possível copiar.' });
    }
  }

  return (
    <Button variant="outline" size="sm" onClick={copy}>
      <CopyIcon aria-hidden />
      {label}
    </Button>
  );
}
