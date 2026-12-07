import React, { type ComponentType } from 'react';
import { StyleSheet, View, useColorScheme } from 'react-native';
import { otaClient } from '@/shared/lib/ota';

// Shown while the update check runs, under the native splash, which AppInitializer hides only
// once the app itself mounts. It must render a real view: a freshly applied OTA bundle counts as
// launched only after its first content appears, and the check waits for that, so rendering
// nothing here would hang on the splash and get the bundle rolled back.
const OtaUpdateFallback = () => {
  const isDark = useColorScheme() === 'dark';
  return <View style={[styles.fill, isDark ? styles.dark : styles.light]} />;
};

// Checks for an OTA bundle on launch, behind the splash screen. Bundles deployed with
// --force-update (all our ota:* scripts) download and reload before the app renders, so users get
// the update on their next startup without seeing the old UI first. Other bundles download in the
// background and apply on the launch after.
export const withOtaUpdates = <P extends object>(App: ComponentType<P>): ComponentType<P> => {
  if (!otaClient) {
    return App;
  }

  return otaClient.wrap({
    updateStrategy: 'fingerprint',
    fallbackComponent: OtaUpdateFallback,
  })(App);
};

// Same colors as bootsplash_background in android/app/src/main/res/values(-night)/colors.xml.
// The theme isn't available here: this renders outside ThemeProvider.
/* eslint-disable no-restricted-syntax */
const styles = StyleSheet.create({
  fill: { flex: 1 },
  light: { backgroundColor: '#ffffff' },
  dark: { backgroundColor: '#000000' },
});
/* eslint-enable no-restricted-syntax */
