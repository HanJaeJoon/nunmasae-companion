import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookShelf } from '@/components/BookShelf';
import { BrandRow } from '@/components/BrandRow';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { CheckGlyph } from '@/components/Glyphs';
import { HeaderBar } from '@/components/HeaderBar';
import { useAppColors } from '@/lib/colors';
import { BOOK_NUMBERS, BOOKS, progressChange, secondaryLocale, type Progress } from '@/lib/entries';
import { useSettings } from '@/lib/settings';
import { radius, space, type } from '@/lib/tokens';

// 고른 권이 지금 진행과 어떻게 다른지에 따른 하단 버튼과 안내 문구의 번역 키.
const FOOTER: Record<ReturnType<typeof progressChange>, { button: string; hint?: string }> = {
  none: { button: 'chooseBook' },
  first: { button: 'startWith', hint: 'progressHintOpen' },
  same: { button: 'keepProgress' },
  raise: { button: 'applyProgress', hint: 'progressHintRaise' },
  lower: { button: 'applyProgress', hint: 'progressHintLower' },
};

export default function ProgressScreen() {
  const { hydrated, progress, locale, setProgress, t } = useSettings();
  const colors = useAppColors();
  const insets = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const [picked, setPicked] = useState<Progress | null>(null);
  // 적용하면 progress가 먼저 바뀌므로, 화면이 닫히는 동안 문구와 머리가 바뀌지 않게 직전 값을 붙잡는다.
  const [applied, setApplied] = useState<{ from: Progress | null } | null>(null);

  if (!hydrated) return null;

  const from = applied ? applied.from : progress;
  const selected = picked ?? from;
  const change = progressChange(from, selected);
  const footer = FOOTER[change];
  const hint = footer.hint && t(footer.hint, { n: selected });

  // 첫 실행에는 뒤로 갈 곳이 없으므로 앱 소개를 함께 보인다. 진행 변경은 간결하게.
  const changing = from !== null && router.canGoBack();
  const showEnglish = secondaryLocale(locale) !== null;
  // 380dp보다 좁으면 행의 책등까지 둘 때 영문 줄이 두 줄로 꺾일 수 있다. 고른 권은 제목 옆 책등이 보여 준다.
  const showRowShelf = width >= 380;
  // 글자를 크게 키우면 안내까지 고정한 하단 영역이 화면을 채워 라디오 행이 1~2개만 보인다.
  const pinHint = fontScale < 1.5;
  const hintRegion = (
    // 안내가 없을 때도 남겨 둬야 새로 들어온 문구를 TalkBack이 변화로 읽는다.
    <View accessibilityLiveRegion="polite" collapsable={false}>
      {hint && <Text style={[styles.hint, { color: colors.subtext }]}>{hint}</Text>}
    </View>
  );

  const apply = () => {
    if (selected === null || applied) return;
    setApplied({ from });
    if (change !== 'same') setProgress(selected);
    // 첫 실행은 index 가 Redirect 로 이 화면을 띄워 뒤로 갈 곳이 없다.
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {changing ? (
          <HeaderBar />
        ) : (
          <View style={[styles.intro, { backgroundColor: colors.band }]}>
            <BrandRow color={colors.onBand} />
            <Text style={[type.body, { color: colors.onBand }]}>{t('appTagline')}</Text>
          </View>
        )}

        <View style={styles.head}>
          <View style={styles.headText}>
            <Text accessibilityRole="header" style={[type.title, { color: colors.text }]}>
              {t('progressTitle')}
            </Text>
            <Text style={[type.body, { color: colors.subtext }]}>{t('progressSubtitle')}</Text>
          </View>
          <BookShelf read={selected ?? 0} size={32} />
        </View>

        <Card>
          <View accessibilityRole="radiogroup" accessibilityLabel={t('progressTitle')}>
            {BOOK_NUMBERS.map((n, i) => {
              const checked = n === selected;
              return (
                <Pressable
                  key={n}
                  accessibilityRole="radio"
                  accessibilityState={{ checked }}
                  onPress={() => setPicked(n)}
                  style={({ pressed }) => [
                    styles.row,
                    (pressed || checked) && { backgroundColor: checked ? colors.tint : colors.pressed },
                  ]}
                >
                  {/* 선택 행의 경계는 tint가 구분한다. 들여쓴 구분선을 겹치면 왼쪽 끝에 틈이 보인다. */}
                  {i > 0 && !checked && BOOK_NUMBERS[i - 1] !== selected && (
                    <View style={[styles.rule, { backgroundColor: colors.rule }]} />
                  )}
                  {showRowShelf && (
                    // 행 글자와 같은 정보라 라디오 사이에 따로 멈추지 않게 숨긴다.
                    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                      <BookShelf
                        read={n}
                        size={20}
                        fill={checked ? colors.accent : colors.spineRead}
                        ground={checked ? colors.tint : colors.panel}
                      />
                    </View>
                  )}
                  <View style={styles.rowText}>
                    <Text style={[type.heading, { color: colors.text }]}>
                      {t('bookLabel', { n })}
                      {!showEnglish && <Text style={styles.regular}>{'  ' + BOOKS[n].ko}</Text>}
                    </Text>
                    {showEnglish && (
                      <>
                        <Text style={[type.sub, { color: colors.text }]}>{BOOKS[n].ko}</Text>
                        <Text style={[type.sub, { color: BOOKS[n].en ? colors.text : colors.subtext }]}>
                          {BOOKS[n].en ?? t('englishNotYet')}
                        </Text>
                      </>
                    )}
                  </View>
                  {/* 배경 색조만으로는 구분이 약해 모양으로도 선택을 알린다. */}
                  <View
                    style={[
                      styles.radio,
                      checked ? { backgroundColor: colors.primary } : { borderWidth: 2, borderColor: colors.outline },
                    ]}
                  >
                    {checked && <CheckGlyph color={colors.onPrimary} />}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </Card>

        {!changing && <Text style={[type.sub, { color: colors.subtext }]}>{t('disclaimer')}</Text>}
        {!pinHint && hintRegion}
      </ScrollView>

      <View style={[styles.footer, { borderTopColor: colors.rule, paddingBottom: insets.bottom + space.md }]}>
        {pinHint && hintRegion}
        <Button
          title={t(footer.button, { n: selected })}
          variant={change === 'same' ? 'tonal' : 'primary'}
          disabled={change === 'none'}
          onPress={apply}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: space.lg,
    paddingBottom: space.xl,
    gap: space.lg,
  },
  intro: {
    marginVertical: space.sm,
    paddingHorizontal: space.lg,
    paddingTop: space.sm,
    paddingBottom: space.lg,
    borderRadius: radius.xl,
  },
  head: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: space.lg,
  },
  headText: {
    flex: 1,
    gap: space.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 72,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  rule: {
    position: 'absolute',
    top: 0,
    left: space.lg,
    right: 0,
    height: 1,
  },
  rowText: {
    flex: 1,
  },
  regular: {
    fontWeight: type.body.fontWeight,
  },
  radio: {
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  footer: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    borderTopWidth: 1,
  },
  hint: {
    ...type.sub,
    paddingBottom: space.md,
  },
});
