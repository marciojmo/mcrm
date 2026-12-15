import { UsersIcon, XIcon } from 'lucide-react';
import { UserAvatar } from '@/components/features/board/UserAvatar';
import { Button } from '@/components/ui/Button';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from '@/components/ui/DropdownMenu';
import type { BoardUser } from '@/types/board';

interface MemberFilterProps {
  users: BoardUser[];
  currentUserId: string;
  selectedIds: string[];
  onChange: (userIds: string[]) => void;
}

function getTriggerLabel(selectedUsers: BoardUser[], currentUserId: string) {
  if (selectedUsers.length === 0) return 'Todos os membros';
  if (selectedUsers.length > 1) return `${selectedUsers.length} membros`;
  const [user] = selectedUsers;
  return user.id === currentUserId ? 'Minhas tarefas' : user.name;
}

export function MemberFilter({
  users,
  currentUserId,
  selectedIds,
  onChange,
}: MemberFilterProps) {
  const sortedUsers = [...users].sort(
    (a, b) => Number(b.id === currentUserId) - Number(a.id === currentUserId)
  );
  const selectedUsers = sortedUsers.filter((user) =>
    selectedIds.includes(user.id)
  );

  function toggleUser(userId: string, isChecked: boolean) {
    onChange(
      isChecked
        ? [...selectedIds, userId]
        : selectedIds.filter((id) => id !== userId)
    );
  }

  return (
    <div className="flex items-center gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant={selectedUsers.length > 0 ? 'default' : 'outline'}
              size="sm"
            />
          }
        >
          <UsersIcon />
          {getTriggerLabel(selectedUsers, currentUserId)}
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-56">
          {sortedUsers.map((user) => (
            <DropdownMenuCheckboxItem
              key={user.id}
              checked={selectedIds.includes(user.id)}
              onCheckedChange={(isChecked) => toggleUser(user.id, isChecked)}
            >
              <UserAvatar user={user} isDecorative />
              <span className="truncate">
                {user.id === currentUserId ? `${user.name} (você)` : user.name}
              </span>
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      {selectedUsers.length > 0 && (
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Limpar filtro de membros"
          onClick={() => onChange([])}
        >
          <XIcon />
        </Button>
      )}
    </div>
  );
}
