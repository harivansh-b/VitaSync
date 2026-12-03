import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  TextInput,
  Modal,
  Dimensions,
} from 'react-native';
import { api } from '@/lib/api';

const { width } = Dimensions.get('window');
type HealthData = {
  name: string; age: number | string; gender: string; height: number | string; weight: number | string;
  bloodGroup: string; heartRate: number | string; bloodPressure: string; bloodOxygen: number | string; temperature: number | string;
};
type HealthField = { key: keyof HealthData; label: string; unit: string; fullWidth: boolean };
type HealthCardProps = { label: string; value: HealthData[keyof HealthData]; unit: string; onEdit: () => void; fullWidth: boolean };
type EditModalProps = { visible: boolean; onClose: () => void; label: string; value: HealthData[keyof HealthData] | ''; unit: string; onSave: (value: string) => void };
type EditState = { visible: boolean; field: keyof HealthData; label: string; value: HealthData[keyof HealthData] | ''; unit: string };

// Compact Header
const Header = () => (
  <View style={styles.header}>
    <View style={styles.logoIcon}>
      <Text style={styles.logoText}>📊</Text>
    </View>
    <View>
      <Text style={styles.title}>Health Details</Text>
      <Text style={styles.subtitle}>Your health information</Text>
    </View>
  </View>
);

// Compact Health Card
const HealthCard = ({ label, value, unit, onEdit, fullWidth }: HealthCardProps) => {
  const displayValue = unit ? `${value} ${unit}` : value;
  
  return (
    <TouchableOpacity 
      style={[styles.card, fullWidth ? styles.fullWidth : styles.halfWidth]}
      onPress={onEdit}
    >
      <Text style={styles.cardLabel}>{label}: {displayValue}</Text>
      <Text style={styles.editIcon}>✏️</Text>
    </TouchableOpacity>
  );
};

// Compact Edit Modal
const EditModal = ({ visible, onClose, label, value, unit, onSave }: EditModalProps) => {
  const [editValue, setEditValue] = useState(value?.toString() || '');

  const handleSave = () => {
    if (editValue.trim()) {
      onSave(editValue.trim());
      onClose();
    } else {
      Alert.alert('Invalid Input', 'Please enter a valid value.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Edit {label}</Text>
          <TextInput
            style={styles.modalInput}
            value={editValue}
            onChangeText={setEditValue}
            placeholder={`Enter ${label.toLowerCase()}`}
            keyboardType={label === 'Name' ? 'default' : 'numeric'}
            autoFocus
          />
          {unit && <Text style={styles.unitText}>Unit: {unit}</Text>}
          <View style={styles.modalButtons}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
              <Text style={styles.saveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// Main Screen
export default function HealthDetailsScreen() {
  const [healthData, setHealthData] = useState<HealthData>({
    name: 'Harivansh B',
    age: 18,
    gender: 'Male',
    height: 180,
    weight: 80,
    bloodGroup: 'B +ve',
    heartRate: 72,
    bloodPressure: '111/69',
    bloodOxygen: 98,
    temperature: 98
  });

  const [editModal, setEditModal] = useState<EditState>({
    visible: false,
    field: '' as keyof HealthData,
    label: '',
    value: '',
    unit: ''
  });

  useEffect(() => {
    api.getProfile().then((profile) => setHealthData((current) => ({
      ...current,
      name: profile.name || current.name,
      age: profile.age ?? current.age,
      gender: profile.gender ?? current.gender,
      height: profile.height_cm ?? current.height,
      weight: profile.weight_kg ?? current.weight,
      bloodGroup: profile.blood_group ?? current.bloodGroup,
      heartRate: profile.heart_rate ?? current.heartRate,
      bloodPressure: profile.blood_pressure ?? current.bloodPressure,
      bloodOxygen: profile.blood_oxygen ?? current.bloodOxygen,
      temperature: profile.temperature_f ?? current.temperature,
    }))).catch(() => undefined);
  }, []);

  const healthFields: HealthField[] = [
    { key: 'name', label: 'Name', unit: '', fullWidth: true },
    { key: 'age', label: 'Age', unit: 'years', fullWidth: false },
    { key: 'gender', label: 'Gender', unit: '', fullWidth: false },
    { key: 'height', label: 'Height', unit: 'cm', fullWidth: false },
    { key: 'weight', label: 'Weight', unit: 'kg', fullWidth: false },
    { key: 'bloodGroup', label: 'Blood Group', unit: '', fullWidth: true },
    { key: 'heartRate', label: 'Heart Rate', unit: 'BPM', fullWidth: false },
    { key: 'bloodPressure', label: 'BP', unit: 'mm/hg', fullWidth: false },
    { key: 'bloodOxygen', label: 'Blood Oxygen', unit: '%', fullWidth: false },
    { key: 'temperature', label: 'Temperature', unit: '°F', fullWidth: false }
  ];

  const handleEdit = (field: keyof HealthData) => {
    const fieldInfo = healthFields.find(f => f.key === field);
    if (!fieldInfo) return;
    setEditModal({
      visible: true,
      field,
      label: fieldInfo.label,
      value: healthData[field],
      unit: fieldInfo.unit
    });
  };

  const handleSave = (field: keyof HealthData, value: string) => {
    const next = { ...healthData, [field]: value };
    setHealthData(next);
    api.updateProfile({ name: String(next.name), age: Number(next.age), gender: String(next.gender), height_cm: Number(next.height), weight_kg: Number(next.weight), blood_group: String(next.bloodGroup), heart_rate: Number(next.heartRate), blood_pressure: String(next.bloodPressure), blood_oxygen: Number(next.bloodOxygen), temperature_f: Number(next.temperature) }).catch(() => undefined);
    Alert.alert('Updated', `${editModal.label} updated!`);
  };

  const handleAddDetails = () => {
    Alert.alert(
      'Add Health Details',
      'Add more health information:',
      [
        { text: 'Manual Entry', onPress: () => Alert.alert('Manual Entry', 'Coming soon.') },
        { text: 'Import Data', onPress: () => Alert.alert('Import', 'Connect devices to sync.') },
        { text: 'Upload Report', onPress: () => Alert.alert('Upload', 'Upload reports to extract data.') },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const getHealthScore = () => {
    let score = 100;
    const hr = Number(healthData.heartRate);
    const oxygen = Number(healthData.bloodOxygen);
    const temp = Number(healthData.temperature);
    
    if (hr < 60 || hr > 100) score -= 10;
    if (oxygen < 95) score -= 15;
    if (temp < 97 || temp > 99) score -= 10;
    
    return Math.max(score, 0);
  };

  const getVitalStatus = () => {
    const score = getHealthScore();
    if (score >= 90) return { status: 'Excellent', color: '#10b981' };
    if (score >= 80) return { status: 'Good', color: '#f59e0b' };
    if (score >= 70) return { status: 'Fair', color: '#f97316' };
    return { status: 'Needs Attention', color: '#ef4444' };
  };

  const vitalStatus = getVitalStatus();

  return (
    <View style={styles.container}>
      <Header />
      
      {/* Compact Stats */}
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{getHealthScore()}</Text>
          <Text style={styles.statLabel}>Health Score</Text>
        </View>
        <View style={styles.stat}>
          <Text style={[styles.statNum, { color: vitalStatus.color }]}>
            {vitalStatus.status}
          </Text>
          <Text style={styles.statLabel}>Vital Status</Text>
        </View>
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        <View style={styles.fieldsContainer}>
          {healthFields.map((field) => (
            <HealthCard
              key={field.key}
              label={field.label}
              value={healthData[field.key]}
              unit={field.unit}
              onEdit={() => handleEdit(field.key)}
              fullWidth={field.fullWidth}
            />
          ))}
        </View>
      </ScrollView>

      {/* Compact Add Button */}
      <TouchableOpacity style={styles.addBtn} onPress={handleAddDetails}>
        <Text style={styles.addText}>Add Details</Text>
        <Text style={styles.addIcon}>⬆️</Text>
      </TouchableOpacity>

      {/* Edit Modal */}
      <EditModal
        key={`${editModal.field}-${editModal.visible}`}
        visible={editModal.visible}
        onClose={() => setEditModal({ ...editModal, visible: false })}
        label={editModal.label}
        value={editModal.value}
        unit={editModal.unit}
          onSave={(value) => handleSave(editModal.field, value)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#e0f7fa',
  },

  // Header
  header: {
    backgroundColor: '#b2ebf2',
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
  logoText: {
    fontSize: 20,
  },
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

  // Stats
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
    borderColor: '#b2ebf2',
    borderWidth: 1,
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

  // List
  list: {
    flex: 1,
    paddingHorizontal: 15,
    paddingTop: 15,
  },
  fieldsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    paddingBottom: 80,
  },

  // Cards
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 15,
    paddingVertical: 12,
    paddingHorizontal: 15,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#1e293b',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fullWidth: {
    width: '100%',
  },
  halfWidth: {
    width: '48%',
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    flex: 1,
  },
  editIcon: {
    fontSize: 14,
  },

  // Add Button
  addBtn: {
    position: 'absolute',
    bottom: 25,
    left: 15,
    right: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    backgroundColor: '#dc2626',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
    borderWidth: 1,
    borderColor: '#1e293b',
  },
  addText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginRight: 8,
  },
  addIcon: {
    fontSize: 20,
  },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    width: width * 0.85,
    maxWidth: 350,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
    textAlign: 'center',
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#1e293b',
    marginBottom: 6,
  },
  unitText: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  cancelBtn: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  saveBtn: {
    flex: 1,
    backgroundColor: '#dc2626',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  saveText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
});
