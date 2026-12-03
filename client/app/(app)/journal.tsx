import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { api } from '@/lib/api';

type Mood = 'Happy' | 'Sad' | 'Anxious' | 'Calm' | 'Excited' | 'Tired' | 'Grateful' | 'Stressed';
type JournalRecord = { id: string | number; content: string; date: string; mood: Mood };
type JournalInputProps = { value: string; onChangeText: (value: string) => void; onSubmit: () => void; disabled: boolean };

// Header Component
const Header = () => (
  <View style={styles.header}>
    <View style={styles.logoIcon}>
      <Text style={styles.logoText}>🧠</Text>
    </View>
    <View>
      <Text style={styles.title}>Vita Sync</Text>
      <Text style={styles.subtitle}>Mental Health Journal</Text>
    </View>
  </View>
);

// Stats Section Component
const StatsSection = ({ totalEntries, weeklyEntries }: { totalEntries: number; weeklyEntries: number }) => (
  <View style={styles.stats}>
    <View style={styles.stat}>
      <Text style={styles.statNum}>{totalEntries}</Text>
      <Text style={styles.statLabel}>Total</Text>
    </View>
    <View style={styles.stat}>
      <Text style={styles.statNum}>{weeklyEntries}</Text>
      <Text style={styles.statLabel}>This Week</Text>
    </View>
  </View>
);

// Mood Selector Component
const MoodSelector = ({ selectedMood, onMoodSelect }: { selectedMood: Mood; onMoodSelect: (mood: Mood) => void }) => {
  const moods = [
    { name: 'Happy', emoji: '😊' }, { name: 'Sad', emoji: '😢' },
    { name: 'Anxious', emoji: '😰' }, { name: 'Calm', emoji: '😌' },
    { name: 'Excited', emoji: '🤩' }, { name: 'Tired', emoji: '😴' },
    { name: 'Grateful', emoji: '🙏' }, { name: 'Stressed', emoji: '😫' }
  ];

  return (
    <View style={styles.moodContainer}>
      <Text style={styles.moodTitle}>How are you feeling?</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {moods.map((mood) => (
          <TouchableOpacity
            key={mood.name}
            style={[styles.moodOption, selectedMood === mood.name && styles.selectedMood]}
            onPress={() => onMoodSelect(mood.name as Mood)}
          >
            <Text style={styles.moodEmoji}>{mood.emoji}</Text>
            <Text style={[styles.moodText, selectedMood === mood.name && styles.selectedMoodText]}>
              {mood.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

// Journal Input Component
const JournalInput = ({ value, onChangeText, onSubmit, disabled }: JournalInputProps) => (
  <View>
    <View style={styles.inputContainer}>
      <Text style={styles.inputLabel}>How was your day?</Text>
      <TextInput
        placeholder="Share your thoughts and feelings..."
        style={styles.input}
        multiline
        placeholderTextColor="#64748b"
        value={value}
        onChangeText={onChangeText}
        maxLength={1000}
      />
      <Text style={styles.charCount}>{value.length}/1000</Text>
    </View>

    <TouchableOpacity 
      style={[styles.addBtn, disabled && styles.disabledBtn]}
      onPress={onSubmit}
      disabled={disabled}
    >
      <Text style={styles.addIcon}>📝</Text>
      <Text style={[styles.addText, disabled && styles.disabledText]}>
        Add Entry
      </Text>
    </TouchableOpacity>
  </View>
);

// Journal Entry Component
const JournalEntry = ({ entry, onEdit, onDelete }: { entry: JournalRecord; onEdit: (entry: JournalRecord) => void; onDelete: (entry: JournalRecord) => void }) => {
  const getMoodEmoji = (mood: Mood) => {
    const emojis: Record<Mood, string> = {
      'Happy': '😊', 'Sad': '😢', 'Anxious': '😰', 'Calm': '😌',
      'Excited': '🤩', 'Tired': '😴', 'Grateful': '🙏', 'Stressed': '😫'
    };
    return emojis[mood] || '😐';
  };

  const showOptions = () => {
    Alert.alert(
      'Journal Entry',
      `${entry.date} • ${entry.mood}\n\n"${entry.content.substring(0, 50)}${entry.content.length > 50 ? '...' : ''}"`,
      [
        { text: 'Edit', onPress: () => onEdit(entry) },
        { text: 'Delete', onPress: () => onDelete(entry), style: 'destructive' },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  return (
    <TouchableOpacity style={styles.card} onPress={showOptions}>
      <View style={styles.cardHeader}>
        <Text style={styles.moodEmoji}>{getMoodEmoji(entry.mood)}</Text>
        <View style={styles.cardInfo}>
          <Text style={styles.cardDate}>{entry.date}</Text>
          <Text style={styles.cardMood}>{entry.mood}</Text>
        </View>
        <TouchableOpacity style={styles.editBtn} onPress={() => onEdit(entry)}>
          <Text>✏️</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.cardText} numberOfLines={3}>{entry.content}</Text>
    </TouchableOpacity>
  );
};

// Empty State Component
const EmptyState = () => (
  <View style={styles.empty}>
    <Text style={styles.emptyIcon}>📔</Text>
    <Text style={styles.emptyTitle}>No Entries Yet</Text>
    <Text style={styles.emptyText}>Start journaling to track your journey</Text>
  </View>
);

// Main Screen
export default function MentalHealthJournalScreen() {
  const [journalEntries, setJournalEntries] = useState<JournalRecord[]>([
    {
      id: 1,
      content: 'Today was a great day! I felt really productive and accomplished a lot of tasks. The weather was beautiful and I went for a nice walk in the park.',
      date: 'Sep 3, 2025',
      mood: 'Happy'
    },
    {
      id: 2,
      content: 'I am feeling grateful for all the support from my family and friends. Sometimes it\'s the little things that make the biggest difference.',
      date: 'Sep 2, 2025',
      mood: 'Grateful'
    },
    {
      id: 3,
      content: 'Had some anxiety about the upcoming presentation, but I practiced meditation and it helped me feel more centered and focused.',
      date: 'Sep 1, 2025',
      mood: 'Anxious'
    },
    {
      id: 4,
      content: 'Feeling peaceful and calm today. Spent some quality time reading a good book and enjoying a cup of tea.',
      date: 'Aug 31, 2025',
      mood: 'Calm'
    }
  ]);

  const [newEntry, setNewEntry] = useState('');
  const [selectedMood, setSelectedMood] = useState<Mood>('Happy');

  useEffect(() => {
    api.listJournal().then((entries) => setJournalEntries(entries.map((entry) => ({ id: entry.id, content: entry.content, date: new Date(entry.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }), mood: entry.mood as Mood })))).catch(() => undefined);
  }, []);

  const handleAddEntry = () => {
    if (newEntry.trim().length < 10) {
      Alert.alert('Entry Too Short', 'Please write at least 10 characters.');
      return;
    }

    const entry = {
      id: Date.now(),
      content: newEntry.trim(),
      date: new Date().toLocaleDateString('en-IN', { 
        year: 'numeric', month: 'short', day: 'numeric' 
      }),
      mood: selectedMood
    };

    api.createJournal({ content: entry.content, mood: entry.mood }).then((created) => setJournalEntries((current) => [{ id: Number(created.id) || Date.now(), content: created.content, date: new Date(created.created_at).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' }), mood: created.mood as Mood }, ...current])).catch(() => setJournalEntries((current) => [entry, ...current]));
    setNewEntry('');
    setSelectedMood('Happy');
    Alert.alert('Entry Added', 'Your journal entry has been saved!');
  };

  const handleEditEntry = (entry: JournalRecord) => {
    Alert.prompt(
      'Edit Entry',
      'Update your journal entry:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
           onPress: (text?: string) => {
            if (text && text.trim().length >= 10) {
              setJournalEntries(journalEntries.map(e => 
                e.id === entry.id ? { ...e, content: text.trim() } : e
              ));
              Alert.alert('Updated', 'Entry updated!');
            } else {
              Alert.alert('Error', 'Entry must be at least 10 characters.');
            }
          }
        }
      ],
      'plain-text',
      entry.content
    );
  };

  const handleDeleteEntry = (entry: JournalRecord) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
              setJournalEntries(journalEntries.filter(e => e.id !== entry.id));
            if (typeof entry.id === 'string') api.deleteJournal(entry.id).catch(() => undefined);
            Alert.alert('Deleted', 'Entry deleted.');
          }
        }
      ]
    );
  };

  const getWeeklyStats = () => {
    const thisWeek = journalEntries.filter(entry => {
      const entryDate = new Date(entry.date);
      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      return entryDate >= weekAgo;
    });
    return thisWeek.length;
  };

  return (
    <View style={styles.container}>
      <Header />
      
      <StatsSection 
        totalEntries={journalEntries.length}
        weeklyEntries={getWeeklyStats()}
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <MoodSelector selectedMood={selectedMood} onMoodSelect={setSelectedMood} />

        <JournalInput
          value={newEntry}
          onChangeText={setNewEntry}
          onSubmit={handleAddEntry}
          disabled={newEntry.trim().length < 10}
        />

        <View style={styles.entriesSection}>
          <Text style={styles.entriesTitle}>Recent Entries</Text>
          
          {journalEntries.length > 0 ? (
            journalEntries.map((entry) => (
              <JournalEntry
                key={entry.id}
                entry={entry}
                onEdit={handleEditEntry}
                onDelete={handleDeleteEntry}
              />
            ))
          ) : (
            <EmptyState />
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },

  // Header Styles
  header: {
    backgroundColor: '#fdf2f8',
    paddingTop: 40,
    paddingBottom: 15,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  logoIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#dc2626',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: { fontSize: 20 },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#dc2626',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 1,
  },

  // Stats Styles
  stats: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    paddingTop: 15,
    gap: 10,
  },
  stat: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statNum: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#dc2626',
  },
  statLabel: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },

  // Content Styles
  content: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 15,
  },

  // Mood Selector Styles
  moodContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  moodTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  moodOption: {
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginRight: 6,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    minWidth: 50,
  },
  selectedMood: { backgroundColor: '#dc2626' },
  moodEmoji: { fontSize: 20, marginBottom: 2 },
  moodText: {
    fontSize: 9,
    color: '#64748b',
    fontWeight: '600',
  },
  selectedMoodText: { color: '#ffffff' },

  // Input Styles
  inputContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#1e293b',
    minHeight: 100,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  input: {
    fontSize: 14,
    color: '#1e293b',
    textAlignVertical: 'top',
    flex: 1,
    minHeight: 50,
  },
  charCount: {
    fontSize: 10,
    color: '#64748b',
    textAlign: 'right',
    marginTop: 6,
  },

  // Add Button Styles
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    backgroundColor: '#dc2626',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#1e293b',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 3,
    marginBottom: 20,
  },
  disabledBtn: {
    backgroundColor: '#9ca3af',
    borderColor: '#d1d5db',
  },
  addIcon: { fontSize: 16, marginRight: 6 },
  addText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  disabledText: { color: '#d1d5db' },

  // Entries Section Styles
  entriesSection: { marginBottom: 20 },
  entriesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },

  // Journal Card Styles
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  cardInfo: { flex: 1 },
  cardDate: { fontSize: 12, color: '#64748b' },
  cardMood: {
    fontSize: 14,
    color: '#dc2626',
    fontWeight: 'bold',
  },
  editBtn: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
  },
  cardText: {
    fontSize: 14,
    color: '#1e293b',
    lineHeight: 20,
  },

  // Empty State Styles
  empty: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  emptyIcon: { fontSize: 40, marginBottom: 8 },
  emptyTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
  },
});
