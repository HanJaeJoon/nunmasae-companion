import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookShelf } from '@/components/BookShelf';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Chevron, HeaderBar } from '@/components/HeaderBar';
import { MajorBadge } from '@/components/MajorBadge';
import { NewBadge } from '@/components/NewBadge';
import { TYPE_KEYS } from '@/components/TypeLabel';
import { useAppColors } from '@/lib/colors';
import {
  BOOKS,
  ENTRIES,
  factSegments,
  firstAt,
  groupFactsByAt,
  isMasked,
  isNewFact,
  mentionedIn,
  secondaryLocale,
  visibleEntries,
  visibleFacts,
  type Fact,
  type Progress,
} from '@/lib/entries';
import { useSettings } from '@/lib/settings';
import { motion, radius, space, TOUCH, type } from '@/lib/tokens';

const DOT = 6;
// 가림 막대의 너비는 고정이다. 문장 길이에 맞추면 가린 내용의 분량이 샌다.
const MASK_BARS = ['100%', '62%'] as const;
// 레이아웃 애니메이션은 기본이 ReduceMotion.System이라 시스템의 애니메이션 삭제 설정을 따른다.
const REVEAL_IN = FadeIn.duration(motion.base).easing(Easing.bezier(0.23, 1, 0.32, 1));

export default function EntryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { hydrated, progress, newSince, locale, t } = useSettings();
  const colors = useAppColors();
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  // 드러낸 주요 사실. 저장하지 않으므로 화면을 벗어나면 다시 가려진다.
  const [revealed, setRevealed] = useState<ReadonlySet<Fact>>(new Set());
  // 누른 가림 행이 사라지면 TalkBack 포커스가 다른 가림 행으로 튀므로 드러난 문장으로 옮긴다.
  const [lastRevealed, setLastRevealed] = useState<Fact | null>(null);
  const focusRevealed = useCallback((node: Text | null) => {
    if (!node) return;
    // TalkBack이 사라진 행 대신 다른 행으로 포커스를 옮긴 뒤에 덮어써야 해서 늦춘다.
    const timer = setTimeout(() => AccessibilityInfo.sendAccessibilityEvent(node, 'focus'), 300);
    return () => clearTimeout(timer);
  }, []);
  const entry = ENTRIES.find((e) => e.id === id);
  const targets = useMemo(() => (progress !== null ? visibleEntries(ENTRIES, progress) : []), [progress]);
  const mentions = useMemo(
    () => (entry && progress !== null ? mentionedIn(entry, ENTRIES, progress, locale) : []),
    [entry, progress, locale],
  );

  if (!hydrated) return null;

  // 딥 링크로 진행 너머 항목에 바로 들어와도 이름조차 보이지 않게 한다.
  const visible = entry && progress !== null && firstAt(entry) <= progress;
  const other = secondaryLocale(locale);
  // 종족 항목이 아직 보이지 않으면 링크도 두지 않는다.
  const race = entry?.race && targets.find((e) => e.id === entry.race);
  // 표식 줄의 가운데. 20은 Badge의 minHeight다.
  const badgeCenter = Math.max(20, type.badge.lineHeight * fontScale) / 2;
  // 가림 블록 윗줄의 최소 높이. "눌러서 보기"가 다음 줄로 내려가도 첫 줄 높이가 같아 불릿이 어긋나지 않는다.
  const maskTopHeight = Math.max(20, type.label.lineHeight * fontScale);
  const openEntry = (target: string) => router.push({ pathname: '/entry/[id]', params: { id: target } });

  // 앱 안에서 왔으면 이미 스택에 있는 홈으로 돌아간다. replace는 홈을 두 번 쌓는다.
  const backToList = () => (router.canGoBack() ? router.dismissTo('/') : router.replace('/'));

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingBottom: space.xxl + insets.bottom }]}
    >
      <HeaderBar />

      {visible ? (
        <>
          <View style={styles.head}>
            {/* overline의 대문자 변환은 Android에서 문자열을 바꿔 TTS가 철자로 읽을 수 있어 원문을 이름으로 준다. */}
            <Text accessibilityLabel={t(TYPE_KEYS[entry.type])} style={[type.overline, { color: colors.accent }]}>
              {t(TYPE_KEYS[entry.type])}
            </Text>
            <Text accessibilityRole="header" style={[type.display, { color: colors.text }]}>
              {entry.name[locale]}
            </Text>
            {other && <Text style={[styles.otherName, { color: colors.subtext }]}>{entry.name[other]}</Text>}
            {race && (
              <Pressable accessibilityRole="link" onPress={() => openEntry(race.id)} style={styles.raceHit}>
                {({ pressed }) => (
                  <View style={[styles.racePill, { backgroundColor: pressed ? colors.pressed : colors.tint }]}>
                    <Text style={[type.label, { color: colors.accent }]}>{race.name[locale]}</Text>
                    <Chevron color={colors.accent} />
                  </View>
                )}
              </Pressable>
            )}
          </View>

          {/* 진행까지의 권만 묶여 나오므로 소제목 자체는 스포일러가 아니다. */}
          {groupFactsByAt(visibleFacts(entry, progress)).map((group) => (
            <Card key={group.at}>
              <View style={[styles.cardHead, { borderBottomColor: colors.rule }]}>
                {/* 바로 옆 제목이 같은 권을 말하므로 책등은 읽지 않는다. */}
                <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <BookShelf read={group.at} size={16} ground={colors.panel} />
                </View>
                <Text accessibilityRole="header" aria-level={2} style={[type.label, { color: colors.text }]}>
                  {t('bookLabel', { n: group.at })}
                </Text>
                <Text numberOfLines={1} style={[styles.bookTitle, { color: colors.subtext }]}>
                  {BOOKS[group.at as Progress].ko}
                </Text>
              </View>
              <View accessibilityRole="list" style={styles.facts}>
                {group.facts.map((f, i) => {
                  const isNew = isNewFact(f, progress, newSince);
                  const masked = isMasked(f, progress) && !revealed.has(f);
                  const firstLineCenter = masked
                    ? space.md + maskTopHeight / 2
                    : isNew || f.major
                      ? badgeCenter
                      : (type.body.lineHeight * fontScale) / 2;
                  return (
                    <View key={i} style={styles.fact}>
                      <View
                        accessibilityElementsHidden
                        importantForAccessibility="no-hide-descendants"
                        style={styles.bullet}
                      >
                        <View
                          style={[
                            styles.dot,
                            {
                              marginTop: firstLineCenter - DOT / 2,
                              backgroundColor: isNew ? colors.accent : colors.spineRead,
                            },
                          ]}
                        />
                      </View>
                      {/* 가린 사실은 문장을 트리에 넣지 않는다. 흐림 처리는 스크린 리더와 글자 길이로 샌다. */}
                      {masked ? (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={isNew ? `${t('newBadge')}, ${t('revealMajor')}` : t('revealMajor')}
                          onPress={() => {
                            setRevealed((prev) => new Set(prev).add(f));
                            setLastRevealed(f);
                          }}
                          style={({ pressed }) => [
                            styles.mask,
                            { backgroundColor: pressed ? colors.majorBar : colors.majorBg },
                          ]}
                        >
                          {({ pressed }) => (
                            <>
                              <View style={styles.maskTop}>
                                <View style={[styles.badges, { minHeight: maskTopHeight }]}>
                                  <Text style={[type.overline, { color: colors.majorInk }]}>{t('majorTwist')}</Text>
                                  {isNew && <NewBadge />}
                                </View>
                                <Text style={[type.label, { color: colors.majorInk }]}>{t('tapToReveal')}</Text>
                              </View>
                              <View
                                accessibilityElementsHidden
                                importantForAccessibility="no-hide-descendants"
                                style={styles.maskBars}
                              >
                                {MASK_BARS.map((width) => (
                                  <View
                                    key={width}
                                    style={[
                                      styles.maskBar,
                                      // 눌린 배경이 majorBar라 막대가 묻히지 않게 색을 맞바꾼다.
                                      { width, backgroundColor: pressed ? colors.majorBg : colors.majorBar },
                                    ]}
                                  />
                                ))}
                              </View>
                            </>
                          )}
                        </Pressable>
                      ) : (
                        <View style={styles.factBody}>
                          {(isNew || f.major) && (
                            <View style={styles.badges}>
                              {isNew && <NewBadge />}
                              {f.major && <MajorBadge />}
                            </View>
                          )}
                          <Animated.View entering={revealed.has(f) ? REVEAL_IN : undefined}>
                            <Text
                              ref={f === lastRevealed ? focusRevealed : undefined}
                              accessible={f === lastRevealed || undefined}
                              style={[type.body, { color: colors.text }]}
                            >
                              {factSegments(f[locale], locale, targets, entry).map((s, j) =>
                                s.id ? (
                                  <Text
                                    key={j}
                                    accessibilityRole="link"
                                    onPress={() => openEntry(s.id!)}
                                    style={[styles.link, { color: colors.accent }]}
                                  >
                                    {s.text}
                                  </Text>
                                ) : (
                                  s.text
                                ),
                              )}
                            </Text>
                          </Animated.View>
                        </View>
                      )}
                    </View>
                  );
                })}
              </View>
            </Card>
          ))}

          {mentions.length > 0 && (
            <Card>
              <View style={[styles.cardHead, { borderBottomColor: colors.rule }]}>
                <Text
                  accessibilityRole="header"
                  aria-level={2}
                  accessibilityLabel={t('mentionedIn')}
                  style={[type.overline, { color: colors.subtext }]}
                >
                  {t('mentionedIn')}
                </Text>
              </View>
              <View accessibilityRole="list">
                {mentions.map((m, i) => (
                  <Pressable
                    key={m.id}
                    accessibilityRole="link"
                    onPress={() => openEntry(m.id)}
                    style={({ pressed }) => [
                      styles.mention,
                      pressed && { backgroundColor: colors.pressed },
                    ]}
                  >
                    {i > 0 && <View style={[styles.rule, { backgroundColor: colors.rule }]} />}
                    <Text style={[styles.mentionName, { color: colors.text }]}>{m.name[locale]}</Text>
                    <Chevron color={colors.subtext} />
                  </Pressable>
                ))}
              </View>
            </Card>
          )}
        </>
      ) : progress === null ? (
        <Button title={t('progressTitle')} onPress={() => router.push('/progress')} />
      ) : (
        // 없는 항목과 진행 너머 항목이 같은 분기를 쓴다. 모양이 갈리면 항목이 있다는 사실이 샌다.
        <Card style={styles.notFound}>
          <Text accessibilityRole="header" style={[type.heading, { color: colors.text }]}>
            {t('notFound')}
          </Text>
          <Button variant="tonal" title={t('backToList')} onPress={backToList} />
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: space.lg,
    gap: space.lg,
  },
  head: {
    gap: space.xs,
    paddingVertical: space.sm,
  },
  otherName: {
    ...type.heading,
    fontWeight: type.body.fontWeight,
  },
  raceHit: {
    alignSelf: 'flex-start',
    minWidth: TOUCH,
    minHeight: TOUCH,
    justifyContent: 'center',
  },
  racePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 32,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
  },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderBottomWidth: 1,
  },
  bookTitle: {
    ...type.sub,
    flexShrink: 1,
  },
  facts: {
    gap: space.md,
    padding: space.lg,
  },
  fact: {
    flexDirection: 'row',
  },
  bullet: {
    width: 20,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
  },
  factBody: {
    flex: 1,
    gap: space.xs,
  },
  badges: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: space.sm,
  },
  mask: {
    flex: 1,
    gap: space.sm,
    minHeight: TOUCH,
    padding: space.md,
    borderRadius: radius.md,
  },
  maskTop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: space.sm,
  },
  maskBars: {
    gap: 6,
  },
  maskBar: {
    height: 6,
    borderRadius: radius.pill,
  },
  link: {
    textDecorationLine: 'underline',
  },
  mention: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: TOUCH,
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
  mentionName: {
    ...type.body,
    flex: 1,
  },
  notFound: {
    gap: space.lg,
    padding: space.lg,
  },
});
