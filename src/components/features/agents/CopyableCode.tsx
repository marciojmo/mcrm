import { CopyButton } from '@/components/features/agents/CopyButton';

interface CopyableCodeProps {
  value: string;
}

export function CopyableCode({ value }: CopyableCodeProps) {
  return (
    <div className="flex items-start gap-2">
      <pre className="min-w-0 flex-1 overflow-x-auto rounded-lg bg-muted px-3 py-2 font-mono text-xs whitespace-pre">
        {value}
      </pre>
      <CopyButton value={value} />
    </div>
  );
}
