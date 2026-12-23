import { StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/lib/colors';
import { useSettings } from '@/lib/settings';
import { radius, space, type } from '@/lib/tokens';

/** NewBadge와 MajorBadge가 함께 쓰는 알약 모양. */
export function Badge({ label, background, ink }: { label: string; background: string; ink: string }) {
  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <Text style={[styles.text, { color: ink }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function NewBadge() {
  const { t } = useSettings();
  const colors = useAppColors();
  return <Badge label={t('newBadge')} background={colors.newBg} ink={colors.newInk} />;
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    flexShrink: 0,
    minHeight: 20,
    justifyContent: 'center',
    borderRadius: radius.pill,
    paddingHorizontal: space.sm,
  },
  text: type.badge,
});
