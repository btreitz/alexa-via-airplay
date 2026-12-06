import type {
  CatchUp,
  Check,
  EchoBufferStatus,
  ReceiverStatus,
  SystemHealth,
} from "../airplay/types.ts";
import type { AlexaDevice, AlexaState, SkillLocale } from "../alexa/types.ts";
import type { ReceiverView, SessionSnapshot } from "../bridge/types.ts";
import type { HomeIpStatus, PublicUrlResult, Rejection, RequestRecord } from "../public/types.ts";
import type { Preset } from "../state/types.ts";

export type {
  AlexaDevice,
  AlexaState,
  CatchUp,
  Check,
  EchoBufferStatus,
  HomeIpStatus,
  Preset,
  PublicUrlResult,
  ReceiverStatus,
  ReceiverView,
  RequestRecord,
  SkillLocale,
  SessionSnapshot,
};
export type { ImportSummary, SettingsFile } from "../state/settings-file/types.ts";

export interface Settings {
  publicBaseUrl: string | null;
  publicBaseUrlFromEnv: boolean;
  publicUrlVerifiedAt: string | null;
  invocationName: string;
  echoLocale: SkillLocale | null;
  preset: Preset;
  idleTimeoutSeconds: number;
  forwardVolume: boolean;
  catchUp: CatchUp;
  restrictToHomeIp: boolean;
}

export interface StatusResponse {
  uptimeSeconds: number;
  alexa: AlexaState;
  amazonPage: string | null;
  amazonPages: readonly string[];
  settings: Settings;
  skillLocales: SkillLocale[];
  publicAccess: {
    homeIp: HomeIpStatus;
    restrictToHomeIp: boolean;
    clientIpHeader: string | null;
    trustedProxies: string[];
    homeIpUnknownSince: number | null;
    rejections: Partial<Record<Rejection, number>>;
  };
  system: SystemHealth | null;
  checks: Check[];
  publicUrlCheck: PublicUrlResult | null;
  receivers: ReceiverView[];
  publicRequests: RequestRecord[];
  skillReports: {
    lastSecondsAgo: number | null;
    missing: boolean;
  };
}

export interface DeviceView extends AlexaDevice {
  selected: boolean;
}

export interface SkillLanguage {
  locale: SkillLocale;
  launchPhrase: string;
  interactionModel: string;
}

export interface SkillResponse {
  streamUrl: string;
  invocationName: string;
  indexJs: string;
  languages: SkillLanguage[];
}

export type SettingsUpdate = Partial<
  Pick<
    Settings,
    | "invocationName"
    | "preset"
    | "idleTimeoutSeconds"
    | "forwardVolume"
    | "catchUp"
    | "restrictToHomeIp"
  >
> & {
  publicBaseUrl?: string | null;
  echoLocale?: SkillLocale | null;
};

export interface ApiError {
  error: string;
}
