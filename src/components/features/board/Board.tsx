'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { closestCorners, DndContext, DragOverlay } from '@dnd-kit/core';
import {
  horizontalListSortingStrategy,
  SortableContext,
} from '@dnd-kit/sortable';
import { createPanel } from '@/app/(app)/dashboard/actions';
import { BoardAutoRefresh } from '@/components/features/board/BoardAutoRefresh';
import { BoardFilters } from '@/components/features/board/BoardFilters';
import { BoardHeader } from '@/components/features/board/BoardHeader';
import { PanelColumn } from '@/components/features/board/PanelColumn';
import { TaskDialog } from '@/components/features/board/TaskDialog';
import { TaskCard } from '@/components/features/board/TaskCard';
import { AddTextForm } from '@/components/ui/AddTextForm';
import { getBoardBackgroundValue } from '@/constants/boardBackgrounds';
import {
  DRAG_ANNOUNCEMENTS,
  DRAG_INSTRUCTIONS,
  PAUSED_DRAG_INSTRUCTIONS,
} from '@/constants/dragAccessibility';
import { useBoardDrag } from '@/hooks/useBoardDrag';
import { filterBoardPanels } from '@/lib/filterBoardPanels';
import { cn } from '@/lib/utils';
import type { BoardLabel, BoardPanel, BoardUser } from '@/types/board';
import type { TaskReference } from '@/types/task';

interface BoardProps {
  boardId: string;
  boardName: string;
  background: string | null;
  canChangeBackground: boolean;
  panels: BoardPanel[];
  users: BoardUser[];
  labels: BoardLabel[];
  maxUploadBytes: number;
  currentUserId: string;
  initialTaskId: string | null;
  highlightCommentId: string | null;
}

export function Board({
  boardId,
  boardName,
  background,
  canChangeBackground,
  panels: serverPanels,
  users,
  labels,
  maxUploadBytes,
  currentUserId,
  initialTaskId,
  highlightCommentId,
}: BoardProps) {
  const [panels, setPanels] = useState(serverPanels);
  const [syncedPanels, setSyncedPanels] = useState(serverPanels);
  const router = useRouter();
  const { bfcacheId } = router;
  const [filterMemberIds, setFilterMemberIds] = useState<string[]>([]);
  const [filterLabelId, setFilterLabelId] = useState<string | null>(null);
  const [openTaskId, setOpenTaskId] = useState(initialTaskId);
  const [syncedBfcacheId, setSyncedBfcacheId] = useState(bfcacheId);
  if (bfcacheId !== syncedBfcacheId) {
    setSyncedBfcacheId(bfcacheId);
    setOpenTaskId(initialTaskId);
  }
  const openTask = panels
    .flatMap((panel) => panel.tasks)
    .find((task) => task.id === openTaskId);
  function openTaskReference(reference: TaskReference) {
    if (reference.boardId === boardId) {
      setOpenTaskId(reference.taskId);
      return;
    }
    router.push(`/dashboard/${reference.boardId}?task=${reference.taskId}`);
  }
  const isDragPaused = filterMemberIds.length > 0 || filterLabelId !== null;
  const {
    sensors,
    activeTask,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    handleDragCancel,
    isBusy,
  } = useBoardDrag(panels, setPanels, isDragPaused);
  if (serverPanels !== syncedPanels && !isBusy) {
    setSyncedPanels(serverPanels);
    setPanels(serverPanels);
  }

  const visiblePanels = filterBoardPanels(panels, {
    memberIds: filterMemberIds,
    labelId: filterLabelId,
  });
  const backgroundValue = getBoardBackgroundValue(background);
  const boardLabels = labels.filter((label) =>
    panels.some((panel) =>
      panel.tasks.some((task) => task.labelIds.includes(label.id))
    )
  );

  return (
    <DndContext
      id="board"
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
      accessibility={{
        announcements: DRAG_ANNOUNCEMENTS,
        screenReaderInstructions: isDragPaused
          ? PAUSED_DRAG_INSTRUCTIONS
          : DRAG_INSTRUCTIONS,
      }}
    >
      <BoardAutoRefresh />
      <div
        className="flex min-h-0 flex-1 flex-col"
        style={{ background: backgroundValue }}
      >
        <BoardHeader
          boardId={boardId}
          boardName={boardName}
          background={background}
          canChangeBackground={canChangeBackground}
          hasBackground={Boolean(backgroundValue)}
        />
        <BoardFilters
          users={users}
          currentUserId={currentUserId}
          selectedMemberIds={filterMemberIds}
          onChangeMembers={setFilterMemberIds}
          labels={boardLabels}
          selectedLabel={
            labels.find((label) => label.id === filterLabelId) ?? null
          }
          onSelectLabel={setFilterLabelId}
          isDragPaused={isDragPaused}
          hasBackground={Boolean(backgroundValue)}
        />
        <div className="flex flex-1 items-start gap-3 overflow-x-auto p-4">
          <SortableContext
            items={panels.map((panel) => panel.id)}
            strategy={horizontalListSortingStrategy}
          >
            {visiblePanels.map((panel) => (
              <PanelColumn
                key={panel.id}
                panel={panel}
                taskCount={
                  panels.find(({ id }) => id === panel.id)?.tasks.length ?? 0
                }
                users={users}
                labels={labels}
                onOpenTask={setOpenTaskId}
              />
            ))}
          </SortableContext>
          <div
            className={cn(
              'w-72 shrink-0 rounded-xl p-2',
              backgroundValue ? 'bg-muted' : 'bg-muted/60'
            )}
          >
            <AddTextForm
              addLabel="Adicionar painel"
              placeholder="Nome do painel"
              onSubmit={(name) => createPanel(boardId, name)}
            />
          </div>
        </div>
      </div>
      <DragOverlay>
        {activeTask && (
          <TaskCard task={activeTask} users={users} labels={labels} isOverlay />
        )}
      </DragOverlay>
      {openTask && (
        <TaskDialog
          key={openTask.id}
          boardId={boardId}
          task={openTask}
          users={users}
          labels={labels}
          maxUploadBytes={maxUploadBytes}
          currentUserId={currentUserId}
          highlightCommentId={highlightCommentId}
          onClose={() => setOpenTaskId(null)}
          onOpenTask={openTaskReference}
        />
      )}
    </DndContext>
  );
}
