import { LabelFilter } from '@/components/features/board/LabelFilter';
import { MemberFilter } from '@/components/features/board/MemberFilter';
import { cn } from '@/lib/utils';
import type { BoardLabel, BoardUser } from '@/types/board';

interface BoardFiltersProps {
  users: BoardUser[];
  currentUserId: string;
  selectedMemberIds: string[];
  onChangeMembers: (userIds: string[]) => void;
  labels: BoardLabel[];
  selectedLabel: BoardLabel | null;
  onSelectLabel: (labelId: string | null) => void;
  isDragPaused: boolean;
  hasBackground: boolean;
}

export function BoardFilters({
  users,
  currentUserId,
  selectedMemberIds,
  onChangeMembers,
  labels,
  selectedLabel,
  onSelectLabel,
  isDragPaused,
  hasBackground,
}: BoardFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2 px-4 pt-3">
      <div
        className={cn(
          'flex items-center gap-2',
          hasBackground && 'rounded-lg bg-background p-1'
        )}
      >
        <MemberFilter
          users={users}
          currentUserId={currentUserId}
          selectedIds={selectedMemberIds}
          onChange={onChangeMembers}
        />
        <LabelFilter
          labels={labels}
          selectedLabel={selectedLabel}
          onSelect={onSelectLabel}
        />
      </div>
      <p
        role="status"
        className={cn(
          'text-xs text-muted-foreground',
          hasBackground && isDragPaused && 'rounded-lg bg-background px-2 py-1'
        )}
      >
        {isDragPaused && 'Reordenar está pausado enquanto há filtro ativo'}
      </p>
    </div>
  );
}
