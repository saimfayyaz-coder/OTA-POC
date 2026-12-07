import packageJson from '../../../../package.json';
import { otaClient } from './otaClient';

export interface OtaInfo {
  appVersion: string;
  release: string;
  channel: string;
  bundleId: string;
}

const FALLBACK_VALUE = '-';

// Describes the running OTA bundle; dev builds have no client and show the fallback.
// release is the JS release number (package.json "version", bumped by npm run ota:stage): it is
// compiled into the bundle, so unlike appVersion it changes with every OTA update.
export const getOtaInfo = (): OtaInfo => ({
  appVersion: otaClient?.getAppVersion() ?? FALLBACK_VALUE,
  release: packageJson.version,
  channel: otaClient?.getChannel() || FALLBACK_VALUE,
  bundleId: otaClient?.getBundleId() || FALLBACK_VALUE,
});
