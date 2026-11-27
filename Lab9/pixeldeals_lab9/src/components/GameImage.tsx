import { useState } from 'react';
import { Image, StyleSheet, Text, View, type ImageStyle, type StyleProp } from 'react-native';

import { colors } from '@/constants/theme';

type GameImageProps = {
  uri: string | null;
  style: StyleProp<ImageStyle>;
  iconSize?: number;
};

// Изображение игры с fallback: нет imageUri или файл отсутствует → placeholder, без crash
export function GameImage({ uri, style, iconSize = 48 }: GameImageProps) {
  const [failed, setFailed] = useState(false);

  if (!uri || failed) {
    return (
      <View style={[style as object, styles.placeholder]}>
        <Text style={{ fontSize: iconSize }}>🎮</Text>
      </View>
    );
  }
  return <Image source={{ uri }} style={style} onError={() => setFailed(true)} />;
}

const styles = StyleSheet.create({
  placeholder: {
    backgroundColor: colors.surfaceAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
