import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import { useResponsiveLayout } from '../../hooks/useResponsiveLayout';
import { NebulaBackground } from './NebulaBackground';

interface ScreenContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  padded?: boolean;
  keyboardAvoiding?: boolean;
  edges?: Edge[];
  contentContainerStyle?: StyleProp<ViewStyle>;
  style?: StyleProp<ViewStyle>;
}

export function ScreenContainer({
  children,
  scrollable = false,
  padded = true,
  keyboardAvoiding = false,
  edges = ['top', 'left', 'right'],
  contentContainerStyle,
  style,
}: ScreenContainerProps) {
  const { horizontalPadding, maxContentWidth } = useResponsiveLayout();
  const paddingX = padded ? horizontalPadding : 0;

  const responsiveFrameStyle: ViewStyle = maxContentWidth
    ? {
        width: '100%',
        maxWidth: maxContentWidth,
        alignSelf: 'center',
      }
    : { width: '100%' };

  const body = scrollable ? (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContent,
        { paddingHorizontal: paddingX },
        responsiveFrameStyle,
        contentContainerStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View
      style={[
        styles.flex,
        { paddingHorizontal: paddingX },
        responsiveFrameStyle,
        contentContainerStyle,
      ]}
    >
      {children}
    </View>
  );

  const wrappedBody = keyboardAvoiding ? (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {body}
    </KeyboardAvoidingView>
  ) : (
    body
  );

  return (
    <NebulaBackground style={style}>
      <SafeAreaView style={styles.flex} edges={edges}>
        {wrappedBody}
      </SafeAreaView>
    </NebulaBackground>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 32,
  },
});
