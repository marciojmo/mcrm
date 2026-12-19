'use server';

import { revalidatePath } from 'next/cache';
import { cleanText } from '@/lib/cleanText';
import { LABEL_COLORS } from '@/constants/labelColors';
import {
  addComment as addCommentRecord,
  deleteComment as deleteCommentRecord,
  updateComment as updateCommentRecord,
} from '@/services/commentService';
import {
  addLinkAttachment as addLinkAttachmentRecord,
  deleteAttachment as deleteAttachmentRecord,
} from '@/services/attachmentService';
import {
  createLabel as createLabelRecord,
  deleteLabel as deleteLabelRecord,
  toggleTaskLabel as toggleTaskLabelRecord,
  updateLabel as updateLabelRecord,
} from '@/services/labelService';
import { toggleTaskMember as toggleTaskMemberRecord } from '@/services/memberService';
import {
  assertAttachmentAccess,
  assertBoardAccess,
  assertCommentAccess,
  assertLabelAccess,
  assertTaskAccess,
  assertTaskReadAccess,
} from '@/services/boardAccessService';
import { requireSession } from '@/services/sessionService';
import { getTaskExtras as getTaskExtrasRecord } from '@/services/taskExtrasService';

const MAX_NAME_LENGTH = 200;
const MAX_COMMENT_LENGTH = 5000;

function cleanColor(color: string) {
  if (!LABEL_COLORS.includes(color)) throw new Error('Invalid color');
  return color;
}

function cleanUrl(value: string) {
  const url = new URL(value.trim());
  if (url.protocol !== 'https:' && url.protocol !== 'http:') {
    throw new Error('Invalid url');
  }
  return url.toString();
}

async function refresh() {
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/home');
}

export async function getTaskExtras(taskId: string) {
  const { user } = await requireSession();
  await assertTaskReadAccess(user.id, taskId);
  return getTaskExtrasRecord(taskId, user.id);
}

export async function createLabel(
  boardId: string,
  name: string,
  color: string
) {
  const { user } = await requireSession();
  await assertBoardAccess(user.id, boardId);
  const { id } = await createLabelRecord(
    boardId,
    name.trim().slice(0, MAX_NAME_LENGTH),
    cleanColor(color)
  );
  await refresh();
  return id;
}

export async function updateLabel(id: string, name: string, color: string) {
  const { user } = await requireSession();
  await assertLabelAccess(user.id, id);
  await updateLabelRecord(
    id,
    name.trim().slice(0, MAX_NAME_LENGTH),
    cleanColor(color)
  );
  await refresh();
}

export async function deleteLabel(id: string) {
  const { user } = await requireSession();
  await assertLabelAccess(user.id, id);
  await deleteLabelRecord(id);
  await refresh();
}

export async function toggleTaskLabel(taskId: string, labelId: string) {
  const { user } = await requireSession();
  await assertTaskAccess(user.id, taskId);
  await toggleTaskLabelRecord(taskId, labelId);
  await refresh();
}

export async function toggleTaskMember(taskId: string, userId: string) {
  const { user } = await requireSession();
  await Promise.all([
    assertTaskAccess(user.id, taskId),
    assertTaskAccess(userId, taskId),
  ]);
  await toggleTaskMemberRecord(taskId, userId);
  await refresh();
}

export async function addComment(
  taskId: string,
  body: string,
  mentionedUserIds: string[]
) {
  const { user } = await requireSession();
  await assertTaskAccess(user.id, taskId);
  const { id } = await addCommentRecord(
    taskId,
    user.id,
    cleanText(body, MAX_COMMENT_LENGTH),
    mentionedUserIds
  );
  await refresh();
  return id;
}

export async function updateComment(
  commentId: string,
  body: string,
  mentionedUserIds: string[]
) {
  const { user } = await requireSession();
  await assertCommentAccess(user.id, commentId);
  await updateCommentRecord(
    commentId,
    user.id,
    cleanText(body, MAX_COMMENT_LENGTH),
    mentionedUserIds
  );
  await refresh();
}

export async function deleteComment(commentId: string) {
  const { user } = await requireSession();
  await assertCommentAccess(user.id, commentId);
  await deleteCommentRecord(commentId, user.id);
  await refresh();
}

export async function addLinkAttachment(
  taskId: string,
  url: string,
  name: string
) {
  const { user } = await requireSession();
  await assertTaskAccess(user.id, taskId);
  const cleanUrlValue = cleanUrl(url);
  const { id } = await addLinkAttachmentRecord(
    taskId,
    cleanUrlValue,
    name.trim().slice(0, MAX_NAME_LENGTH) || cleanUrlValue
  );
  await refresh();
  return id;
}

export async function deleteAttachment(attachmentId: string) {
  const { user } = await requireSession();
  await assertAttachmentAccess(user.id, attachmentId);
  await deleteAttachmentRecord(attachmentId);
  await refresh();
}
