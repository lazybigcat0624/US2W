/** In-app review is native-only; no-op on web. */
export async function canRequestReview(): Promise<boolean> {
  return false;
}

export async function requestPlayReview(): Promise<void> {}
