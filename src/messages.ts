// One place for user-facing failure copy, so the wording stays consistent across the
// three failure surfaces — form validation, the add flow, and the dashboard (RVW-030).

function failure(action: string, reassurance: string): string {
  return `Could not ${action} — ${reassurance} Try again.`
}

export const MESSAGES = {
  readFailed: failure('read your saved expenses', 'nothing was changed.'),
  saveFailed: failure('save your expense', 'nothing was lost.'),
  deleteFailed: failure('delete the expense', 'nothing was changed.'),
} as const
