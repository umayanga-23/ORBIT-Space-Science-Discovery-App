import React, { useState } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { isSafeExternalUrl } from '../../utils/formatters';

interface ArticleImageProps {
  uri?: string | null;
  style?: StyleProp<ViewStyle>;
  fallbackSize?: 'sm' | 'lg';
  accessibilityLabel?: string;
}

export function ArticleImage({
  uri,
  style,
  fallbackSize = 'sm',
  accessibilityLabel,
}: ArticleImageProps) {
  const theme = useTheme();
  const [failedUri, setFailedUri] = useState<string | null>(null);

  const failed = Boolean(uri) && failedUri === uri;
  const canRenderRemote = !failed && isSafeExternalUrl(uri);
  const planetDiameter = fallbackSize === 'lg' ? 112 : 44;
  const moonDiameter = fallbackSize === 'lg' ? 34 : 12;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: theme.colors.surfaceThumbnail },
        style,
      ]}
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
    >
      {canRenderRemote && uri ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          transition={200}
          cachePolicy="memory-disk"
          onError={() => setFailedUri(uri)}
        />
      ) : (
        <View style={styles.fallbackWrap} testID="article-image-fallback">
          <View
            style={{
              width: planetDiameter,
              height: planetDiameter,
              borderRadius: planetDiameter / 2,
              backgroundColor: theme.colors.accentSecondary,
              position: 'relative',
            }}
          >
            <View
              style={{
                width: moonDiameter,
                height: moonDiameter,
                borderRadius: moonDiameter / 2,
                backgroundColor: theme.colors.accent,
                position: 'absolute',
                top: fallbackSize === 'lg' ? 16 : 6,
                left: fallbackSize === 'lg' ? 20 : 8,
              }}
            />
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fallbackWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
