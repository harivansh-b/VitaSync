import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/Colors';
import PrimaryButton from '@/components/PrimaryButton';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const Title = () => <Text style={styles.title}>Medication</Text>;

type MedicationItemProps = { name: string; time: string; initialChecked?: boolean; };

const MedicationItem = ({ name, time, initialChecked = false }: MedicationItemProps) => {
    const [checked, setChecked] = useState(initialChecked);
    return (
        <View style={styles.card}>
            <View>
                <Text style={styles.cardText}>{name}</Text>
                <Text style={styles.timeText}>{time}</Text>
            </View>
            <TouchableOpacity onPress={() => setChecked(!checked)}>
                <MaterialCommunityIcons name={checked ? "checkbox-marked" : "checkbox-blank-outline"} size={30} color={Colors.light.black} />
            </TouchableOpacity>
        </View>
    );
}

export default function MedicationScreen() {
  return (
    <ScrollView style={styles.container}>
      <Title />
      <MedicationItem name="Paracetamol - 650" time="Morning - 10.00 a.m" initialChecked={true} />
      <MedicationItem name="Cetirizine Tablet" time="Morning - 10.00 a.m" initialChecked={true} />
      <MedicationItem name="Dry Cough Syrup" time="Morning - 8.00 a.m" initialChecked={true} />
      <MedicationItem name="Paracetamol - 650" time="Evening - 8.00 p.m" />
      <MedicationItem name="Cetirizine Tablet" time="Evening - 8.00 p.m" />
      <MedicationItem name="Dry Cough Syrup" time="Evening - 6.00 p.m" />
      <PrimaryButton title="Add Medication" onPress={() => {}} iconName="plus" />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15 },
    title: { fontSize: 36, fontWeight: 'bold', color: Colors.light.red, textAlign: 'center', marginVertical: 20, fontFamily: 'monospace' },
    card: { backgroundColor: Colors.light.white, paddingVertical: 15, paddingHorizontal: 25, borderRadius: 25, marginVertical: 8, borderWidth: 1.5, borderColor: Colors.light.black, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardText: { color: Colors.light.text, fontSize: 18, fontWeight: '500' },
    timeText: { color: Colors.light.text, fontSize: 14, }
});