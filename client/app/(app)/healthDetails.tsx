import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Colors } from '@/constants/Colors';
import InfoCard from '@/components/InfoCard';
import PrimaryButton from '@/components/PrimaryButton';

const Title = () => <Text style={styles.title}>Health Details</Text>;

export default function HealthDetailsScreen() {
  return (
    <ScrollView style={styles.container}>
      <Title />
      <InfoCard content="Name : Harivansh B" />
      <InfoCard content="Age : 18 years" />
      <InfoCard content="Gender : Male" />
      <InfoCard content="Height : 180 cm" />
      <InfoCard content="Weight : 80 kg" />
      <InfoCard content="Blood Group : B +ve" />
      <InfoCard content="Heart Rate: 72 BPM" />
      <InfoCard content="BP: 111/69 mm/hg" />
      <InfoCard content="BloodOxygen : 98%" />
      <InfoCard content="Temperature : 98°F" />
      <PrimaryButton title="Add Details" onPress={() => {}} iconName="plus-box-outline" />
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