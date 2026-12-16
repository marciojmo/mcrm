'use client';

import { useState } from 'react';
import { MailIcon } from 'lucide-react';
import {
  addBoardMember,
  addBoardMemberByEmail,
} from '@/app/(app)/dashboard/actions';
import { UserAvatar } from '@/components/features/board/UserAvatar';
import { Input } from '@/components/ui/Input';
import type { BoardUser } from '@/types/board';
import { useSafeTransition } from '@/hooks/useSafeTransition';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface AddBoardMemberSearchProps {
  boardId: string;
  candidates: BoardUser[];
}

export function AddBoardMemberSearch({
  boardId,
  candidates,
}: AddBoardMemberSearchProps) {
  const [query, setQuery] = useState('');
  const [notFoundEmail, setNotFoundEmail] = useState<string | null>(null);
  const { isPending, runAction } = useSafeTransition();
  const term = query.trim().toLowerCase();
  const isEmail = EMAIL_PATTERN.test(term);
  const matches = term
    ? candidates.filter((candidate) =>
        candidate.name.toLowerCase().includes(term)
      )
    : [];

  function addByEmail() {
    runAction(async () => {
      const { isNotFound } = await addBoardMemberByEmail(boardId, term);
      if (isNotFound) {
        setNotFoundEmail(term);
        return;
      }
      setQuery('');
    });
  }

  function add(userId: string) {
    runAction(async () => {
      await addBoardMember(boardId, userId);
      setQuery('');
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <Input
        value={query}
        placeholder="Buscar pelo nome ou adicionar pelo e-mail"
        aria-label="Buscar pelo nome ou adicionar pelo e-mail"
        disabled={isPending}
        onChange={(event) => {
          setQuery(event.target.value);
          setNotFoundEmail(null);
        }}
      />
      {notFoundEmail && (
        <p role="alert" className="text-sm text-destructive">
          Nenhum usuário ativo com o e-mail {notFoundEmail}.
        </p>
      )}
      {term && (
        <ul className="flex max-h-64 flex-col overflow-y-auto rounded-lg ring-1 ring-foreground/10">
          {isEmail && (
            <li>
              <button
                type="button"
                disabled={isPending}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm hover:bg-muted disabled:opacity-50"
                onClick={addByEmail}
              >
                <MailIcon className="size-4" aria-hidden />
                <span className="flex-1 truncate">Adicionar {term}</span>
              </button>
            </li>
          )}
          {!isEmail && matches.length === 0 && (
            <li className="px-2 py-1.5 text-sm text-muted-foreground">
              Nenhum usuário encontrado. Informe o e-mail exato para adicionar
              alguém de fora dos seus quadros.
            </li>
          )}
          {matches.map((candidate) => (
            <li key={candidate.id}>
              <button
                type="button"
                disabled={isPending}
                className="flex w-full items-center gap-2 px-2 py-1.5 text-left text-sm hover:bg-muted disabled:opacity-50"
                onClick={() => add(candidate.id)}
              >
                <UserAvatar user={candidate} isDecorative />
                <span className="flex-1 truncate">{candidate.name}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
