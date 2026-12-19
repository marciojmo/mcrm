'use server';

import { revalidatePath } from 'next/cache';
import { cleanText } from '@/lib/cleanText';
import {
  addChecklist as addChecklistRecord,
  addChecklistItem as addChecklistItemRecord,
  deleteChecklist as deleteChecklistRecord,
  deleteChecklistItem as deleteChecklistItemRecord,
  setChecklistItemDone as setChecklistItemDoneRecord,
} from '@/services/checklistService';
import {
  assertChecklistAccess,
  assertChecklistItemAccess,
  assertTaskAccess,
} from '@/services/boardAccessService';
import { requireSession } from '@/services/sessionService';

async function refresh() {
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/home');
}

export async function addChecklist(taskId: string, title: string) {
  const { user } = await requireSession();
  await assertTaskAccess(user.id, taskId);
  const { id } = await addChecklistRecord(taskId, cleanText(title));
  await refresh();
  return id;
}

export async function deleteChecklist(checklistId: string) {
  const { user } = await requireSession();
  await assertChecklistAccess(user.id, checklistId);
  await deleteChecklistRecord(checklistId);
  await refresh();
}

export async function addChecklistItem(checklistId: string, text: string) {
  const { user } = await requireSession();
  await assertChecklistAccess(user.id, checklistId);
  const { id } = await addChecklistItemRecord(checklistId, cleanText(text));
  await refresh();
  return id;
}

export async function setChecklistItemDone(itemId: string, isDone: boolean) {
  const { user } = await requireSession();
  await assertChecklistItemAccess(user.id, itemId);
  await setChecklistItemDoneRecord(itemId, isDone);
  await refresh();
}

export async function deleteChecklistItem(itemId: string) {
  const { user } = await requireSession();
  await assertChecklistItemAccess(user.id, itemId);
  await deleteChecklistItemRecord(itemId);
  await refresh();
}
