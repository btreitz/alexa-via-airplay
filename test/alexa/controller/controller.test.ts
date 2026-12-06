import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import fs from "node:fs";
import path from "node:path";
import { test, type TestContext } from "node:test";
import { AlexaController } from "../../../src/alexa/controller/controller.ts";
import { REFRESH_QUIET_MS, SESSION_REFRESH_MS } from "../../../src/alexa/constants.ts";
import type { AlexaRemoteInstance } from "../../../src/alexa/types.ts";
import { tempDir } from "../../helpers.ts";

const LOGIN_ERROR =
  "Please open http://undefined:46041/ with your browser and login to Amazon. The cookie will be output here after successfull login.";
const MINUTE = 60_000;

function fakeRemote(result: Error | null | "pending") {
  return Object.assign(new EventEmitter(), {
    serialNumbers: {},
    lastAuthCheck: null as number | null,
    options: undefined as Record<string, unknown> | undefined,
    authenticated: true as boolean | null,
    finishInit: (_err: Error | null) => {},
    stops: 0,
    proxyStops: 0,
    init(options: Record<string, unknown>, cb: (err: Error | null) => void) {
      this.options = options;
      this.finishInit = cb;
      if (result !== "pending") cb(result);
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
  const dir = tempDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const file = path.join(dir, "session.json");
  fs.writeFileSync(file, JSON.stringify({ saved: true }));
  return file;
}

function harness(t: TestContext, results: (Error | null | "pending")[]) {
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

test("keepWarm refreshes the login check, at most every 30 s and only when signed in", (t) => {
  const { controller, remotes } = harness(t, [null]);
  controller.keepWarm();
  controller.resume("amazon.de");
  let checks = 0;
  remotes[0].checkAuthentication = (cb) => {
    checks++;
    cb(true);
  };
  controller.keepWarm();
  controller.keepWarm();
  assert.equal(checks, 1);
  assert.equal(remotes[0].lastAuthCheck, Date.now());
});

test("commands go through the queue to Amazon and fail when not signed in", async (t) => {
  const { controller, remotes } = harness(t, [null]);
  await assert.rejects(controller.setVolume("A", 10), /Not signed in/);
  controller.resume("amazon.de");
  const sent: unknown[] = [];
  remotes[0].sendSequenceCommand = (serial, command, value, cb) => {
    sent.push([serial, command, value]);
    cb(null);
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
  assert.equal(remotes[1].options?.cookieRefreshInterval, 0);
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

test("a late login check from a replaced remote doesn't reconnect again", (t) => {
  const { controller, remotes } = harness(t, [null, null]);
  controller.resume("amazon.de");
  let answer: (authenticated: boolean | null) => void = () => {};
  remotes[0].checkAuthentication = (cb) => (answer = cb);
  controller.keepWarm();
  t.mock.timers.tick(SESSION_REFRESH_MS);
  assert.equal(remotes.length, 2);
  answer(false);
  assert.equal(remotes.length, 2);
  assert.equal(controller.state.status, "ready");
});

test("a connect cut off by logout closes the login proxy it starts later", (t) => {
  const { controller, remotes } = harness(t, ["pending"]);
  controller.resume("amazon.de");
  controller.logout();
  const proxyStops = remotes[0].proxyStops;
  remotes[0].finishInit(new Error(LOGIN_ERROR));
  assert.equal(remotes[0].proxyStops, proxyStops + 1);
  assert.equal(controller.state.status, "logged-out");
});
