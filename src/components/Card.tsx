import type { ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useAppColors } from '@/lib/colors';
import { radius } from '@/lib/tokens';

type CardProps = {
  /** 카드 내용. 안쪽 여백은 없으므로 내용이나 style로 준다. */
  children: ReactNode;
  /** 마지막에 병합된다. 여백과 배치 조정용. */
  style?: StyleProp<ViewStyle>;
};

/** 바탕 위에 놓는 흰 카드. 넘치는 내용은 모서리에 맞춰 잘린다. */
export function Card({ children, style }: CardProps) {
  const colors = useAppColors();
  return (
    <View style={[styles.card, { backgroundColor: colors.panel, borderColor: colors.border }, style]}>{children}</View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
});
