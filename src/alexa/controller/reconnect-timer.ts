import { RECONNECT_BACKOFF_MS } from "../constants.ts";

export class ReconnectTimer {
  private readonly backoff: readonly number[];
  private timer?: NodeJS.Timeout;
  private failures = 0;

  constructor(backoff: readonly number[] = RECONNECT_BACKOFF_MS) {
    this.backoff = backoff;
  }

  schedule(ms: number, fn: () => void): void {
    this.cancel();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      fn();
    }, ms).unref();
  }

  retry(fn: () => void): number {
    const ms = this.backoff[Math.min(this.failures, this.backoff.length - 1)];
    this.failures++;
    this.schedule(ms, fn);
    return ms;
  }

  succeeded(): void {
    this.failures = 0;
  }

  cancel(): void {
    clearTimeout(this.timer);
    this.timer = undefined;
  }
}
