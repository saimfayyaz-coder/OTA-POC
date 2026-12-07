import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ListItem } from '@/shared/ui';
import { config } from '@/shared/config';
import { getOtaInfo } from '@/shared/lib/ota';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';

export const OtaInfoSection: React.FC = () => {
  const { t } = useTranslation();
  const otaInfo = useMemo(getOtaInfo, []);

  return (
    <>
      <ListItem title={t(TRANSLATION_KEYS.HOME_ENVIRONMENT)} value={config.appEnv} divider />
      <ListItem title={t(TRANSLATION_KEYS.HOME_APP_VERSION)} value={otaInfo.appVersion} divider />
      <ListItem title={t(TRANSLATION_KEYS.HOME_OTA_RELEASE)} value={otaInfo.release} divider />
      <ListItem title={t(TRANSLATION_KEYS.HOME_OTA_CHANNEL)} value={otaInfo.channel} divider />
      <ListItem title={t(TRANSLATION_KEYS.HOME_OTA_BUNDLE)} value={otaInfo.bundleId} divider />
    </>
  );
};
