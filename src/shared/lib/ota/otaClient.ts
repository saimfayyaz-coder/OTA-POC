import { HotUpdater, insights } from '@hot-updater/react-native';
import { config } from '@/shared/config';

// Null when the flavor has no OTA URL, which keeps OTA updates off
export const otaClient = config.otaUrl
  ? HotUpdater.init({
      baseURL: config.otaUrl,
      requestHeaders: { 'x-api-key': config.otaApiKey },
      // Reports installs, crashes and failed downloads to the OTA console
      plugins: [insights()],
      onError: error => console.warn('[OTA]', error),
    })
  : null;
