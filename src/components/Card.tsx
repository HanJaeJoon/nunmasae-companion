import type { ReactNode } from 'react';
import { StyleSheet, useColorScheme, View, type StyleProp, type ViewStyle } from 'react-native';

import { useAppColors } from '@/lib/colors';
import { radius, shadow } from '@/lib/tokens';

type CardProps = {
  /** 카드 내용. 안쪽 여백은 없으므로 내용이나 style로 준다. */
  children: ReactNode;
  /** 마지막에 병합된다. 여백과 배치 조정용. */
  style?: StyleProp<ViewStyle>;
};

/** 바탕 위에 놓는 흰 카드. 넘치는 내용은 모서리에 맞춰 잘린다. */
export function Card({ children, style }: CardProps) {
  const colors = useAppColors();
  const dark = useColorScheme() === 'dark';
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.panel, borderColor: colors.border },
        // 어두운 바탕에서는 그림자가 보이지 않고 테두리만으로 구분된다.
        !dark && { boxShadow: shadow.card },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
});
