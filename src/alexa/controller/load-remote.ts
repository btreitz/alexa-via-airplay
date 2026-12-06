import { createRequire } from "node:module";
import type { AlexaRemoteInstance } from "../types.ts";

const require = createRequire(import.meta.url);

export function loadRemote(): AlexaRemoteInstance {
  const AlexaRemote = require("alexa-remote2") as new () => AlexaRemoteInstance;
  return new AlexaRemote();
}
