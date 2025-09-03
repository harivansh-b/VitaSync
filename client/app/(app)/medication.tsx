import React, { useState } from 'react';
import {
  View,
  Text,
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
          <Text style={styles.logoText}>💊</Text>
        </View>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Medication</Text>
          <Text style={styles.subtitle}>Track your daily medications</Text>
        </View>
      </View>
    </View>
  </View>
);

// Medication Item Component
const MedicationItem = ({ name, time, initialChecked = false, onToggle, onEdit, onDelete }) => {
  const [checked, setChecked] = useState(initialChecked);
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

  const handleToggle = () => {
    setChecked(!checked);
    if (onToggle) onToggle(!checked);
  };

  const showMedicationOptions = () => {
    Alert.alert(
      name,
      `Time: ${time}\nStatus: ${checked ? 'Taken' : 'Pending'}`,
      [
        { text: 'Edit', onPress: onEdit },
        { text: 'Delete', onPress: onDelete, style: 'destructive' },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  return (
    <Animated.View style={[styles.medicationCard, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.medicationContent}
        onPress={showMedicationOptions}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onLongPress={showMedicationOptions}
        activeOpacity={0.9}
      >
        <View style={styles.medicationIcon}>
          <Text style={styles.pillIcon}>💊</Text>
        </View>
        
        <View style={styles.medicationInfo}>
          <Text style={styles.medicationName}>{name}</Text>
          <Text style={styles.medicationTime}>{time}</Text>
        </View>
        
        <TouchableOpacity 
          style={[styles.checkboxContainer, checked && styles.checkedContainer]}
          onPress={handleToggle}
        >
          <Text style={[styles.checkIcon, checked && styles.checkedIcon]}>
            {checked ? '✓' : ''}
          </Text>
        </TouchableOpacity>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Add Medication Button Component
const AddMedicationButton = ({ onPress }) => {
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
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
        style={styles.addButton}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <Text style={styles.addIcon}>⬆️</Text>
        <Text style={styles.addText}>Add Medication</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Main Medication Screen
export default function MedicationScreen() {
  const [medications, setMedications] = useState([
    {
      id: 1,
      name: 'Paracetamol - 650',
      time: 'Morning - 10.00 a.m',
      taken: true,
      dosage: '650mg'
    },
    {
      id: 2,
      name: 'Cetirizine Tablet',
      time: 'Morning - 10.00 a.m',
      taken: true,
      dosage: '10mg'
    },
    {
      id: 3,
      name: 'Dry Cough Syrup',
      time: 'Morning - 8.00 a.m',
      taken: true,
      dosage: '5ml'
    },
    {
      id: 4,
      name: 'Paracetamol - 650',
      time: 'Evening - 8.00 p.m',
      taken: false,
      dosage: '650mg'
    },
    {
      id: 5,
      name: 'Cetirizine Tablet',
      time: 'Evening - 8.00 p.m',
      taken: false,
      dosage: '10mg'
    },
    {
      id: 6,
      name: 'Dry Cough Syrup',
      time: 'Evening - 6.00 p.m',
      taken: false,
      dosage: '5ml'
    }
  ]);

  const handleMedicationToggle = (id, taken) => {
    setMedications(medications.map(med => 
      med.id === id ? { ...med, taken } : med
    ));
  };

  const handleEditMedication = (medication) => {
    Alert.alert(
      'Edit Medication',
      `Editing ${medication.name}\n\nThis feature will open the medication editor.`,
      [{ text: 'OK' }]
    );
  };

  const handleDeleteMedication = (medication) => {
    Alert.alert(
      'Delete Medication',
      `Are you sure you want to delete ${medication.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setMedications(medications.filter(med => med.id !== medication.id));
            Alert.alert('Deleted', `${medication.name} has been removed.`);
          }
        }
      ]
    );
  };

  const handleAddMedication = () => {
    Alert.alert(
      'Add New Medication',
      'Choose how you want to add your medication:',
      [
        {
          text: 'Manual Entry',
          onPress: () => {
            const medicationNames = ['Aspirin', 'Ibuprofen', 'Amoxicillin', 'Vitamin D'];
            const times = ['Morning - 9.00 a.m', 'Afternoon - 2.00 p.m', 'Evening - 7.00 p.m'];
            
            const newMedication = {
              id: medications.length + 1,
              name: medicationNames[Math.floor(Math.random() * medicationNames.length)],
              time: times[Math.floor(Math.random() * times.length)],
              taken: false,
              dosage: '10mg'
            };
            setMedications([...medications, newMedication]);
            Alert.alert('Success', 'Medication added successfully!');
          }
        },
        {
          text: 'Scan Prescription',
          onPress: () => {
            Alert.alert('Camera', 'Camera will open to scan prescription and extract medication details.');
          }
        },
        {
          text: 'Import from File',
          onPress: () => {
            Alert.alert('File Import', 'File picker will open to import medication schedule.');
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const getTakenCount = () => {
    return medications.filter(med => med.taken).length;
  };

  const getTodayProgress = () => {
    const taken = getTakenCount();
    const total = medications.length;
    return total > 0 ? Math.round((taken / total) * 100) : 0;
  };

  return (
    <View style={styles.container}>
      <Header />
      
      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{getTakenCount()}/{medications.length}</Text>
          <Text style={styles.statLabel}>Taken Today</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{getTodayProgress()}%</Text>
          <Text style={styles.statLabel}>Progress</Text>
        </View>
      </View>

      <ScrollView 
        style={styles.medicationsList} 
        contentContainerStyle={styles.medicationsContent}
        showsVerticalScrollIndicator={false}
      >
        {medications.length > 0 ? (
          medications.map((medication) => (
            <MedicationItem
              key={medication.id}
              name={medication.name}
              time={medication.time}
              initialChecked={medication.taken}
              onToggle={(taken) => handleMedicationToggle(medication.id, taken)}
              onEdit={() => handleEditMedication(medication)}
              onDelete={() => handleDeleteMedication(medication)}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>💊</Text>
            <Text style={styles.emptyTitle}>No Medications</Text>
            <Text style={styles.emptySubtitle}>
              Add your first medication to start tracking
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Add Medication Button */}
      <View style={styles.addSection}>
        <AddMedicationButton onPress={handleAddMedication} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f9ff',
  },

  // Header Styles
  headerContainer: {
    backgroundColor: '#e0f2fe',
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
    borderColor: '#e0f2fe',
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

  // Medications List
  medicationsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  medicationsContent: {
    paddingTop: 20,
    paddingBottom: 120,
  },

  // Medication Card Styles
  medicationCard: {
    backgroundColor: '#ffffff',
    borderRadius: 25,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#1e293b',
  },
  medicationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  medicationIcon: {
    width: 50,
    height: 50,
    backgroundColor: '#fef3c7',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  pillIcon: {
    fontSize: 24,
  },
  medicationInfo: {
    flex: 1,
  },
  medicationName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  medicationTime: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
  },
  checkboxContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#64748b',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkedContainer: {
    backgroundColor: '#10b981',
    borderColor: '#10b981',
  },
  checkIcon: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'transparent',
  },
  checkedIcon: {
    color: '#ffffff',
  },

  // Add Medication Section
  addSection: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
  },
  addButtonContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 30,
    backgroundColor: '#dc2626',
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#1e293b',
  },
  addIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  addText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 0.5,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 22,
  },
});