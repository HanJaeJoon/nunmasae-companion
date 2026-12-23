import { Redirect, router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookShelf } from '@/components/BookShelf';
import { BrandRow } from '@/components/BrandRow';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { CloseGlyph, SearchGlyph } from '@/components/Glyphs';
import { NewBadge } from '@/components/NewBadge';
import { TYPE_KEYS } from '@/components/TypeLabel';
import { useAppColors } from '@/lib/colors';
import {
  activeRace,
  BOOK_NUMBERS,
  BOOKS,
  chipCounts,
  ENTRIES,
  filterByChip,
  isNewEntry,
  literalFirst,
  NEW_CHIP,
  searchEntries,
  secondaryLocale,
  showsType,
  visibleEntries,
  type Entry,
  type EntryType,
} from '@/lib/entries';
import { useSettings } from '@/lib/settings';
import { radius, space, TOUCH, type } from '@/lib/tokens';

const TABS: { label: string; types: EntryType[] }[] = [
  { label: 'tabCharacters', types: ['character', 'creature'] },
  { label: 'tabRaces', types: ['race', 'god'] },
  { label: 'tabPlaces', types: ['place'] },
  { label: 'tabTerms', types: ['term'] },
];

const RACE_NAMES = new Map(ENTRIES.filter((e) => e.type === 'race').map((e) => [e.id, e.name]));

export default function Index() {
  const { hydrated, progress, newSince, locale, t } = useSettings();
  const colors = useAppColors();
  const dark = useColorScheme() === 'dark';
  const insets = useSafeAreaInsets();
  const { fontScale } = useWindowDimensions();
  const listRef = useRef<FlatList<Entry>>(null);
  const inputRef = useRef<TextInput>(null);
  const [tab, setTab] = useState(0);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [race, setRace] = useState<string | null>(null);

  const other = secondaryLocale(locale);
  const searching = query.trim() !== '';

  // 보이는 항목 수라 진행 너머의 개수는 드러나지 않는다.
  const visible = useMemo(() => visibleEntries(ENTRIES, progress ?? 0), [progress]);

  // 검색어가 있으면 탭과 무관하게 보이는 항목 전체에서 찾는다.
  const found = useMemo(
    () => (searching ? searchEntries(visible, query) : visible.filter((e) => TABS[tab].types.includes(e.type))),
    [visible, searching, query, tab],
  );

  const counts = useMemo(
    () => chipCounts(found, progress ?? 0, newSince, tab === 0),
    [found, progress, newSince, tab],
  );
  // 검색은 전 탭 대상이라 칩을 숨기고 거르지도 않는다. 고른 칩은 남겨 두어 검색을 지우면 돌아온다.
  const chosen = searching ? null : activeRace(counts, race);
  // 고른 칩이 0 이 되어 사라지거나 다른 탭으로 가면 전체로 돌린다.
  if (!searching && chosen !== race) setRace(chosen);

  const items = useMemo(
    () =>
      literalFirst(
        filterByChip(found, chosen, progress ?? 0, newSince).sort((a, b) =>
          a.name[locale].localeCompare(b.name[locale], locale),
        ),
        query,
      ),
    [found, chosen, progress, newSince, locale, query],
  );

  // 스크롤 위치가 남으면 바뀐 목록의 중간이나 끝 너머가 보인다.
  useEffect(() => {
    listRef.current?.scrollToOffset({ offset: 0, animated: false });
  }, [tab, chosen, searching, progress]);

  const noMatches = searching && items.length === 0 ? t('noMatches', { n: progress }) : null;
  // 결과가 없는 채로 더 입력해도 문구가 같아 한 번만 읽는다.
  useEffect(() => {
    if (noMatches && Platform.OS !== 'web') AccessibilityInfo.announceForAccessibility(noMatches);
  }, [noMatches]);

  // 누른 지우기 버튼이 사라지므로 포커스를 검색란으로 돌려준다.
  const clearQuery = () => {
    setQuery('');
    inputRef.current?.focus();
    if (Platform.OS === 'web') return;
    // 입력 중이면 focus() 는 아무 일도 하지 않아 TalkBack 포커스는 따로 옮긴다. 버튼이 사라진 뒤여야 해서 늦춘다.
    setTimeout(() => {
      if (inputRef.current) AccessibilityInfo.sendAccessibilityEvent(inputRef.current, 'focus');
    }, 300);
  };

  if (!hydrated) return null;
  if (progress === null) return <Redirect href="/progress" />;

  return (
    <View style={[styles.root, { backgroundColor: colors.background }]}>
      <BrandRow>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/settings')}
          style={({ pressed }) => [styles.textButton, pressed && { backgroundColor: colors.pressed }]}
        >
          <Text style={[type.label, { color: colors.text }]}>{t('settings')}</Text>
        </Pressable>
      </BrandRow>

      {/* 카드가 고정돼 있어 키보드가 뜨면 검색 결과가 보일 자리가 좁다. */}
      {!searching && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('readThrough', { n: progress })}
          accessibilityHint={t('changeProgress')}
          // 이름을 따로 주면 카드 안의 글자는 읽히지 않으므로 열린 항목 수는 값으로 알린다.
          accessibilityValue={{ text: t('openCount', { count: visible.length }) }}
          onPress={() => router.push('/progress')}
          style={styles.bandHit}
        >
          {({ pressed }) => {
            // 다크의 primaryPressed 는 밝은 색이라 흰 글자가 묻힌다. 다크는 투명도로만 누른 느낌을 준다.
            const band = pressed && !dark ? colors.primaryPressed : colors.band;
            // 알약은 줄지 않아 글자가 크면 권 이름 칸이 눌리므로 글자 아래로 내린다.
            const stacked = fontScale >= 1.5;
            const pill = (
              <View style={[styles.bandChip, stacked && styles.bandChipBelow, { backgroundColor: colors.bandChip }]}>
                <Text style={[type.label, { color: colors.onBand }]}>{t('changeProgress')}</Text>
              </View>
            );
            return (
              <View style={[styles.band, { backgroundColor: band }, pressed && dark && styles.bandDim]}>
                {/* 책등이 따로 초점을 받지 않게 한다. 뜻은 카드 이름과 같다. */}
                <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                  <BookShelf read={progress} size={44} fill={colors.onBand} empty={colors.bandSpineEmpty} ground={band} />
                </View>
                <View style={styles.bandText}>
                  <Text style={[type.sub, { color: colors.onBandMuted }]}>{t('progressOverline')}</Text>
                  <Text style={[type.headline, { color: colors.onBand }]}>{t('bookLabel', { n: progress })}</Text>
                  {locale === 'ko' && (
                    <Text style={[type.sub, { color: colors.onBandMuted }]} numberOfLines={1}>
                      {BOOKS[progress].ko}
                    </Text>
                  )}
                  <Text style={[type.sub, styles.tabular, { color: colors.onBandMuted }]}>
                    {t('openCountShort', { count: visible.length })}
                  </Text>
                  {stacked && pill}
                </View>
                {!stacked && pill}
              </View>
            );
          }}
        </Pressable>
      )}

      <View
        style={[
          styles.search,
          { backgroundColor: colors.panel, borderColor: focused ? colors.accent : colors.outline },
          focused && styles.searchFocused,
        ]}
      >
        <SearchGlyph color={colors.subtext} />
        <TextInput
          ref={inputRef}
          style={[styles.searchInput, { color: colors.text }]}
          placeholder={t('searchPlaceholder')}
          placeholderTextColor={colors.faint}
          accessibilityLabel={t('searchPlaceholder')}
          value={query}
          onChangeText={setQuery}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          cursorColor={colors.accent}
          selectionHandleColor={colors.accent}
          // Android 는 이 색을 불투명하게 칠해 accent 를 쓰면 고른 글자가 묻힌다.
          selectionColor={colors.newBg}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />
        {query !== '' && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('clearSearch')}
            onPress={clearQuery}
            style={({ pressed }) => [styles.clear, pressed && { backgroundColor: colors.pressed }]}
          >
            <CloseGlyph color={colors.subtext} />
          </Pressable>
        )}
      </View>

      {!searching && (
        // 글자 배율이 크면 영문 탭이 한 줄에 다 안 들어가므로 가로 스크롤로 둔다.
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityRole="tablist"
          style={[styles.tabs, { borderBottomColor: colors.rule }]}
          contentContainerStyle={styles.tabsContent}
        >
          {TABS.map((tb, i) => {
            const selected = i === tab;
            return (
              <Pressable
                key={tb.label}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => setTab(i)}
                style={({ pressed }) => [
                  styles.tab,
                  { borderBottomColor: selected ? colors.accent : 'transparent' },
                  pressed && { backgroundColor: colors.pressed },
                ]}
              >
                <Text
                  style={[type.label, { color: selected ? colors.accent : colors.subtext }]}
                  numberOfLines={1}
                >
                  {t(tb.label)}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      {!searching && counts.length > 0 && (
        <ScrollView
          // 칩 구성이 바뀌면 다시 마운트해 스크롤을 처음으로 돌린다. 밀어 둔 위치가 남으면 줄어든 칩이 화면 밖으로 잘린다.
          key={counts.map((c) => c.race).join()}
          horizontal
          showsHorizontalScrollIndicator={false}
          accessibilityRole="radiogroup"
          accessibilityLabel={t(tab === 0 ? 'raceFilter' : TABS[tab].label)}
          style={styles.chips}
          contentContainerStyle={styles.chipsContent}
        >
          {[{ race: null, count: null }, ...counts].map((c) => {
            const selected = c.race === chosen;
            const label =
              c.race === null
                ? t('chipAll')
                : c.race === NEW_CHIP
                  ? t('chipNew')
                  : (RACE_NAMES.get(c.race)?.[locale] ?? c.race);
            return (
              <Pressable
                key={c.race ?? 'all'}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => setRace(c.race)}
                style={styles.chipHit}
              >
                {({ pressed }) => (
                  <View
                    style={[
                      styles.chip,
                      {
                        borderColor: selected ? colors.primary : colors.outline,
                        backgroundColor: selected ? colors.primary : pressed ? colors.pressed : colors.panel,
                      },
                    ]}
                  >
                    <Text style={[type.label, { color: selected ? colors.onPrimary : colors.text }]} numberOfLines={1}>
                      {label}
                      {c.count !== null && (
                        <Text style={[styles.tabular, { color: selected ? colors.onPrimary : colors.subtext }]}>
                          {` ${c.count}`}
                        </Text>
                      )}
                    </Text>
                  </View>
                )}
              </Pressable>
            );
          })}
        </ScrollView>
      )}

      <FlatList
        ref={listRef}
        data={items}
        keyExtractor={(e) => e.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        // edge-to-edge 라 내비게이션 바 높이를 더하지 않으면 마지막 행이 바에 가려진다.
        contentContainerStyle={[styles.list, { paddingBottom: space.xxl + insets.bottom }]}
        ItemSeparatorComponent={() => (
          <View style={[styles.side, styles.separator, { backgroundColor: colors.panel, borderColor: colors.border }]}>
            <View style={[styles.rule, { backgroundColor: colors.rule }]} />
          </View>
        )}
        ListEmptyComponent={
          <Card style={styles.empty}>
            {noMatches ? (
              <>
                <Text style={[type.heading, { color: colors.text }]}>{noMatches}</Text>
                {/* 마지막 권이면 숨긴 뒤 권이 없다. */}
                <Text style={[type.sub, { color: colors.subtext }]}>
                  {t(progress === BOOK_NUMBERS.at(-1) ? 'noMatchesHintLast' : 'noMatchesHint')}
                </Text>
                <Button
                  variant="tonal"
                  title={t('clearSearch')}
                  onPress={clearQuery}
                  style={styles.emptyAction}
                />
              </>
            ) : (
              <Text style={[type.body, { color: colors.subtext }]}>{t('noResults')}</Text>
            )}
          </Card>
        }
        renderItem={({ item, index }) => {
          const typed = showsType(item, searching ? null : TABS[tab].types);
          const sub = [other && item.name[other], typed && t(TYPE_KEYS[item.type])].filter(Boolean).join(' · ');
          return (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push({ pathname: '/entry/[id]', params: { id: item.id } })}
              style={({ pressed }) => [
                styles.side,
                styles.row,
                { backgroundColor: pressed ? colors.pressed : colors.panel, borderColor: colors.border },
                index === 0 && styles.first,
                index === items.length - 1 && styles.last,
              ]}
            >
              <View style={styles.rowText}>
                <Text style={[type.heading, { color: colors.text }]}>{item.name[locale]}</Text>
                {sub !== '' && <Text style={[type.sub, { color: colors.subtext }]}>{sub}</Text>}
              </View>
              {/* 새로 나옴 칩을 고르면 모든 행이 new라 되풀이하지 않는다. View는 배지를 행 가운데에 맞춘다. */}
              {chosen !== NEW_CHIP && isNewEntry(item, progress, newSince) && (
                <View>
                  <NewBadge />
                </View>
              )}
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: space.lg,
  },
  textButton: {
    minHeight: TOUCH,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    marginRight: -space.md,
    borderRadius: radius.pill,
  },
  tabular: {
    fontVariant: ['tabular-nums'],
  },
  bandHit: {
    marginTop: space.sm,
    marginBottom: space.md,
  },
  band: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    padding: space.lg,
    borderRadius: radius.xl,
  },
  bandDim: {
    opacity: 0.9,
  },
  bandText: {
    flex: 1,
  },
  bandChip: {
    flexShrink: 0,
    minHeight: 32,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderRadius: radius.pill,
  },
  bandChipBelow: {
    alignSelf: 'flex-start',
    marginTop: space.sm,
  },
  // 테두리와 padding 의 합을 2 로 유지해 포커스 때 테두리가 굵어져도 안쪽이 밀리지 않는다.
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    padding: 1,
    paddingLeft: space.lg - 1,
    borderRadius: radius.pill,
    minHeight: TOUCH,
  },
  searchFocused: {
    borderWidth: 2,
    padding: 0,
    paddingLeft: space.lg - 2,
  },
  searchInput: {
    flex: 1,
    minHeight: TOUCH,
    paddingHorizontal: space.sm,
    fontSize: type.body.fontSize,
  },
  clear: {
    width: TOUCH,
    height: TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
  // ScrollView 기본값 flexShrink: 1 이면 목록에 밀려 줄어들면서 밑줄이 잘린다.
  tabs: {
    flexGrow: 0,
    flexShrink: 0,
    marginTop: space.sm,
    // 화면 여백 안쪽이 아니라 화면 끝까지 흐르게 한다.
    marginHorizontal: -space.lg,
    borderBottomWidth: 1,
  },
  tabsContent: {
    flexGrow: 1,
    paddingHorizontal: space.lg,
  },
  tab: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: TOUCH,
    paddingHorizontal: space.md,
    borderBottomWidth: 3,
  },
  chips: {
    flexGrow: 0,
    flexShrink: 0,
    marginTop: space.xs,
    marginHorizontal: -space.lg,
  },
  chipsContent: {
    gap: space.sm,
    paddingHorizontal: space.lg,
  },
  // 보이는 칩은 낮게 두고 눌리는 영역만 48dp 로 둔다.
  chipHit: {
    minWidth: TOUCH,
    minHeight: TOUCH,
    justifyContent: 'center',
  },
  chip: {
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderWidth: 1,
    borderRadius: radius.pill,
  },
  list: {
    paddingTop: space.md,
  },
  // 행과 구분선이 이어져 Card 와 같은 테두리 하나로 보인다. 위아래는 첫 행과 끝 행이 그린다.
  side: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 64,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  first: {
    borderTopWidth: 1,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
  },
  last: {
    borderBottomWidth: 1,
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  rowText: {
    flex: 1,
    gap: 2,
  },
  separator: {
    paddingLeft: space.lg,
  },
  rule: {
    height: 1,
  },
  empty: {
    gap: space.sm,
    padding: space.lg,
  },
  emptyAction: {
    marginTop: space.sm,
  },
});
