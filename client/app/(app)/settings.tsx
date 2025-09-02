import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Colors } from '@/constants/Colors';
import InfoCard from '@/components/InfoCard';

const Title = () => <Text style={styles.title}>Settings</Text>;

export default function SettingsScreen() {
  return (
    <ScrollView style={styles.container}>
      <Title />
      <InfoCard content="Username : Harivansh B" />
      <InfoCard content="Email : abc@gmail.com" />
      <InfoCard content="Password : ••••••••••" />
      <InfoCard content="Mode : Light" />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 15,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: Colors.light.red,
    textAlign: 'center',
    marginVertical: 20,
    fontFamily: 'monospace',
  },
});