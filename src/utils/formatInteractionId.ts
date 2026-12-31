const MAX_FULL_ID_LENGTH = 12;

/**
 * Formats an interaction ID for compact UI badges without clipping short
 * `aeg-*` IDs, while still shortening long external IDs (e.g. Firestore).
 */
export function formatInteractionId(id: string): string {
  if (id.length <= MAX_FULL_ID_LENGTH) return id;
  return id.slice(-8);
}
