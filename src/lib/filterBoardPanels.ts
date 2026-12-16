import type { BoardPanel } from '@/types/board';

interface BoardFilter {
  memberIds: string[];
  labelId: string | null;
}

export function filterBoardPanels(
  panels: BoardPanel[],
  { memberIds, labelId }: BoardFilter
): BoardPanel[] {
  if (memberIds.length === 0 && !labelId) return panels;
  return panels.map((panel) => ({
    ...panel,
    tasks: panel.tasks.filter(
      (task) =>
        (memberIds.length === 0 ||
          memberIds.some((id) => task.memberIds.includes(id))) &&
        (!labelId || task.labelIds.includes(labelId))
    ),
  }));
}
