// 이 앱만의 값을 모아둔 단일 지점.
//
// 스타터를 복제해 새 앱을 만들 때 여기와 app.json 만 고치면 브랜딩이 끝난다.
// kit/ 은 이 값들을 인자나 prop 으로 받으므로 kit 안에는 앱 고유 값이 없다.

const SOURCE_URL = 'https://github.com/HanJaeJoon/nunmasae-companion';

export const BRANDING = {
  /** 화면 헤더에 표시되는 이름. app.json 의 expo.name 과 맞춘다. */
  appName: 'Nunmasae Companion',

  /** 선택된 버튼 배경에 쓰이는 대표 색. */
  brandColor: '#2F6F6A',

  /**
   * AsyncStorage 키 접두사.
   *
   * 앱마다 달라야 한다. 같은 기기에 여러 마이크로앱이 깔려도
   * 각자 별개의 저장 공간이므로 충돌하지는 않지만,
   * 접두사를 두면 로그와 디버깅에서 어느 앱의 값인지 바로 보인다.
   */
  storageKeyPrefix: 'nunmasae-companion',

  /** 설정 화면에서 여는 개인정보처리방침. Play 등록 정보의 URL 과 같아야 한다. */
  privacyPolicyUrl: 'https://whochoolab.github.io/nunmasae-companion-privacy/',

  sourceUrl: SOURCE_URL,

  /** 틀린 정보 알리기. 메일은 Play 등록 정보의 개발자 연락처와 같다. */
  newIssueUrl: `${SOURCE_URL}/issues/new`,
  contactEmail: 'jj2726@gmail.com',
} as const;

/** 브랜드 색에서 파생돼 kit/theme 의 기본 팔레트를 덮어쓰는 값. */
export const THEME_OVERRIDES = {
  light: { background: '#f3f1ec', text: '#262b2a', subtext: '#5c6462', border: '#e4e0d8', bannerBg: '#e3eeec' },
  dark: {
    background: '#111413',
    card: '#1a1f1e',
    text: '#eef1f0',
    subtext: '#a9b1af',
    border: '#2e3735',
    bannerBg: '#15302d',
    faint: '#949494',
  },
} as const;

/**
 * 앱 전용 색 역할. 종이색 바탕 위 흰 카드에, 채움은 브랜드 청록을 가장 중요한 것에만 쓴다.
 * - panel 카드 면, rule 카드 안 구분선, outline 입력란과 라디오 경계(바탕, 카드와 3:1 이상), pressed 눌림 톤
 * - tint 선택된 행 배경, newBg/newInk New 표식
 * - majorBg/majorInk/majorBar 주요 반전 표식과 가림 블록. 청록과 구별되는 호박색
 * - spineEmpty 안 읽은 책등, spineRead 고르지 않은 권 행의 읽은 책등(accent 를 아끼려고 회색)
 * - band/onBand/onBandMuted 채운 진행 카드와 그 위 글자, bandSpineEmpty/bandChip 그 위 빈 책등과 알약
 * - primary/onPrimary/primaryPressed 채움 버튼, 선택 칩, 선택 세그먼트
 */
export const SURFACES = {
  light: {
    panel: '#ffffff',
    rule: '#ece9e2',
    outline: '#848d8b',
    pressed: '#eef2f0',
    tint: '#e6f1ee',
    newBg: '#d3e6e2',
    newInk: '#1f4f4b',
    majorBg: '#f6e7c8',
    majorInk: '#7a4a06',
    majorBar: '#e6cf9d',
    spineEmpty: '#d3dedb',
    spineRead: '#97a29f',
    band: '#2F6F6A',
    onBand: '#ffffff',
    onBandMuted: '#dcebe8',
    bandSpineEmpty: 'rgba(255,255,255,0.28)',
    // 이보다 밝으면 알약 위 흰 글자의 대비가 4.5:1에 못 미친다.
    bandChip: 'rgba(255,255,255,0.11)',
    primary: '#2F6F6A',
    onPrimary: '#ffffff',
    primaryPressed: '#275d59',
    segment: '#e6f1ee',
  },
  dark: {
    panel: '#1a1f1e',
    rule: '#27302e',
    outline: '#6f7a78',
    pressed: '#232c2a',
    tint: '#1e3b38',
    newBg: '#1e3b38',
    newInk: '#a4d6cf',
    majorBg: '#3a2e14',
    majorInk: '#ecc46f',
    majorBar: '#57461f',
    spineEmpty: '#3d4a47',
    spineRead: '#7b8684',
    band: '#1f4b47',
    onBand: '#ffffff',
    onBandMuted: '#b9d6d1',
    bandSpineEmpty: 'rgba(255,255,255,0.28)',
    bandChip: 'rgba(255,255,255,0.16)',
    primary: '#7DBDB5',
    onPrimary: '#0d2422',
    primaryPressed: '#6aa9a1',
    segment: '#303a38',
  },
} as const;

/** 글자와 테두리에 쓰는 브랜드 색. 다크 배경에서는 brandColor 대비가 낮아 밝힌 색을 쓴다. */
export const ACCENT = {
  light: '#2F6F6A',
  dark: '#7DBDB5',
} as const;

export function storageKey(name: string): string {
  return `${BRANDING.storageKeyPrefix}:${name}`;
}
