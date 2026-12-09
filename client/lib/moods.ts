import type { IconName } from '@/components/kit';
import type { Mood } from './api';

export const MOODS: readonly { value: Mood; label: Mood; icon: IconName }[] = [
  { value: 'Happy', label: 'Happy', icon: 'emoticon-happy-outline' }, { value: 'Calm', label: 'Calm', icon: 'emoticon-outline' },
  { value: 'Grateful', label: 'Grateful', icon: 'hand-heart-outline' }, { value: 'Excited', label: 'Excited', icon: 'emoticon-excited-outline' },
  { value: 'Tired', label: 'Tired', icon: 'sleep' }, { value: 'Sad', label: 'Sad', icon: 'emoticon-sad-outline' },
  { value: 'Anxious', label: 'Anxious', icon: 'emoticon-confused-outline' }, { value: 'Stressed', label: 'Stressed', icon: 'emoticon-frown-outline' },
];
export const moodIcon = (mood: Mood) => MOODS.find((item) => item.value === mood)?.icon ?? 'emoticon-outline';
