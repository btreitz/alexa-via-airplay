import { LOCALES } from "@bridge/alexa/language/constants.ts";
import type { DeviceView, ReceiverView } from "@/lib/api";
import type { EchoRow } from "@/lib/types";

function orphanRow(receiver: ReceiverView): EchoRow {
  return {
    serial: receiver.serial,
    name: receiver.echoName || receiver.serial,
    online: null,
    model: receiver.echoModel ?? null,
    locale: null,
    receiver,
  };
}

export function echoRows(devices: DeviceView[], receivers: ReceiverView[]): EchoRow[] {
  const bySerial = new Map(receivers.map((r) => [r.serial, r]));
  const rows: EchoRow[] = devices.map((d) => ({
    serial: d.serial,
    name: d.name,
    online: d.online,
    model: d.model,
    locale: d.locale,
    receiver: bySerial.get(d.serial),
  }));
  const listed = new Set(rows.map((row) => row.serial));
  for (const receiver of receivers)
    if (!listed.has(receiver.serial)) rows.push(orphanRow(receiver));
  return rows;
}

export function onlineLabel(online: boolean | null): string {
  if (online === null) return "Not on this account";
  return online ? "Online" : "Offline";
}

export function echoDetails(row: EchoRow): string {
  const language = row.locale ? LOCALES[row.locale].name : null;
  return [row.model, language, onlineLabel(row.online)].filter(Boolean).join(" · ");
}
