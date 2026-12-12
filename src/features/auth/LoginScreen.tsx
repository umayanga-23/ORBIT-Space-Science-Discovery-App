import React, { useEffect, useState } from 'react';
import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AccessibilityInfo, Image, Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import {
  AppText,
  Button,
  Card,
  OrbitHeader,
  ScreenContainer,
  TextInputField,
} from '../../components';
import { useLoginMutation } from '../../services/api/authApi';
import { secureTokenStorage } from '../../services/storage/secureTokenStorage';
import { useAppDispatch } from '../../store';
import { useTheme } from '../../theme';
import type { AuthStackParamList } from '../../types/navigation';
import {
  extractApiErrorMessage,
  validateLoginForm,
  type LoginFormErrors,
} from '../../utils/validation';
import { setAuthenticatedUser } from './authSlice';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

const DEMO_USERNAME = 'emilys';
const DEMO_PASS_VALUE = 'emilyspass';
const LOGIN_PLANET_IMAGE = require('../../../assets/login-planet.jpg');

export function LoginScreen({ navigation, route }: Props) {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const reduceMotion = useReducedMotion();
  const [login, { isLoading }] = useLoginMutation();

  const floatY = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      floatY.value = 0;
      return;
    }
    floatY.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 2400 }),
        withTiming(0, { duration: 2400 })
      ),
      -1,
      true
    );
  }, [floatY, reduceMotion]);

  const animatedEmblemStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<LoginFormErrors>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const registeredNotice = route.params?.registeredNotice;

  const handleUseDemoAccount = () => {
    setUsername(DEMO_USERNAME);
    setPassword(DEMO_PASS_VALUE);
    setFieldErrors({});
    setApiError(null);
  };

  const handleSignIn = async () => {
    setApiError(null);
    const errors = validateLoginForm({ username, password });
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      return;
    }

    try {
      const result = await login({
        username: username.trim(),
        password,
        expiresInMins: 60,
      }).unwrap();

      await secureTokenStorage.saveTokens({
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      });

      dispatch(
        setAuthenticatedUser({
          id: result.id,
          username: result.username,
          email: result.email,
          firstName: result.firstName,
          lastName: result.lastName,
          gender: result.gender,
          image: result.image,
        })
      );
    } catch (err) {
      const message = extractApiErrorMessage(
        err,
        'Unable to sign in. Please check your credentials and try again.'
      );
      setApiError(message);
      AccessibilityInfo.announceForAccessibility(message);
    }
  };

  return (
    <ScreenContainer scrollable keyboardAvoiding edges={['top', 'bottom', 'left', 'right']}>
      <OrbitHeader />

      <View
        style={styles.emblemWrapper}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <Animated.View style={[styles.planetCardOuter, animatedEmblemStyle]}>
          <LinearGradient
            colors={
              theme.mode === 'dark'
                ? ['rgba(64, 214, 242, 0.75)', 'rgba(132, 90, 242, 0.55)', 'rgba(64, 110, 242, 0.45)']
                : ['rgba(64, 110, 242, 0.5)', 'rgba(14, 116, 144, 0.45)', 'rgba(124, 77, 255, 0.4)']
            }
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.planetBorderGradient}
          >
            <View style={styles.planetImageFrame}>
              <Image
                source={LOGIN_PLANET_IMAGE}
                style={styles.planetImage}
                resizeMode="cover"
                accessible={false}
              />
            </View>
          </LinearGradient>
        </Animated.View>
      </View>

      <View style={styles.heroCopy}>
        <AppText variant="display">Your universe{'\n'}starts here.</AppText>
        <AppText variant="body" tone="secondary" style={styles.subtitle}>
          Discover the latest stories beyond Earth.
        </AppText>
      </View>

      {registeredNotice ? (
        <Card style={[styles.banner, { borderColor: theme.colors.accent }]}>
          <View style={styles.bannerRow}>
            <Feather name="info" size={18} color={theme.colors.accentText} />
            <AppText variant="caption" style={styles.bannerText}>
              {registeredNotice}
            </AppText>
          </View>
        </Card>
      ) : null}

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
          testID="login-username-input"
          label="Username"
          leftIcon="user"
          placeholder="e.g. emilys"
          autoCapitalize="none"
          autoCorrect={false}
          textContentType="username"
          returnKeyType="next"
          value={username}
          onChangeText={(text) => {
            setUsername(text);
            if (fieldErrors.username) {
              setFieldErrors((prev) => ({ ...prev, username: undefined }));
            }
          }}
          error={fieldErrors.username}
        />

        <TextInputField
          testID="login-password-input"
          label="Password"
          leftIcon="lock"
          placeholder="Enter your password"
          secureTextEntry={!showPassword}
          autoCapitalize="none"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={handleSignIn}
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

        <View style={styles.helperRow}>
          <Pressable
            testID="demo-credentials-button"
            onPress={handleUseDemoAccount}
            accessibilityRole="button"
            accessibilityLabel="Fill DummyJSON demo credentials"
            style={styles.helperButton}
          >
            <AppText variant="caption" tone="accent" style={styles.helperText}>
              Use DummyJSON demo account
            </AppText>
          </Pressable>
        </View>

        <Button
          testID="login-submit-button"
          label="Sign in"
          onPress={handleSignIn}
          loading={isLoading}
          style={styles.submitButton}
        />
      </View>

      <Pressable
        testID="go-to-register-button"
        onPress={() => navigation.navigate('Register')}
        accessibilityRole="button"
        accessibilityLabel="Create a new ORBIT account"
        style={styles.footerLink}
      >
        <AppText variant="caption" tone="secondary">
          New to ORBIT?{' '}
          <AppText variant="caption" tone="accent" style={styles.footerLinkAccent}>
            Create account
          </AppText>
        </AppText>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  emblemWrapper: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  planetCardOuter: {
    width: '100%',
    maxWidth: 280,
    shadowColor: '#40D6F2',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.32,
    shadowRadius: 18,
    elevation: 8,
  },
  planetBorderGradient: {
    borderRadius: 22,
    padding: 1.5,
  },
  planetImageFrame: {
    width: '100%',
    height: 148,
    borderRadius: 20.5,
    overflow: 'hidden',
    backgroundColor: '#050816',
  },
  planetImage: {
    width: '100%',
    height: '100%',
  },
  heroCopy: {
    marginBottom: 18,
  },
  subtitle: {
    marginTop: 8,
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
  helperRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: -6,
  },
  helperButton: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  helperText: {
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 4,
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
