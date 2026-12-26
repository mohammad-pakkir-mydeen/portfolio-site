/** Token bucket: every request takes a token, and tokens come back at a steady pace. */
export interface Bucket {
  capacity: number;
  tokens: number;
  perSecond: number;
}

/** The bucket on the page, and the requests per second its service can take. */
export const createBucket = (): Bucket => ({ capacity: 8, tokens: 8, perSecond: 4 });
export const SAFE_LOAD = 14;

export function refill(bucket: Bucket, seconds: number) {
  bucket.tokens = Math.min(bucket.capacity, bucket.tokens + bucket.perSecond * seconds);
}

/** True when the request may pass. False means 429, too many requests. */
export function take(bucket: Bucket): boolean {
  if (bucket.tokens < 1) return false;
  bucket.tokens -= 1;
  return true;
}
