import React from 'react';
import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';
import { Button } from './Button';
import { Card } from './Card';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Scanning deep space...' }: LoadingStateProps) {
  const theme = useTheme();
  return (
    <View style={styles.centered} accessibilityRole="progressbar">
      <ActivityIndicator size="large" color={theme.colors.accentText} />
      <AppText variant="body" tone="secondary" style={styles.message}>
        {message}
      </AppText>
    </View>
  );
}

interface EmptyStateProps {
  icon?: keyof typeof Feather.glyphMap;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon = 'compass',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const theme = useTheme();
  return (
    <Card style={styles.stateCard}>
      <View style={[styles.iconBadge, { backgroundColor: theme.colors.accentSoft }]}>
        <Feather name={icon} size={24} color={theme.colors.accentText} />
      </View>
      <AppText variant="h3" style={styles.stateTitle}>
        {title}
      </AppText>
      <AppText variant="body" tone="secondary" style={styles.stateDescription}>
        {description}
      </AppText>
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          variant="secondary"
          fullWidth={false}
          style={styles.stateAction}
        />
      ) : null}
    </Card>
  );
}

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
}

export function ErrorState({
  title = 'Signal interrupted',
  description = 'We could not load this content right now. Check your connection and try again.',
  onRetry,
}: ErrorStateProps) {
  const theme = useTheme();
  return (
    <Card style={styles.stateCard}>
      <View
        style={[
          styles.iconBadge,
          { backgroundColor: 'rgba(248, 113, 113, 0.14)' },
        ]}
      >
        <Feather name="wifi-off" size={24} color={theme.colors.error} />
      </View>
      <AppText variant="h3" style={styles.stateTitle}>
        {title}
      </AppText>
      <AppText variant="body" tone="secondary" style={styles.stateDescription}>
        {description}
      </AppText>
      {onRetry ? (
        <Button
          label="Try again"
          onPress={onRetry}
          icon="refresh-cw"
          fullWidth={false}
          style={styles.stateAction}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  centered: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  message: {
    marginTop: 12,
    textAlign: 'center',
  },
  stateCard: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 20,
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  stateTitle: {
    textAlign: 'center',
    marginBottom: 6,
  },
  stateDescription: {
    textAlign: 'center',
  },
  stateAction: {
    marginTop: 16,
  },
});
