import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/lib/colors';
import { useSettings } from '@/lib/settings';
import { space, TOUCH, type } from '@/lib/tokens';

// 적응형 아이콘용 그림이라 안전 영역 여백이 넓다. 크게 그리고 잘라 마크만 24px 안에 남긴다.
const MARK = require('../../assets/images/android-icon-monochrome.png');

/** 제품 표식(레콘 마크)과 앱 이름 한 줄. 오른쪽에 동작 하나를 둘 수 있다. color는 표식과 이름 색(기본 text). */
export function BrandRow({ children, color }: { children?: ReactNode; color?: string }) {
  const { t } = useSettings();
  const colors = useAppColors();
  const ink = color ?? colors.text;
  return (
    <View style={styles.row}>
      <View style={styles.markBox}>
        <Image source={MARK} style={[styles.mark, { tintColor: ink }]} />
      </View>
      <Text accessibilityRole="header" style={[styles.name, { color: ink }]} numberOfLines={2}>
        {t('appName')}
      </Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: TOUCH,
  },
  markBox: {
    width: 24,
    height: 24,
    overflow: 'hidden',
  },
  mark: {
    position: 'absolute',
    left: -13,
    top: -13,
    width: 50,
    height: 50,
  },
  name: {
    ...type.label,
    flex: 1,
  },
});
