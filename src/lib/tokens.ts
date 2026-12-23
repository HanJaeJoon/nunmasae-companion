import type { TextStyle } from 'react-native';

// 크기, 간격, 모서리, 모션의 단일 지점. 색은 branding.ts에 둔다.

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const radius = { sm: 8, md: 12, lg: 16, xl: 20, pill: 999 } as const;

/** Android 최소 터치 타깃(dp). */
export const TOUCH = 48;

export const type = {
  /** 항목 이름 */
  display: { fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -0.4 },
  /** 화면 제목 */
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700', letterSpacing: -0.3 },
  /** 진행 카드의 권 이름 */
  headline: { fontSize: 22, lineHeight: 28, fontWeight: '700' },
  /** 행 제목 */
  heading: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  /** 사실 문장 */
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' },
  /** 버튼, 탭, 칩 */
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' },
  /** 보조 줄 */
  sub: { fontSize: 14, lineHeight: 20, fontWeight: '400' },
  /** 구획 이름 */
  overline: { fontSize: 12, lineHeight: 16, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase' },
  /** New, 주요 표식 */
  badge: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
} as const satisfies Record<string, TextStyle>;

/** ms. fast는 눌림과 토글, base는 등장. */
export const motion = { fast: 120, base: 220 } as const;

/** boxShadow 문자열. */
export const shadow = { card: '0 1px 2px rgba(20, 30, 28, 0.06)' } as const;
