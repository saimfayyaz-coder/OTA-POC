import React, { useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { Button, FormField, Stack } from '@/shared/ui';
import { useTheme } from '@/shared/hooks';
import { commonStyles } from '@/shared/theme';
import { TRANSLATION_KEYS } from '@/shared/lib/i18n/translationKeys';
import { executeFormMutation } from '@/shared/lib/forms';
import { BUTTON_VARIANTS, TEST_IDS } from '@/shared/constants';
import { useLoginMutation } from '../api/loginApi';
import { createLoginSchema, LoginSchemaType } from '../model/loginSchema';

export interface LoginFormProps {
  onSuccess?: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({ onSuccess }) => {
  const { t } = useTranslation();
  const { theme } = useTheme();

  const [login, { isLoading }] = useLoginMutation();

  const schema = useMemo(() => createLoginSchema(t), [t]);

  const { control, handleSubmit, setError, clearErrors } =
    useForm<LoginSchemaType>({
      resolver: zodResolver(schema),
      mode: 'onChange',
      defaultValues: {
        identifier: '',
        password: '',
      },
    });

  const onSubmit = async (values: LoginSchemaType) => {
    await executeFormMutation({
      mutationPromise: login(values).unwrap(),
      setError,
      clearErrors,
      showToast: true,
      onSuccess: () => {
        onSuccess?.();
      },
    });
  };

  return (
    <Stack align="center" style={commonStyles.fullWidth}>
      <Controller
        name="identifier"
        control={control}
        render={({
          field: { onChange, onBlur, value },
          fieldState: { error },
        }) => (
          <FormField
            label={t(TRANSLATION_KEYS.AUTH_LOGIN_IDENTIFIER_PLACEHOLDER)}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={error?.message}
            autoCapitalize="none"
            autoCorrect={false}
            floating
            testID={TEST_IDS.LOGIN.IDENTIFIER_INPUT}
          />
        )}
      />

      <Controller
        name="password"
        control={control}
        render={({
          field: { onChange, onBlur, value },
          fieldState: { error },
        }) => (
          <FormField
            label={t(TRANSLATION_KEYS.AUTH_LOGIN_PASSWORD_PLACEHOLDER)}
            value={value}
            onChangeText={onChange}
            onBlur={onBlur}
            errorMessage={error?.message}
            isPassword
            autoCapitalize="none"
            floating
            testID={TEST_IDS.LOGIN.PASSWORD_INPUT}
          />
        )}
      />

      <Button
        title={t(TRANSLATION_KEYS.AUTH_LOGIN_BUTTON)}
        variant={BUTTON_VARIANTS.PRIMARY}
        loading={isLoading}
        onPress={() => handleSubmit(onSubmit)()}
        style={{ marginTop: theme.spacing.sm }}
        testID={TEST_IDS.LOGIN.SUBMIT_BUTTON}
      />
    </Stack>
  );
};
