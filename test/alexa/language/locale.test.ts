import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizeLocale,
  resolveLocale,
  skillLocales,
} from "../../../src/alexa/language/locale.ts";
import type { AlexaDevice, SkillLocale } from "../../../src/alexa/types.ts";

const echo = (serial: string, locale: SkillLocale | null): AlexaDevice => ({
  serial,
  name: serial,
  family: "ECHO",
  type: "x",
  model: null,
  online: true,
  locale,
});

test("Amazon's device locales map to skill locales", () => {
  assert.equal(normalizeLocale("en-us"), "en-US");
  assert.equal(normalizeLocale("de_DE"), "de-DE");
  assert.equal(normalizeLocale("en-US,es-US"), "en-US");
  assert.equal(normalizeLocale("sv-SE"), null);
  assert.equal(normalizeLocale(undefined), null);
});

test("an override wins over the Echo's language, English is the fallback", () => {
  assert.equal(resolveLocale("de-DE", undefined), "de-DE");
  assert.equal(resolveLocale("de-DE", "fr-FR"), "fr-FR");
  assert.equal(resolveLocale(null, undefined), "en-US");
});

test("the skill needs the languages of the AirPlay Echos, else of all Echos", () => {
  const devices = [echo("a", "de-DE"), echo("b", "en-US"), echo("c", "de-DE"), echo("d", null)];
  assert.deepEqual(skillLocales(devices, ["a", "c"], undefined), ["de-DE"]);
  assert.deepEqual(skillLocales(devices, [], undefined), ["de-DE", "en-US"]);
  assert.deepEqual(skillLocales(devices, ["a", "b"], "it-IT"), ["it-IT"]);
  assert.deepEqual(skillLocales([], [], undefined), ["en-US"]);
});
