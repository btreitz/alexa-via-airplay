import { RECONNECT_BACKOFF_MS } from "../constants.ts";

export class ReconnectTimer {
  private timer?: NodeJS.Timeout;
  private failures = 0;

  schedule(ms: number, fn: () => void): void {
    this.cancel();
    this.timer = setTimeout(() => {
      this.timer = undefined;
      fn();
    }, ms).unref();
  }

  retry(fn: () => void): number {
    const ms = RECONNECT_BACKOFF_MS[Math.min(this.failures, RECONNECT_BACKOFF_MS.length - 1)];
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
