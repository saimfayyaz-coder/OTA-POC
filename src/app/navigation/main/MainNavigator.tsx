import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MainStackParamList } from '@/shared/types';
import { MAIN_ROUTES } from '@/shared/constants';
import { HomePage } from '@/pages/main/home';

const Stack = createNativeStackNavigator<MainStackParamList>();

export const MainNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name={MAIN_ROUTES.HOME} component={HomePage} />
    </Stack.Navigator>
  );
};
