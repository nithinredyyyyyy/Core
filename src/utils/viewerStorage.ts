/** Only CORE's public viewer data; do not clear unrelated storage or admin sessions. */
export const viewerStorageKeys = {
  favorites: "core-favorites",
  profile: "core-viewer-profile",
  preferences: "core-viewer-preferences",
  alerts: "core-viewer-alert-snapshot",
  picks: "core-live-pickems-v1",
  submittedPicks: "core-live-pickems-submitted-v1",
} as const;

export function clearViewerLocalData(
  storage: Pick<Storage, "removeItem"> = localStorage,
): void {
  for (const key of Object.values(viewerStorageKeys)) storage.removeItem(key);
}
