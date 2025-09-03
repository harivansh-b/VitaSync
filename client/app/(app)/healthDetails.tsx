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
  TextInput,
  Modal,
} from 'react-native';
import { Colors } from '@/constants/Colors';

const { width } = Dimensions.get('window');

// Header Component
const Header = () => (
  <View style={styles.headerContainer}>
    <View style={styles.headerContent}>
      <View style={styles.logoContainer}>
        <View style={styles.logoIcon}>
          <Text style={styles.logoText}>📊</Text>
        </View>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Health Details</Text>
          <Text style={styles.subtitle}>Your personal health information</Text>
        </View>
      </View>
    </View>
  </View>
);

// Health Info Card Component
const HealthInfoCard = ({ label, value, unit, onEdit, cardStyle, isEditable = true }) => {
  const [scaleAnim] = useState(new Animated.Value(1));

  const handlePressIn = () => {
    if (isEditable) {
      Animated.spring(scaleAnim, {
        toValue: 0.98,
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

  const displayValue = unit ? `${value} ${unit}` : value;

  return (
    <Animated.View style={[styles.healthCard, cardStyle, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.healthContent}
        onPress={isEditable ? onEdit : undefined}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={isEditable ? 0.9 : 1}
      >
        <Text style={styles.healthLabel}>{label} : {displayValue}</Text>
        {isEditable && (
          <View style={styles.editIcon}>
            <Text style={styles.editIconText}>✏️</Text>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
};

// Add Details Button Component
const AddDetailsButton = ({ onPress }) => {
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
        <Text style={styles.addText}>Add Details</Text>
        <Text style={styles.addIcon}>⬆️</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Edit Modal Component
const EditModal = ({ visible, onClose, label, value, unit, onSave }) => {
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
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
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
            <TouchableOpacity style={styles.modalCancelButton} onPress={onClose}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalSaveButton} onPress={handleSave}>
              <Text style={styles.modalSaveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// Main Health Details Screen
export default function HealthDetailsScreen() {
  const [healthData, setHealthData] = useState({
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

  const [editModal, setEditModal] = useState({
    visible: false,
    field: '',
    label: '',
    value: '',
    unit: ''
  });

  const healthFields = [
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

  const handleEdit = (field) => {
    const fieldInfo = healthFields.find(f => f.key === field);
    setEditModal({
      visible: true,
      field: field,
      label: fieldInfo.label,
      value: healthData[field],
      unit: fieldInfo.unit
    });
  };

  const handleSave = (field, value) => {
    setHealthData(prev => ({
      ...prev,
      [field]: value
    }));
    Alert.alert('Updated', `${editModal.label} has been updated successfully!`);
  };

  const handleAddDetails = () => {
    Alert.alert(
      'Add Health Details',
      'Choose how you want to add more health information:',
      [
        {
          text: 'Manual Entry',
          onPress: () => {
            Alert.alert('Manual Entry', 'Feature to add custom health metrics will be available soon.');
          }
        },
        {
          text: 'Import from Device',
          onPress: () => {
            Alert.alert('Import Data', 'Connect to health devices and apps to sync your data automatically.');
          }
        },
        {
          text: 'Upload Report',
          onPress: () => {
            Alert.alert('Upload Report', 'Upload medical reports to extract health data automatically.');
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const getHealthScore = () => {
    // Simple health score calculation based on vital signs
    let score = 100;
    
    // Heart rate assessment (60-100 is normal)
    const hr = healthData.heartRate;
    if (hr < 60 || hr > 100) score -= 10;
    
    // Blood oxygen assessment (95-100 is normal)
    const oxygen = healthData.bloodOxygen;
    if (oxygen < 95) score -= 15;
    
    // Temperature assessment (97-99°F is normal)
    const temp = healthData.temperature;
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
      
      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{getHealthScore()}</Text>
          <Text style={styles.statLabel}>Health Score</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: vitalStatus.color }]}>
            {vitalStatus.status}
          </Text>
          <Text style={styles.statLabel}>Vital Status</Text>
        </View>
      </View>

      <ScrollView 
        style={styles.healthList} 
        contentContainerStyle={styles.healthContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.fieldsContainer}>
          {healthFields.map((field) => (
            <HealthInfoCard
              key={field.key}
              label={field.label}
              value={healthData[field.key]}
              unit={field.unit}
              onEdit={() => handleEdit(field.key)}
              cardStyle={field.fullWidth ? styles.fullWidthCard : styles.halfWidthCard}
            />
          ))}
        </View>
      </ScrollView>

      {/* Add Details Button */}
      <View style={styles.addSection}>
        <AddDetailsButton onPress={handleAddDetails} />
      </View>

      {/* Edit Modal */}
      <EditModal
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

  // Header Styles
  headerContainer: {
    backgroundColor: '#b2ebf2',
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
    borderColor: '#b2ebf2',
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

  // Health List
  healthList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  healthContent: {
    paddingTop: 20,
    paddingBottom: 120,
  },
  fieldsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },

  // Health Card Styles
  healthCard: {
    backgroundColor: '#ffffff',
    borderRadius: 25,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#1e293b',
  },
  fullWidthCard: {
    width: '100%',
  },
  halfWidthCard: {
    width: '48%',
  },
  healthContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
  },
  healthLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    flex: 1,
  },
  editIcon: {
    marginLeft: 8,
  },
  editIconText: {
    fontSize: 16,
  },

  // Add Details Section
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
  addText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 0.5,
    marginRight: 12,
  },
  addIcon: {
    fontSize: 24,
  },

  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    width: width * 0.85,
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
    textAlign: 'center',
  },
  modalInput: {
    borderWidth: 2,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1e293b',
    marginBottom: 8,
  },
  unitText: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 20,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#64748b',
  },
  modalSaveButton: {
    flex: 1,
    backgroundColor: '#dc2626',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  modalSaveText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});