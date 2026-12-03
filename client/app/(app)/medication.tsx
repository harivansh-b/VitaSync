import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { api } from '@/lib/api';

type Medication = { id: string | number; name: string; time: string; taken: boolean; dosage?: string };
type MedItemProps = { med: Medication; onToggle: (id: string | number, taken: boolean) => void; onPress: () => void };

const MedItem = ({ med, onToggle, onPress }: MedItemProps) => (
  <TouchableOpacity style={styles.medCard} onPress={onPress}>
    <View style={styles.medIcon}>
      <Text>💊</Text>
    </View>
    <View style={styles.medInfo}>
      <Text style={styles.medName}>{med.name}</Text>
      <Text style={styles.medTime}>{med.time}</Text>
    </View>
    <TouchableOpacity
      style={[styles.checkbox, med.taken && styles.checked]}
      onPress={() => onToggle(med.id, !med.taken)}
    >
      <Text style={[styles.checkIcon, med.taken && styles.checkedIcon]}>
        {med.taken ? '✓' : ''}
      </Text>
    </TouchableOpacity>
  </TouchableOpacity>
);

export default function MedicationScreen() {
  const [medications, setMedications] = useState<Medication[]>([
    { id: 1, name: 'Paracetamol - 650', time: 'Morning - 10.00 a.m', taken: true },
    { id: 2, name: 'Cetirizine Tablet', time: 'Morning - 10.00 a.m', taken: true },
    { id: 3, name: 'Dry Cough Syrup', time: 'Morning - 8.00 a.m', taken: true },
    { id: 4, name: 'Paracetamol - 650', time: 'Evening - 8.00 p.m', taken: false },
    { id: 5, name: 'Cetirizine Tablet', time: 'Evening - 8.00 p.m', taken: false },
    { id: 6, name: 'Dry Cough Syrup', time: 'Evening - 6.00 p.m', taken: false }
  ]);

  useEffect(() => {
    api.listMedications().then(setMedications).catch(() => undefined);
  }, []);

  const toggleMed = (id: string | number, taken: boolean) => {
    setMedications(meds => meds.map(med => 
      med.id === id ? { ...med, taken } : med
    ));
    if (typeof id === 'string') api.updateMedication(id, taken).catch(() => undefined);
  };

  const handleMedPress = (med: Medication) => {
    Alert.alert(
      med.name,
      `${med.time} - ${med.taken ? 'Taken' : 'Pending'}`,
      [
        { 
          text: 'Edit', 
          onPress: () => Alert.alert('Edit', `Editing ${med.name}`) 
        },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => {
            Alert.alert('Delete', `Delete ${med.name}?`, [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: () => {
                  setMedications(meds => meds.filter(m => m.id !== med.id));
                  if (typeof med.id === 'string') api.deleteMedication(med.id).catch(() => undefined);
                  Alert.alert('Deleted', `${med.name} removed.`);
                }
              }
            ]);
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const addMedication = () => {
    Alert.alert('Add Medication', 'Choose method:', [
      {
        text: 'Manual',
        onPress: () => {
          const names = ['Aspirin', 'Ibuprofen', 'Amoxicillin', 'Vitamin D'];
          const times = ['Morning - 9.00 a.m', 'Afternoon - 2.00 p.m', 'Evening - 7.00 p.m'];
          const newMed = {
            id: Date.now(),
            name: names[Math.floor(Math.random() * names.length)],
            time: times[Math.floor(Math.random() * times.length)],
            taken: false
          };
          api.createMedication({ name: newMed.name, time: newMed.time }).then((created) => setMedications(meds => [...meds, created])).catch(() => setMedications(meds => [...meds, newMed]));
          Alert.alert('Added', 'Medication added!');
        }
      },
      { text: 'Scan', onPress: () => Alert.alert('Camera', 'Opening camera...') },
      { text: 'Import', onPress: () => Alert.alert('Import', 'Opening file picker...') },
      { text: 'Cancel', style: 'cancel' }
    ]);
  };

  const takenCount = medications.filter(med => med.taken).length;
  const progress = medications.length > 0 ? Math.round((takenCount / medications.length) * 100) : 0;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoIcon}>💊</Text>
        </View>
        <View>
          <Text style={styles.title}>Medication</Text>
          <Text style={styles.subtitle}>Track your daily medications</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{takenCount}/{medications.length}</Text>
          <Text style={styles.statLabel}>Taken</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNum}>{progress}%</Text>
          <Text style={styles.statLabel}>Progress</Text>
        </View>
      </View>

      {/* Medication List */}
      <ScrollView style={styles.list} contentContainerStyle={{ paddingBottom: 120 }}>
        {medications.length > 0 ? (
          medications.map(med => (
            <MedItem
              key={med.id}
              med={med}
              onToggle={toggleMed}
              onPress={() => handleMedPress(med)}
            />
          ))
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>💊</Text>
            <Text style={styles.emptyTitle}>No Medications</Text>
            <Text style={styles.emptyText}>Add your first medication to start tracking</Text>
          </View>
        )}
      </ScrollView>

      {/* Add Button */}
      <TouchableOpacity style={styles.addBtn} onPress={addMedication}>
        <Text style={styles.addIcon}>⬆️</Text>
        <Text style={styles.addText}>Add Medication</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f9ff',
  },
  header: {
    backgroundColor: '#e0f2fe',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  logo: {
    width: 50,
    height: 50,
    backgroundColor: '#dc2626',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  logoIcon: {
    fontSize: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc2626',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  stats: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 15,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  statNum: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#dc2626',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  list: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  medCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginVertical: 6,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  medIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#fef3c7',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  medInfo: {
    flex: 1,
  },
  medName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  medTime: {
    fontSize: 12,
    color: '#64748b',
  },
  checkbox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#64748b',
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checked: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  checkIcon: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'transparent',
  },
  checkedIcon: {
    color: '#fff',
  },
  addBtn: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#dc2626',
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  addIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  addText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
});
