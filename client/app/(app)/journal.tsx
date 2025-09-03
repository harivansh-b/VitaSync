import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  Animated,
} from 'react-native';
import { Colors } from '@/constants/Colors';

const { width } = Dimensions.get('window');

// Header Component
const Header = () => (
  <View style={styles.headerContainer}>
    <View style={styles.headerContent}>
      <View style={styles.logoContainer}>
        <View style={styles.logoIcon}>
          <Text style={styles.logoText}>🧠</Text>
        </View>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Vita Sync</Text>
          <Text style={styles.subtitle}>Mental Health Journal</Text>
        </View>
      </View>
    </View>
  </View>
);

// Journal Entry Component
const JournalEntry = ({ content, date, mood, onEdit, onDelete }) => {
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const showEntryOptions = () => {
    Alert.alert(
      'Journal Entry',
      `Date: ${date}\nMood: ${mood}\n\n"${content.substring(0, 50)}${content.length > 50 ? '...' : ''}"`,
      [
        { text: 'Edit', onPress: onEdit },
        { text: 'Delete', onPress: onDelete, style: 'destructive' },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const getMoodEmoji = (mood) => {
    const moodEmojis = {
      'Happy': '😊',
      'Sad': '😢',
      'Anxious': '😰',
      'Calm': '😌',
      'Excited': '🤩',
      'Tired': '😴',
      'Grateful': '🙏',
      'Stressed': '😫'
    };
    return moodEmojis[mood] || '😐';
  };

  return (
    <Animated.View style={[styles.journalCard, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.journalContent}
        onPress={showEntryOptions}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <View style={styles.journalHeader}>
          <View style={styles.moodContainer}>
            <Text style={styles.moodEmoji}>{getMoodEmoji(mood)}</Text>
            <View style={styles.dateContainer}>
              <Text style={styles.journalDate}>{date}</Text>
              <Text style={styles.journalMood}>{mood}</Text>
            </View>
          </View>
        </View>
        
        <Text style={styles.journalText} numberOfLines={3}>
          {content}
        </Text>
        
        <View style={styles.journalActions}>
          <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
            <Text style={styles.actionIcon}>✏️</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Mood Selector Component
const MoodSelector = ({ selectedMood, onMoodSelect }) => {
  const moods = [
    { name: 'Happy', emoji: '😊' },
    { name: 'Sad', emoji: '😢' },
    { name: 'Anxious', emoji: '😰' },
    { name: 'Calm', emoji: '😌' },
    { name: 'Excited', emoji: '🤩' },
    { name: 'Tired', emoji: '😴' },
    { name: 'Grateful', emoji: '🙏' },
    { name: 'Stressed', emoji: '😫' }
  ];

  return (
    <View style={styles.moodSelectorContainer}>
      <Text style={styles.moodSelectorTitle}>How are you feeling?</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.moodSelector}>
        {moods.map((mood) => (
          <TouchableOpacity
            key={mood.name}
            style={[
              styles.moodOption,
              selectedMood === mood.name && styles.selectedMoodOption
            ]}
            onPress={() => onMoodSelect(mood.name)}
          >
            <Text style={styles.moodOptionEmoji}>{mood.emoji}</Text>
            <Text style={[
              styles.moodOptionText,
              selectedMood === mood.name && styles.selectedMoodText
            ]}>
              {mood.name}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

// Add Entry Button Component
const AddEntryButton = ({ onPress, disabled }) => {
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    if (!disabled) {
      Animated.spring(scaleAnim, {
        toValue: 0.95,
        useNativeDriver: true,
      }).start();
    }
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={[styles.addButtonContainer, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={[styles.addButton, disabled && styles.disabledButton]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
        disabled={disabled}
      >
        <Text style={styles.addIcon}>📝</Text>
        <Text style={[styles.addText, disabled && styles.disabledText]}>Add Entry</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Main Mental Health Journal Screen
export default function MentalHealthJournalScreen() {
  const [journalEntries, setJournalEntries] = useState([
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
  const [selectedMood, setSelectedMood] = useState('Happy');

  const handleAddEntry = () => {
    if (newEntry.trim().length < 10) {
      Alert.alert('Entry Too Short', 'Please write at least 10 characters to create a meaningful journal entry.');
      return;
    }

    const entry = {
      id: journalEntries.length + 1,
      content: newEntry.trim(),
      date: new Date().toLocaleDateString('en-IN', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
      }),
      mood: selectedMood
    };

    setJournalEntries([entry, ...journalEntries]);
    setNewEntry('');
    setSelectedMood('Happy');
    
    Alert.alert('Entry Added', 'Your journal entry has been saved successfully!');
  };

  const handleEditEntry = (entry) => {
    Alert.prompt(
      'Edit Entry',
      'Update your journal entry:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: (text) => {
            if (text && text.trim().length >= 10) {
              setJournalEntries(journalEntries.map(e => 
                e.id === entry.id ? { ...e, content: text.trim() } : e
              ));
              Alert.alert('Updated', 'Your journal entry has been updated.');
            } else {
              Alert.alert('Error', 'Entry must be at least 10 characters long.');
            }
          }
        }
      ],
      'plain-text',
      entry.content
    );
  };

  const handleDeleteEntry = (entry) => {
    Alert.alert(
      'Delete Entry',
      'Are you sure you want to delete this journal entry?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setJournalEntries(journalEntries.filter(e => e.id !== entry.id));
            Alert.alert('Deleted', 'Journal entry has been deleted.');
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

  const getMostCommonMood = () => {
    const moodCounts = journalEntries.reduce((acc, entry) => {
      acc[entry.mood] = (acc[entry.mood] || 0) + 1;
      return acc;
    }, {});
    
    const mostCommon = Object.entries(moodCounts).reduce((a, b) => 
      moodCounts[a[0]] > moodCounts[b[0]] ? a : b
    );
    
    return mostCommon ? mostCommon[0] : 'Happy';
  };

  return (
    <View style={styles.container}>
      <Header />
      
      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{journalEntries.length}</Text>
          <Text style={styles.statLabel}>Total Entries</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{getWeeklyStats()}</Text>
          <Text style={styles.statLabel}>This Week</Text>
        </View>
      </View>

      <ScrollView 
        style={styles.content} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Mood Selector */}
        <MoodSelector 
          selectedMood={selectedMood} 
          onMoodSelect={setSelectedMood} 
        />

        {/* Input Container */}
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>How was your day?</Text>
          <TextInput
            placeholder="Share your thoughts, feelings, and experiences from today..."
            style={styles.input}
            multiline
            placeholderTextColor="#64748b"
            value={newEntry}
            onChangeText={setNewEntry}
            maxLength={1000}
          />
          <Text style={styles.characterCount}>
            {newEntry.length}/1000 characters
          </Text>
        </View>

        {/* Add Entry Button */}
        <AddEntryButton 
          onPress={handleAddEntry}
          disabled={newEntry.trim().length < 10}
        />

        {/* Journal Entries */}
        <View style={styles.entriesSection}>
          <Text style={styles.entriesTitle}>Recent Entries</Text>
          
          {journalEntries.length > 0 ? (
            journalEntries.map((entry) => (
              <JournalEntry
                key={entry.id}
                content={entry.content}
                date={entry.date}
                mood={entry.mood}
                onEdit={() => handleEditEntry(entry)}
                onDelete={() => handleDeleteEntry(entry)}
              />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>📔</Text>
              <Text style={styles.emptyTitle}>No Entries Yet</Text>
              <Text style={styles.emptySubtitle}>
                Start journaling to track your mental health journey
              </Text>
            </View>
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
  headerContainer: {
    backgroundColor: '#fdf2f8',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIcon: {
    width: 50,
    height: 50,
    backgroundColor: '#dc2626',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    shadowColor: '#dc2626',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  logoText: {
    fontSize: 24,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#dc2626',
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
    marginTop: 2,
  },

  // Stats Section
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc2626',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Content
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingTop: 20,
    paddingBottom: 30,
  },

  // Mood Selector
  moodSelectorContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  moodSelectorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  moodSelector: {
    flexDirection: 'row',
  },
  moodOption: {
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
    minWidth: 60,
  },
  selectedMoodOption: {
    backgroundColor: '#dc2626',
  },
  moodOptionEmoji: {
    fontSize: 24,
    marginBottom: 4,
  },
  moodOptionText: {
    fontSize: 10,
    color: '#64748b',
    fontWeight: '600',
  },
  selectedMoodText: {
    color: '#ffffff',
  },

  // Input Container
  inputContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 2,
    borderColor: '#1e293b',
    minHeight: 120,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  input: {
    fontSize: 16,
    color: '#1e293b',
    textAlignVertical: 'top',
    flex: 1,
    minHeight: 60,
  },
  characterCount: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'right',
    marginTop: 8,
  },

  // Add Button
  addButtonContainer: {
    marginBottom: 30,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 30,
    backgroundColor: '#dc2626',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#1e293b',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  disabledButton: {
    backgroundColor: '#9ca3af',
    borderColor: '#d1d5db',
  },
  addIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  addText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  disabledText: {
    color: '#d1d5db',
  },

  // Entries Section
  entriesSection: {
    marginBottom: 20,
  },
  entriesTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },

  // Journal Card
  journalCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  journalContent: {
    padding: 16,
  },
  journalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  moodContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moodEmoji: {
    fontSize: 32,
    marginRight: 12,
  },
  dateContainer: {
    flex: 1,
  },
  journalDate: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  journalMood: {
    fontSize: 16,
    color: '#dc2626',
    fontWeight: 'bold',
  },
  journalText: {
    fontSize: 16,
    color: '#1e293b',
    lineHeight: 24,
    marginBottom: 12,
  },
  journalActions: {
    alignItems: 'flex-end',
  },
  actionButton: {
    padding: 8,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  actionIcon: {
    fontSize: 16,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
});