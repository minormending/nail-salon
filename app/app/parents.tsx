import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, Switch, View } from 'react-native';

import { Screen } from '../src/components/Screen';
import { GROWS, Text } from '../src/components/Text';
import { S } from '../src/i18n';
import { gatePassedRecently } from '../src/lib/gate';
import { cancelReminder, scheduleReminder, stageAt } from '../src/lib/stain';
import { useStore, type Settings } from '../src/state/store';
import { border, colors, fonts } from '../src/theme';

const PRIVACY_URL = 'https://minormending.github.io/nail-salon/paisley/privacy.html';

const SPEEDS: { id: Settings['speed']; name: string; note: string }[] = [
  { id: 'real', name: S.parents.realName, note: S.parents.realNote },
  { id: 'quick', name: S.parents.quickName, note: S.parents.quickNote },
];

/** Cancels every pending reminder and forgets its id. */
async function cancelAllReminders() {
  const { items, updateItem } = useStore.getState();
  for (const it of items) {
    if (!it.notificationId) continue;
    await cancelReminder(it.notificationId);
    updateItem(it.id, { notificationId: undefined });
  }
}

/** Reschedules the one reminder of every henna that has not reached its deepest stage yet. */
async function rescheduleAllReminders() {
  const { items, settings, updateItem } = useStore.getState();
  const now = Date.now();
  for (const it of items) {
    if (it.kind !== 'henna' || it.startedAt == null) continue;
    if (stageAt(it, now, settings.speed).stage === 'brown') {
      // already at its deepest: nothing left to remind about
      if (it.notificationId) {
        await cancelReminder(it.notificationId);
        updateItem(it.id, { notificationId: undefined });
      }
      continue;
    }
    const id = await scheduleReminder(it);
    updateItem(it.id, { notificationId: id ?? undefined });
  }
}

function Section({
  children,
  bg = colors.white,
  style,
}: {
  children: React.ReactNode;
  bg?: string;
  style?: object;
}) {
  return (
    <View
      style={[
        { borderWidth: border, borderColor: colors.plum, borderRadius: 18, backgroundColor: bg, overflow: 'hidden' },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const caps = {
  fontFamily: fonts.bodyHeavy,
  fontSize: 11.5,
  letterSpacing: 1,
  color: colors.plum,
} as const;

export default function Parents() {
  const router = useRouter();
  // Reached by a deep link (paisley:///parents) without the question? Send it through the gate.
  const [allowed] = useState(() => gatePassedRecently());
  useEffect(() => {
    if (!allowed) router.replace('/gate?next=/parents');
  }, [allowed, router]);
  const settings = useStore((s) => s.settings);
  const setSettings = useStore((s) => s.setSettings);

  const done = () => {
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const setRemind = (on: boolean) => {
    setSettings({ remind: on });
    if (on) rescheduleAllReminders();
    else cancelAllReminders();
  };

  const setSpeed = (speed: Settings['speed']) => {
    if (speed === settings.speed) return;
    setSettings({ speed });
    if (settings.remind) rescheduleAllReminders();
  };

  const version = Constants.expoConfig?.version;

  if (!allowed) return <Screen>{null}</Screen>;

  return (
    <Screen>
      <View style={{ height: 60, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14 }}>
        <Text
          accessibilityRole="header"
          style={{
            flex: 1,
            marginLeft: 4,
            fontFamily: fonts.heading,
            fontSize: 27,
            lineHeight: 34,
            color: colors.plum,
            includeFontPadding: false,
          }}
        >
          {S.parents.title}
        </Text>
        <Pressable
          onPress={done}
          accessibilityRole="button"
          accessibilityLabel={S.common.done}
          style={({ pressed }) => ({
            height: 46,
            paddingHorizontal: 16,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: border,
            borderColor: colors.plum,
            borderRadius: 14,
            backgroundColor: colors.marigold,
            opacity: pressed ? 0.7 : 1,
          })}
        >
          <Text style={{ fontFamily: fonts.heading, fontSize: 16, color: colors.plum, includeFontPadding: false, paddingTop: 2 }}>
            {S.common.done}
          </Text>
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={{ paddingTop: 6, paddingHorizontal: 16, paddingBottom: 24, gap: 14 }}
        showsVerticalScrollIndicator={false}
      >
        <Section>
          <Text style={[caps, { paddingTop: 10, paddingHorizontal: 14, paddingBottom: 4 }]} accessibilityRole="header">
            {S.parents.reminders}
          </Text>
          <View
            style={{
              minHeight: 52,
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingVertical: 6,
              paddingHorizontal: 14,
              borderTopWidth: 1.5,
              borderTopColor: colors.rule,
            }}
          >
            <View style={{ flex: 1 }}>
              <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: 15, color: colors.plum }}>{S.parents.hennaReminder}</Text>
              <Text maxFontSizeMultiplier={GROWS} style={{ fontFamily: fonts.bodySemi, fontSize: 12, lineHeight: 16.2, color: colors.muted }}>
                {S.parents.reminderNote}
              </Text>
            </View>
            <Switch
              value={settings.remind}
              onValueChange={setRemind}
              accessibilityLabel={S.parents.hennaReminder}
              trackColor={{ false: colors.rule, true: colors.plum }}
              thumbColor={colors.cream}
              ios_backgroundColor={colors.rule}
              style={{ alignSelf: 'center' }}
            />
          </View>
        </Section>

        <Section style={{ paddingTop: 10, paddingHorizontal: 14, paddingBottom: 14 }}>
          <Text style={caps} accessibilityRole="header">
            {S.parents.speedTitle}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            {SPEEDS.map((s) => {
              const on = settings.speed === s.id;
              return (
                <Pressable
                  key={s.id}
                  onPress={() => setSpeed(s.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  accessibilityLabel={`${s.name}. ${s.note}`}
                  style={{
                    flex: 1,
                    minHeight: 58,
                    paddingVertical: 6,
                    paddingHorizontal: 8,
                    borderRadius: 14,
                    borderWidth: border,
                    borderColor: colors.plum,
                    backgroundColor: on ? colors.marigold : colors.cream,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: 14.5, color: colors.plum }}>{s.name}</Text>
                  <Text style={{ fontFamily: fonts.bodyBold, fontSize: 11.5, color: colors.plum }}>{s.note}</Text>
                </Pressable>
              );
            })}
          </View>
        </Section>

        <Section
          bg={colors.blush}
          style={{ paddingTop: 12, paddingHorizontal: 14, paddingBottom: 14 }}
        >
          <Text
            accessibilityRole="header"
            style={{ fontFamily: fonts.heading, fontSize: 19, lineHeight: 24, color: colors.plum, includeFontPadding: false }}
          >
            {S.parents.blackTitle}
          </Text>
          <Text maxFontSizeMultiplier={GROWS} style={{ marginTop: 6, fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 19.5, color: colors.plum }}>
            {S.parents.blackBody}
          </Text>
        </Section>

        <Section style={{ paddingTop: 10, paddingHorizontal: 14, paddingBottom: 14 }}>
          <Text style={caps} accessibilityRole="header">
            {S.parents.purchases}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 8 }}>
            <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: 15, color: colors.plum }}>{S.common.theStudio}</Text>
            <View
              style={{
                paddingVertical: 4,
                paddingHorizontal: 10,
                borderRadius: 999,
                borderWidth: 2,
                borderColor: colors.plum,
                backgroundColor: colors.creamDeep,
              }}
            >
              <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: 12, color: colors.plum }}>{S.parents.studioOpen}</Text>
            </View>
          </View>
          <Text maxFontSizeMultiplier={GROWS} style={{ marginTop: 10, fontFamily: fonts.bodySemi, fontSize: 13, lineHeight: 19.5, color: colors.plum }}>
            {S.parents.studioNote}
          </Text>
        </Section>

        <Text
          maxFontSizeMultiplier={GROWS}
          style={{
            marginTop: 2,
            marginHorizontal: 6,
            textAlign: 'center',
            fontFamily: fonts.bodyBold,
            fontSize: 12.5,
            lineHeight: 18.75,
            color: colors.muted,
          }}
        >
          {S.parents.privacyLine}
        </Text>
        <View style={{ alignItems: 'center', gap: 2 }}>
          <Pressable
            onPress={() => Linking.openURL(PRIVACY_URL).catch(() => {})}
            accessibilityRole="link"
            accessibilityLabel={S.parents.privacyPolicy}
            style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}
          >
            <Text style={{ fontFamily: fonts.bodyHeavy, fontSize: 14, color: colors.magenta, textDecorationLine: 'underline' }}>
              {S.parents.privacyPolicy}
            </Text>
          </Pressable>
          {version ? (
            <Text style={{ fontFamily: fonts.bodyBold, fontSize: 12, color: colors.muted }}>{S.parents.version(version)}</Text>
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}
