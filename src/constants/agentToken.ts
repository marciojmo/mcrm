export const MAX_AGENT_TOKEN_NAME_LENGTH = 60;

export const AGENT_TOKEN_EXPIRATION_OPTIONS = [
  { days: 30, label: '30 dias' },
  { days: 90, label: '90 dias' },
  { days: 365, label: '1 ano' },
  { days: null, label: 'Sem expiração' },
] as const;

export const DEFAULT_AGENT_TOKEN_EXPIRATION_DAYS = 90;
