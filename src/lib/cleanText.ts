const MAX_TEXT_LENGTH = 200;

export function cleanText(value: string, maxLength = MAX_TEXT_LENGTH) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (!text || text.length > maxLength) throw new Error('Invalid text');
  return text;
}
