type Bucket = { hits: number; resetAt: number };

const MAX_BUCKETS = 10_000;

export class RateLimiter {
  private readonly buckets = new Map<string, Bucket>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
  ) {}

  hit(key: string) {
    const now = Date.now();
    if (this.buckets.size >= MAX_BUCKETS) this.sweep(now);

    const bucket = this.buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      const resetAt = now + this.windowMs;
      this.buckets.set(key, { hits: 1, resetAt });
      return { allowed: true, resetAt: new Date(resetAt) };
    }

    bucket.hits += 1;
    return {
      allowed: bucket.hits <= this.limit,
      resetAt: new Date(bucket.resetAt),
    };
  }

  reset(key: string) {
    this.buckets.delete(key);
  }

  clear() {
    this.buckets.clear();
  }

  private sweep(now: number) {
    for (const [key, bucket] of this.buckets) {
      if (bucket.resetAt <= now) this.buckets.delete(key);
    }
  }
}
