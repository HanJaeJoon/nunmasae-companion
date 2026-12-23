import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { cubicBezier, useReducedMotion } from 'react-native-reanimated';

import { useAppColors } from '@/lib/colors';
import { motion, radius, space, type } from '@/lib/tokens';

const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

type ButtonProps = {
  /** 버튼 글자. 스크린 리더 이름으로도 읽힌다. */
  title: string;
  onPress: () => void;
  /** primary(기본)는 화면의 기본 동작 하나, tonal은 그보다 약한 동작. */
  variant?: 'primary' | 'tonal';
  /** true면 회색 면으로 바뀌고 눌리지 않는다. 다음에 할 일을 알리는 글자일 수 있어 흐리게 하지 않는다. */
  disabled?: boolean;
  /** 바깥 터치 영역에 마지막으로 병합된다. 여백과 배치 조정용이며 색은 바꾸지 않는다. */
  style?: StyleProp<ViewStyle>;
};

/** 알약 모양 버튼. 부모 폭을 채우므로 내용 폭만 쓰려면 style에 alignSelf를 준다. */
export function Button({ title, onPress, variant = 'primary', disabled = false, style }: ButtonProps) {
  const colors = useAppColors();
  const reducedMotion = useReducedMotion();
  const look = disabled
    ? { face: colors.rule, pressed: colors.rule, border: colors.border, ink: colors.subtext }
    : variant === 'primary'
      ? { face: colors.primary, pressed: colors.primaryPressed, border: 'transparent', ink: colors.onPrimary }
      : // tint는 바탕과 거의 같은 밝기라 테두리가 없으면 버튼 면이 보이지 않는다.
        { face: colors.tint, pressed: colors.pressed, border: colors.accent, ink: colors.accent };
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={style}
    >
      {({ pressed }) => (
        // 바깥 Pressable은 줄이지 않아 누르는 동안에도 터치 영역이 그대로다.
        <Animated.View
          style={[
            styles.face,
            {
              backgroundColor: pressed ? look.pressed : look.face,
              borderColor: look.border,
              transform: [{ scale: pressed && !reducedMotion ? 0.97 : 1 }],
              transitionProperty: 'transform',
              transitionDuration: motion.fast,
              transitionTimingFunction: EASE_OUT,
            },
          ]}
        >
          <Text style={[styles.title, { color: look.ink }]}>{title}</Text>
        </Animated.View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  face: {
    // 화면의 기본 동작이라 최소 터치 타깃(48)보다 조금 높게 둔다.
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.xl,
    paddingVertical: space.sm,
    borderRadius: radius.pill,
    // 테두리가 보이지 않는 primary도 같은 두께를 차지해 높이가 같다.
    borderWidth: 1,
  },
  title: {
    ...type.body,
    fontWeight: type.label.fontWeight,
    textAlign: 'center',
  },
});
