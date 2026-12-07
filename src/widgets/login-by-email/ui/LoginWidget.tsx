import React from 'react';
import { useTranslation } from 'react-i18next';
import { LoginForm } from '@/features/login-by-email';
import { AuthHeader, AuthLayout } from '@/shared/ui';

export const LoginWidget: React.FC = () => {
  const { i18n } = useTranslation();

  return (
    // <AuthLayout header={<AuthHeader showLogo />}>
    <AuthLayout header={<AuthHeader showLogo={false} />}>
      <LoginForm key={i18n.language} />
    </AuthLayout>
  );
};
