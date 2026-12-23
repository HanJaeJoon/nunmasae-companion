import { StyleSheet, View } from 'react-native';

type GlyphProps = {
  /** 선 색. */
  color: string;
  /** 정사각형 한 변(dp). */
  size?: number;
};

// 모두 장식이다. 뜻은 감싸는 버튼이나 행의 이름과 상태로 알린다.
const HIDDEN = { accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;
const STROKE = 2;

/** 돋보기. 검색란 앞에 둔다. */
export function SearchGlyph({ color, size = 18 }: GlyphProps) {
  const lens = Math.round(size * 0.78);
  // 손잡이는 원의 오른쪽 아래 45도 지점(살짝 겹침)에서 상자 모서리까지다.
  const from = (lens / 2) * (1 + Math.SQRT1_2) - 1;
  const to = size - 1;
  const length = (to - from) * Math.SQRT2;
  const center = (from + to) / 2;
  return (
    <View {...HIDDEN} style={{ width: size, height: size }}>
      <View style={{ width: lens, height: lens, borderRadius: lens / 2, borderWidth: STROKE, borderColor: color }} />
      <View
        style={[
          styles.bar,
          {
            width: length,
            left: center - length / 2,
            top: center - STROKE / 2,
            backgroundColor: color,
            transform: [{ rotate: '45deg' }],
          },
        ]}
      />
    </View>
  );
}

/** 지우기, 닫기 X. */
export function CloseGlyph({ color, size = 14 }: GlyphProps) {
  // 45도로 눕힌 막대가 상자를 대각선으로 채우는 길이.
  const length = size * Math.SQRT2;
  return (
    <View {...HIDDEN} style={{ width: size, height: size }}>
      {['45deg', '-45deg'].map((rotate) => (
        <View
          key={rotate}
          style={[
            styles.bar,
            {
              width: length,
              left: (size - length) / 2,
              top: (size - STROKE) / 2,
              backgroundColor: color,
              transform: [{ rotate }],
            },
          ]}
        />
      ))}
    </View>
  );
}

/** 선택 표시 체크. 24dp 원 안에는 기본 크기를 쓴다. */
export function CheckGlyph({ color, size = 13 }: GlyphProps) {
  return (
    <View {...HIDDEN} style={[styles.checkBox, { width: size, height: size }]}>
      <View
        style={{
          width: Math.round(size * 0.45),
          height: Math.round(size * 0.85),
          borderRightWidth: STROKE,
          borderBottomWidth: STROKE,
          borderColor: color,
          // 오른쪽과 아래 테두리만 보여 획의 중심이 박스 중심보다 낮으므로 그만큼 올린다.
          transform: [{ translateY: -size * 0.15 }, { rotate: '45deg' }],
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    height: STROKE,
    borderRadius: STROKE / 2,
  },
  checkBox: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
