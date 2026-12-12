import React, { useState } from 'react';
import { Feather } from '@expo/vector-icons';
import {
  Pressable,
  StyleSheet,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useTheme } from '../../theme';
import { AppText } from './AppText';

interface TextInputFieldProps extends TextInputProps {
  label?: string;
  leftIcon?: keyof typeof Feather.glyphMap;
  rightIcon?: keyof typeof Feather.glyphMap;
  onRightIconPress?: () => void;
  rightIconLabel?: string;
  error?: string | null;
  containerStyle?: StyleProp<ViewStyle>;
}

export function TextInputField({
  label,
  leftIcon,
  rightIcon,
  onRightIconPress,
  rightIconLabel,
  error,
  containerStyle,
  onFocus,
  onBlur,
  style,
  ...rest
}: TextInputFieldProps) {
  const theme = useTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? theme.colors.error
    : focused
      ? theme.colors.accent
      : theme.colors.border;

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label ? (
        <AppText variant="label" tone="secondary" style={styles.label}>
          {label}
        </AppText>
      ) : null}
      <View
        style={[
          styles.inputRow,
          {
            minHeight: theme.dimensions.inputHeight,
            borderRadius: theme.radius.input,
            backgroundColor: theme.colors.surface,
            borderColor,
          },
        ]}
      >
        {leftIcon ? (
          <Feather
            name={leftIcon}
            size={theme.dimensions.iconSizeMd}
            color={error ? theme.colors.error : theme.colors.accentText}
            style={styles.leftIcon}
          />
        ) : null}
        <TextInput
          placeholderTextColor={theme.colors.textSecondary}
          selectionColor={theme.colors.accent}
          style={[
            styles.input,
            theme.typography.body,
            { color: theme.colors.textPrimary },
            style,
          ]}
          onFocus={(e) => {
            setFocused(true);
            onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            onBlur?.(e);
          }}
          {...rest}
        />
        {rightIcon ? (
          <Pressable
            onPress={onRightIconPress}
            accessibilityRole="button"
            accessibilityLabel={rightIconLabel ?? 'Input action'}
            hitSlop={8}
            style={styles.rightAction}
          >
            <Feather
              name={rightIcon}
              size={theme.dimensions.iconSizeMd}
              color={theme.colors.textSecondary}
            />
          </Pressable>
        ) : null}
      </View>
      {error ? (
        <AppText
          variant="caption"
          tone="error"
          accessibilityLiveRegion="polite"
          style={styles.errorText}
        >
          {error}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    marginBottom: 6,
    marginLeft: 4,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  leftIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    paddingVertical: 12,
  },
  rightAction: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: -10,
  },
  errorText: {
    marginTop: 5,
    marginLeft: 4,
  },
});
