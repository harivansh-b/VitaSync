import React from 'react';
import { View } from 'react-native';
import type { Feedback } from '@/lib/api';
import { formatDay } from '@/lib/dates';
import { Icon, T, styles as kit } from './kit';
import { useTheme } from './ThemeContext';

export const topics = [{ value: 'care', label: 'My care' }, { value: 'app', label: 'The app' }, { value: 'other', label: 'Something else' }] as const;

/** One piece of feedback with its reply. Providers also see who sent it. */
export default function FeedbackItem({ item, sender, action }: { item: Feedback; sender?: string; action?: React.ReactNode }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 6, paddingVertical: 14 }}>
      <View style={kit.line}>
        <T variant="strong" style={kit.fill}>{sender ?? topics.find((topic) => topic.value === item.topic)?.label}</T>
        <View role="img" aria-label={`${item.rating} out of 5`} style={{ flexDirection: 'row' }}>{[1, 2, 3, 4, 5].map((value) => <Icon key={value} name={value <= item.rating ? 'star' : 'star-outline'} size={16} color={colors.primary} />)}</View>
      </View>
      <T variant="small" color="muted">{[sender && topics.find((topic) => topic.value === item.topic)?.label, formatDay(new Date(item.created_at))].filter(Boolean).join(' · ')}</T>
      <T>{item.message}</T>
      {item.reply && <View style={{ backgroundColor: colors.soft, borderRadius: 14, padding: 12, gap: 2 }}><T variant="label">Reply</T><T variant="small">{item.reply}</T></View>}
      {action}
    </View>
  );
}
