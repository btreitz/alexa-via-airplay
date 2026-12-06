import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test, type TestContext } from "node:test";
import { AlexaController } from "../../../src/alexa/controller/controller.ts";
import { remoteInitOptions } from "../../../src/alexa/controller/remote-options.ts";
import { logger } from "../../../src/lib/log.ts";
import { REFRESH_QUIET_MS, SESSION_REFRESH_MS } from "../../../src/alexa/constants.ts";
import type { AlexaRemoteInstance } from "../../../src/alexa/types.ts";

const LOGIN_ERROR =
  "Please open http://undefined:46041/ with your browser and login to Amazon. The cookie will be output here after successfull login.";
const MINUTE = 60_000;

function fakeRemote(result: Error | null) {
  return Object.assign(new EventEmitter(), {
    serialNumbers: {},
    lastAuthCheck: null as number | null,
    options: undefined as Record<string, unknown> | undefined,
    authenticated: true as boolean | null,
    stops: 0,
    proxyStops: 0,
    init(options: Record<string, unknown>, cb: (err: Error | null) => void) {
      this.options = options;
      cb(result);
    },
    checkAuthentication(cb: (authenticated: boolean | null) => void) {
      cb(this.authenticated);
    },
    sendSequenceCommand(
      _serial: string,
      _command: string,
      _value: unknown,
      cb: (err: null) => void,
    ) {
      cb(null);
    },
    stop() {
      this.stops++;
    },
    stopProxyServer() {
      this.proxyStops++;
    },
  });
}

type FakeRemote = ReturnType<typeof fakeRemote>;

function errorOf(controller: AlexaController): string | undefined {
  const state = controller.state;
  return state.status === "error" ? state.error : undefined;
}

function sessionFile(t: TestContext): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "avb-alexa-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, "session.json");
  fs.writeFileSync(file, JSON.stringify({ saved: true }));
  return file;
}

function harness(t: TestContext, results: (Error | null)[]) {
  t.mock.timers.enable({ apis: ["setTimeout", "setInterval", "Date"], now: Date.UTC(2026, 11, 6) });
  const remotes: FakeRemote[] = [];
  const controller = new AlexaController(sessionFile(t), () => {
    const remote = fakeRemote(results.shift() ?? null);
    remotes.push(remote);
    return remote as unknown as AlexaRemoteInstance;
  });
  t.after(() => controller.shutdown());
  return { controller, remotes };
}

test("keepWarm refreshes the login check, at most every 30 s and only when signed in", () => {
  const controller = new AlexaController("/nonexistent/session.json");
  let checks = 0;
  const remote = {
    lastAuthCheck: null as number | null,
    checkAuthentication(cb: (authenticated: boolean | null) => void) {
      checks++;
      cb(true);
    },
  };
  (controller as any).remote = remote;
  controller.keepWarm();
  assert.equal(checks, 0);
  (controller as any).current = { status: "ready" };
  controller.keepWarm();
  controller.keepWarm();
  assert.equal(checks, 1);
  assert.ok(remote.lastAuthCheck !== null && Date.now() - remote.lastAuthCheck < 1000);
});

test("commands go through the queue to Amazon and fail when not signed in", async () => {
  const controller = new AlexaController("/nonexistent/session.json");
  await assert.rejects(controller.setVolume("A", 10), /Not signed in/);
  const sent: unknown[] = [];
  (controller as any).current = { status: "ready" };
  (controller as any).remote = {
    sendSequenceCommand(serial: string, command: string, value: unknown, cb: (err: null) => void) {
      sent.push([serial, command, value]);
      cb(null);
    },
  };
  controller.commands.gapMs = 0;
  await controller.setVolume("A", 140);
  assert.deepEqual(sent, [["A", "volume", 100]]);
});

test("a failed connect from the saved session retries instead of waiting for a login", (t) => {
  const { controller, remotes } = harness(t, [new Error(LOGIN_ERROR), null]);
  controller.resume("amazon.de");
  assert.equal(controller.state.status, "error");
  assert.match(errorOf(controller) ?? "", /Retrying in 1 min/);
  assert.equal(remotes[0].proxyStops, 1);
  t.mock.timers.tick(MINUTE - 1);
  assert.equal(remotes.length, 1);
  t.mock.timers.tick(1);
  assert.equal(remotes.length, 2);
  assert.deepEqual(remotes[1].options?.cookie, { saved: true });
  assert.equal(controller.state.status, "ready");
});

test("an interactive sign-in still waits for the login link", (t) => {
  const { controller, remotes } = harness(t, [
    new Error("Please open http://192.168.2.248:3456/ with your browser and login to Amazon."),
  ]);
  controller.startLogin("amazon.de", "192.168.2.248", 3456);
  assert.deepEqual(controller.state, {
    status: "waiting-for-login",
    loginUrl: "http://192.168.2.248:3456/",
  });
  assert.equal(remotes[0].options?.cookie, undefined);
  assert.equal(remotes[0].proxyStops, 0);
  t.mock.timers.tick(60 * MINUTE);
  assert.equal(remotes.length, 1);
});

test("the session is renewed on schedule, backs off on failure and logout stops the retries", (t) => {
  const failure = new Error("getaddrinfo ENOTFOUND alexa.amazon.de");
  const { controller, remotes } = harness(t, [null, failure, failure, failure]);
  controller.resume("amazon.de");
  assert.equal(controller.state.status, "ready");
  t.mock.timers.tick(SESSION_REFRESH_MS);
  assert.equal(remotes.length, 2);
  assert.equal(remotes[0].stops, 1);
  assert.match(errorOf(controller) ?? "", /Retrying in 1 min/);
  t.mock.timers.tick(MINUTE);
  assert.equal(remotes.length, 3);
  assert.match(errorOf(controller) ?? "", /Retrying in 5 min/);
  t.mock.timers.tick(5 * MINUTE - 1);
  assert.equal(remotes.length, 3);
  t.mock.timers.tick(1);
  assert.equal(remotes.length, 4);
  controller.logout();
  t.mock.timers.tick(24 * 60 * MINUTE);
  assert.equal(remotes.length, 4);
  assert.equal(controller.state.status, "logged-out");
});

test("a renewal waits while commands were sent recently", async (t) => {
  const { controller, remotes } = harness(t, [null, null]);
  controller.resume("amazon.de");
  t.mock.timers.tick(SESSION_REFRESH_MS - 30_000);
  await controller.textCommand("A", "open the bridge");
  t.mock.timers.tick(30_000);
  assert.equal(remotes.length, 1);
  t.mock.timers.tick(REFRESH_QUIET_MS);
  assert.equal(remotes.length, 2);
  assert.equal(controller.state.status, "ready");
});

test("keepWarm reconnects when Amazon rejects the session, not on network errors", (t) => {
  const { controller, remotes } = harness(t, [null, null]);
  controller.resume("amazon.de");
  remotes[0].authenticated = null;
  controller.keepWarm();
  assert.equal(remotes.length, 1);
  t.mock.timers.tick(MINUTE);
  remotes[0].authenticated = false;
  controller.keepWarm();
  assert.equal(remotes.length, 2);
  assert.equal(controller.state.status, "ready");
});

test("alexa-remote2 never renews the session by itself", () => {
  const options = remoteInitOptions("amazon.de", undefined, undefined, logger("test"));
  assert.equal(options.cookieRefreshInterval, 0);
});
