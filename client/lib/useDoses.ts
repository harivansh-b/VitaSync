import { useCallback, useEffect } from 'react';
import { useFeedback } from '@/components/Feedback';
import { api, messageOf, type Medication } from './api';
import { localDay } from './dates';
import { usePrefs } from './prefs';
import { syncReminders } from './reminders';

export const takenOn = (item: Medication, day: string) => item.taken_dates.includes(day);

/** Marks doses straight away, puts them back if the save fails, and keeps phone reminders in step. */
export function useDoses(medications: Medication[] | null, change: (update: (list: Medication[]) => Medication[]) => void) {
  const { toast } = useFeedback();
  const { prefs, ready } = usePrefs();
  // Only a change to names, doses or times matters to reminders, not a ticked dose.
  const schedule = medications && JSON.stringify(medications.map((item) => [item.name, item.dosage, item.time]));
  useEffect(() => {
    if (ready && medications) void syncReminders(prefs.reminders);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schedule, prefs.reminders, ready]);

  return useCallback(async (item: Medication, taken: boolean) => {
    const day = localDay();
    const mark = (value: boolean) => change((list) => list.map((entry) => entry.id !== item.id ? entry : { ...entry, taken_dates: value ? [...new Set([...entry.taken_dates, day])] : entry.taken_dates.filter((date) => date !== day) }));
    mark(taken);
    try { await api.recordDose(item.id, day, taken); } catch (error) { mark(!taken); toast(messageOf(error)); }
  }, [change, toast]);
}
