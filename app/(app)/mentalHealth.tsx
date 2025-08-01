import React from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView } from 'react-native';
import { Colors } from '@/constants/Colors';
import InfoCard from '@/components/InfoCard';
import PrimaryButton from '@/components/PrimaryButton';

const Title = () => <Text style={styles.title}>Vita Sync</Text>;

export default function MentalHealthJournalScreen() {
  return (
    <ScrollView style={styles.container}>
      <Title />
      <InfoCard content="I am happy" />
      <InfoCard content="I am happy" />
      <InfoCard content="I am happy" />
      <InfoCard content="I am happy" />

      <View style={styles.inputContainer}>
          <TextInput 
              placeholder="Add ur today mental health journal"
              style={styles.input}
              multiline
              placeholderTextColor="#777"
          />
      </View>
      <PrimaryButton title="Add" onPress={() => {}} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15 },
    title: { fontSize: 36, fontWeight: 'bold', color: Colors.light.red, textAlign: 'center', marginVertical: 20, fontFamily: 'monospace' },
    inputContainer: { backgroundColor: Colors.light.white, padding: 15, borderRadius: 20, borderWidth: 1.5, borderColor: Colors.light.black, marginTop: 20, minHeight: 100 },
    input: { fontSize: 16, color: Colors.light.text }
});