import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BookShelf } from '@/components/BookShelf';
import { Card } from '@/components/Card';
import { Chevron, HeaderBar } from '@/components/HeaderBar';
import { BRANDING } from '@/lib/branding';
import { useAppColors } from '@/lib/colors';
import type { Locale } from '@/lib/entries';
import { useSettings } from '@/lib/settings';
import { radius, space, TOUCH, type } from '@/lib/tokens';

// 언어 이름은 번역하지 않는다. 각 언어 사용자가 자기 언어로 알아봐야 한다.
const LANGUAGES: { locale: Locale; label: string }[] = [
  { locale: 'en', label: 'English' },
  { locale: 'ko', label: '한국어' },
];

export default function SettingsScreen() {
  const { progress, locale, setLocale, t } = useSettings();
  const colors = useAppColors();
  const insets = useSafeAreaInsets();
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  // fit 이면 패널이 내용 폭만큼만 차지한다 (언어 세그먼트는 패널 자체가 트랙이다).
  const section = (title: string, description: string, children: ReactNode, fit = false) => (
    <View style={styles.section}>
      <View style={styles.label}>
        <Text accessibilityRole="header" aria-level={2} style={[type.heading, { color: colors.text }]}>
          {title}
        </Text>
        <Text style={[type.sub, { color: colors.subtext }]}>{description}</Text>
      </View>
      <Card style={fit && styles.fit}>{children}</Card>
    </View>
  );

  // detail 은 메일 앱이 없는 기기에서도 주소를 볼 수 있게 행 안에 같이 보여 준다.
  const linkRows = (items: { label: string; url: string; detail?: string }[]) =>
    items.map((l, i) => (
      <View key={l.url}>
        <Pressable
          accessibilityRole="link"
          onPress={() =>
            Linking.openURL(l.url).then(
              () => setFailedUrl(null),
              () => setFailedUrl(l.url)
            )
          }
          style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.pressed }]}
        >
          {i > 0 && <View style={[styles.rule, { backgroundColor: colors.rule }]} />}
          <View style={styles.rowText}>
            <Text style={[type.body, { color: colors.text }]}>{l.label}</Text>
            {l.detail && <Text style={[type.sub, { color: colors.subtext }]}>{l.detail}</Text>}
          </View>
          <Chevron color={colors.subtext} />
        </Pressable>
        {/* 실패 전에도 남겨 둬야 새로 들어온 안내를 TalkBack이 변화로 읽는다. */}
        <View accessibilityLiveRegion="polite" collapsable={false}>
          {failedUrl === l.url && (
            <View style={styles.failed}>
              <Text style={[type.sub, { color: colors.text }]}>{t('linkFailed')}</Text>
              {/* 행 안의 주소는 길게 눌러도 손을 떼면 링크가 다시 열리므로, 복사할 주소를 Pressable 밖에 둔다. */}
              <Text selectable style={[type.sub, { color: colors.text }]}>
                {l.detail ?? l.url}
              </Text>
            </View>
          )}
        </View>
      </View>
    ));

  const subject = encodeURIComponent(t('reportSubject'));
  const body = encodeURIComponent(t('reportBody', { n: progress ?? '' }));
  const reportLinks = [
    { label: t('reportIssue'), url: `${BRANDING.newIssueUrl}/choose` },
    {
      label: t('reportEmail'),
      url: `mailto:${BRANDING.contactEmail}?subject=${subject}&body=${body}`,
      detail: BRANDING.contactEmail,
    },
  ];

  const links = [
    { label: t('sourceCode'), url: BRANDING.sourceUrl },
    { label: t('privacyPolicy'), url: BRANDING.privacyPolicyUrl },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingBottom: space.xxl + insets.bottom }]}
    >
      <HeaderBar />
      <Text accessibilityRole="header" style={[styles.h1, { color: colors.text }]}>
        {t('settings')}
      </Text>

      {progress !== null &&
        section(
          t('progress'),
          t('progressSubtitle'),
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/progress')}
            style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.pressed }]}
          >
            {/* 행 글자와 같은 정보라 따로 멈추지 않게 숨긴다. */}
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <BookShelf read={progress} size={20} ground={colors.panel} />
            </View>
            <Text style={[type.body, styles.rowText, { color: colors.text }]}>{t('readThrough', { n: progress })}</Text>
            <Text style={[type.label, { color: colors.accent }]}>{t('changeProgress')}</Text>
            <Chevron color={colors.subtext} />
          </Pressable>
        )}

      {section(
        t('language'),
        t('languageHint'),
        <View accessibilityRole="radiogroup" accessibilityLabel={t('language')} style={styles.segments}>
          {LANGUAGES.map((l) => {
            const selected = l.locale === locale;
            return (
              <Pressable
                key={l.locale}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => setLocale(l.locale)}
                style={({ pressed }) => [
                  styles.segment,
                  selected && { backgroundColor: colors.primary },
                  pressed && !selected && { backgroundColor: colors.pressed },
                ]}
              >
                <Text
                  style={[type.body, { color: colors.text }, selected && [styles.bold, { color: colors.onPrimary }]]}
                >
                  {l.label}
                </Text>
              </Pressable>
            );
          })}
        </View>,
        true
      )}

      {section(t('report'), t('reportHint'), linkRows(reportLinks))}

      {section(t('about'), t('disclaimer'), linkRows(links))}

      <Text style={[type.sub, { color: colors.subtext }]}>
        {t('version', { v: Constants.expoConfig?.version ?? '-' })}
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: space.lg,
    gap: space.xl,
  },
  h1: {
    ...type.title,
    // 뒤로 버튼과 첫 구획에는 구획 사이보다 가깝게 붙인다.
    marginVertical: -space.sm,
  },
  section: {
    gap: space.md,
  },
  label: {
    gap: space.xs,
  },
  fit: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    minHeight: 56,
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
  failed: {
    paddingHorizontal: space.lg,
    paddingBottom: space.md,
  },
  segments: {
    flexDirection: 'row',
    padding: space.xs,
    gap: space.xs,
  },
  segment: {
    minHeight: TOUCH,
    justifyContent: 'center',
    paddingHorizontal: space.xl,
    borderRadius: radius.pill,
  },
  bold: {
    fontWeight: type.label.fontWeight,
  },
});
