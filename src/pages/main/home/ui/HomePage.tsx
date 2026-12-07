import React from 'react';
import { useTranslation } from 'react-i18next';
import DeviceInfo from 'react-native-device-info';
import { useAppSelector } from '@/app/store/hooks';
import { selectCurrentUserDisplayName } from '@/entities/user';
import { LogoutListItem } from '@/features/logout';
import { OtaInfoSection } from '@/widgets/ota-info';
import { Header, Screen, Section, Stack, Text } from '@/shared/ui';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';

export const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const displayName = useAppSelector(selectCurrentUserDisplayName);

  return (
    <Screen
      style={{ backgroundColor: 'red' }}
      preset="scroll"
      header={<Header leftTitle={t(TRANSLATION_KEYS.APP_NAME)} />}
    >
      <Section>
        <Stack gap="sm">
          <Text variant="heading" weight="bold">
            {t(TRANSLATION_KEYS.HOME_WELCOME, { name: displayName })}
          </Text>
          <Text variant="caption">{t(TRANSLATION_KEYS.HOME_OTA_HINT)}</Text>
          <Text variant="caption">Test marker: OTA-3</Text>
          <Text variant="caption">
            Device: {DeviceInfo.getModel()} · Build:{' '}
            {DeviceInfo.getBuildNumber()} · Version: {DeviceInfo.getVersion()}
          </Text>
        </Stack>
      </Section>
      <OtaInfoSection />
      <LogoutListItem />
    </Screen>
  );
};
