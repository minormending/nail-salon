import React from 'react';
import { PixelRatio, Platform, StyleSheet, Text as RNText, type TextProps } from 'react-native';

// Baloo 2's own line is this many times its size; the headings are set tighter.
const BALOO_LINE = 1.602;

// iPhone text can be set to more than three times its size, and buttons here have a fixed height. Labels grow a little;
// paragraphs on screens with room take GROWS as their maxFontSizeMultiplier.
const LABEL_MAX = 1.1;
export const GROWS = Platform.OS === 'ios' ? 1.6 : undefined;

/** For a label in a button that cannot grow: on iPhone it stays on one line and shrinks to fit (Portuguese words are long). */
export const FIT = Platform.OS === 'ios' ? { numberOfLines: 1, adjustsFontSizeToFit: true, minimumFontScale: 0.7 } : undefined;

/**
 * React Native's Text, with a limit on how far the iPhone's text size goes and one repair: iOS takes the height a tight
 * line is missing off the top, which cuts the tops of large Baloo letters and sets them too high. Android centres the line, so there this is the plain Text.
 */
function IosText({ style, maxFontSizeMultiplier = LABEL_MAX, ...rest }: TextProps) {
  const s = StyleSheet.flatten(rest.adjustsFontSizeToFit ? [style, { flexShrink: 1 }] : style) ?? {};
  const scale = Math.min(PixelRatio.getFontScale(), maxFontSizeMultiplier ?? LABEL_MAX);
  const missing = scale * (s.fontFamily?.startsWith('Baloo2') && s.lineHeight ? (s.fontSize ?? 14) * BALOO_LINE - s.lineHeight : 0);
  if (missing <= 0) return <RNText style={s} maxFontSizeMultiplier={maxFontSizeMultiplier} {...rest} />;
  const room = Math.ceil(missing);
  const fix = {
    paddingTop: Number(s.paddingTop ?? s.paddingVertical ?? 0) + room,
    marginTop: Number(s.marginTop ?? s.marginVertical ?? 0) - room,
    top: Number(s.top ?? 0) + missing / 2,
  };
  return <RNText style={[style, fix]} maxFontSizeMultiplier={maxFontSizeMultiplier} {...rest} />;
}

export const Text = Platform.OS === 'ios' ? IosText : RNText;
