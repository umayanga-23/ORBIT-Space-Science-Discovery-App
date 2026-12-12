import React, { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AccessibilityInfo, Pressable, StyleSheet, View } from 'react-native';
import {
  AppText,
  Button,
  Card,
  OrbitHeader,
  ScreenContainer,
  TextInputField,
} from '../../components';
import { useRegisterMutation } from '../../services/api/authApi';
import { useTheme } from '../../theme';
import type { AuthStackParamList } from '../../types/navigation';
import {
  extractApiErrorMessage,
  splitFullName,
  validateRegisterForm,
  type RegisterFormErrors,
} from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const theme = useTheme();
  const [registerUser, { isLoading }] = useRegisterMutation();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<RegisterFormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const handleRegister = async () => {
    setApiError(null);
    const errors = validateRegisterForm({ fullName, email, password, confirmPassword });
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    const { firstName, lastName } = splitFullName(fullName);
    const derivedUsername = email.trim().split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '');

    try {
      const created = await registerUser({
        firstName,
        lastName,
        username: derivedUsername || 'explorer',
        email: email.trim(),
        password,
      }).unwrap();

      navigation.navigate('Login', {
        registeredNotice: `Registration simulated for ${created.firstName} (DummyJSON ID #${created.id}). DummyJSON does not persist new accounts on its server — tap "Use DummyJSON demo account" below to sign in.`,
      });
    } catch (err) {
      const message = extractApiErrorMessage(
        err,
        'Unable to complete registration right now. Please try again.'
      );
      setApiError(message);
      AccessibilityInfo.announceForAccessibility(message);
    }
  };

  return (
    <ScreenContainer scrollable keyboardAvoiding edges={['top', 'bottom', 'left', 'right']}>
      <OrbitHeader />

      <View style={styles.heroCopy}>
        <AppText variant="display">Create your account</AppText>
        <AppText variant="body" tone="secondary" style={styles.subtitle}>
          Join a universe of discovery.
        </AppText>
      </View>

      {apiError ? (
        <Card style={[styles.banner, { borderColor: theme.colors.error }]}>
          <View style={styles.bannerRow}>
            <Feather name="alert-circle" size={18} color={theme.colors.error} />
            <AppText
              variant="caption"
              tone="error"
              accessibilityLiveRegion="polite"
              style={styles.bannerText}
            >
              {apiError}
            </AppText>
          </View>
        </Card>
      ) : null}

      <View style={styles.form}>
        <TextInputField
          testID="register-fullname-input"
          label="Full name"
          leftIcon="user"
          placeholder="Your name"
          autoCapitalize="words"
          textContentType="name"
          value={fullName}
          onChangeText={(text) => {
            setFullName(text);
            if (fieldErrors.fullName) {
              setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
            }
          }}
          error={fieldErrors.fullName}
        />

        <TextInputField
          testID="register-email-input"
          label="Email address"
          leftIcon="mail"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="emailAddress"
          value={email}
          onChangeText={(text) => {
            setEmail(text);
            if (fieldErrors.email) {
              setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }
          }}
          error={fieldErrors.email}
        />

        <TextInputField
          testID="register-password-input"
          label="Password"
          leftIcon="lock"
          placeholder="Create a password"
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          textContentType="newPassword"
          value={password}
          onChangeText={(text) => {
            setPassword(text);
            if (fieldErrors.password) {
              setFieldErrors((prev) => ({ ...prev, password: undefined }));
            }
          }}
          rightIcon={showPassword ? 'eye-off' : 'eye'}
          onRightIconPress={() => setShowPassword((prev) => !prev)}
          rightIconLabel={showPassword ? 'Hide password' : 'Show password'}
          error={fieldErrors.password}
        />

        <TextInputField
          testID="register-confirm-password-input"
          label="Confirm password"
          leftIcon="lock"
          placeholder="Re-enter password"
          secureTextEntry={!showConfirmPassword}
          autoCapitalize="none"
          textContentType="newPassword"
          returnKeyType="done"
          onSubmitEditing={handleRegister}
          value={confirmPassword}
          onChangeText={(text) => {
            setConfirmPassword(text);
            if (fieldErrors.confirmPassword) {
              setFieldErrors((prev) => ({ ...prev, confirmPassword: undefined }));
            }
          }}
          rightIcon={showConfirmPassword ? 'eye-off' : 'eye'}
          onRightIconPress={() => setShowConfirmPassword((prev) => !prev)}
          rightIconLabel={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
          error={fieldErrors.confirmPassword}
        />

        <AppText variant="caption" tone="muted" style={styles.simulationNote}>
          Note: Registration uses DummyJSON&apos;s simulated /users/add API and does not permanently
          store accounts on the server.
        </AppText>

        <Button
          testID="register-submit-button"
          label="Create account"
          onPress={handleRegister}
          loading={isLoading}
          style={styles.submitButton}
        />
      </View>

      <Pressable
        testID="go-to-login-button"
        onPress={() => navigation.navigate('Login')}
        accessibilityRole="button"
        accessibilityLabel="Return to Sign in"
        style={styles.footerLink}
      >
        <AppText variant="caption" tone="secondary">
          Already have an account?{' '}
          <AppText variant="caption" tone="accent" style={styles.footerLinkAccent}>
            Sign in
          </AppText>
        </AppText>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  heroCopy: {
    marginTop: 18,
    marginBottom: 22,
  },
  subtitle: {
    marginTop: 6,
  },
  banner: {
    marginBottom: 14,
    padding: 12,
  },
  bannerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  bannerText: {
    flex: 1,
  },
  form: {
    gap: 14,
  },
  simulationNote: {
    marginTop: 2,
    lineHeight: 17,
  },
  submitButton: {
    marginTop: 6,
  },
  footerLink: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
  },
  footerLinkAccent: {
    fontWeight: '700',
  },
});
