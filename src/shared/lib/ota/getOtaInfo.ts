import { otaClient } from './otaClient';

export interface OtaInfo {
  appVersion: string;
  channel: string;
  bundleId: string;
}

const FALLBACK_VALUE = '-';

// Describes the running OTA bundle; dev builds have no client and show the fallback
export const getOtaInfo = (): OtaInfo => ({
  appVersion: otaClient?.getAppVersion() ?? FALLBACK_VALUE,
  channel: otaClient?.getChannel() || FALLBACK_VALUE,
  bundleId: otaClient?.getBundleId() || FALLBACK_VALUE,
});
