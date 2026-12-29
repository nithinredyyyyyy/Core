export const nativeBackEvent = "core-native-back";

/** Returns true when an open modal consumed the device Back action. */
export function dismissNativeOverlay(): boolean {
  return !document.dispatchEvent(
    new Event(nativeBackEvent, { cancelable: true }),
  );
}
