import assert from "node:assert/strict";
import { test } from "node:test";
import { RECONNECT_BACKOFF_MS } from "../../../src/alexa/constants.ts";
import { ReconnectTimer } from "../../../src/alexa/controller/reconnect-timer.ts";

test("retry walks the backoff, repeats the last delay and starts over after success", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const timer = new ReconnectTimer();
  const delays = RECONNECT_BACKOFF_MS.map(() => timer.retry(() => {}));
  assert.deepEqual(delays, RECONNECT_BACKOFF_MS);
  assert.equal(
    timer.retry(() => {}),
    RECONNECT_BACKOFF_MS.at(-1),
  );
  timer.succeeded();
  assert.equal(
    timer.retry(() => {}),
    RECONNECT_BACKOFF_MS[0],
  );
  timer.cancel();
});

test("schedule replaces a pending timer and cancel stops it", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const timer = new ReconnectTimer();
  const fired: string[] = [];
  timer.schedule(100, () => fired.push("first"));
  timer.schedule(200, () => fired.push("second"));
  t.mock.timers.tick(200);
  assert.deepEqual(fired, ["second"]);
  timer.retry(() => fired.push("retry"));
  timer.cancel();
  t.mock.timers.tick(1000);
  assert.deepEqual(fired, ["second"]);
});
