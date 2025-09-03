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
          <Text style={styles.logoText}>🩺</Text>
        </View>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Consultation</Text>
          <Text style={styles.subtitle}>Manage your consultation documents</Text>
        </View>
      </View>
    </View>
  </View>
);

// Consultation Item Component
const ConsultationItem = ({ name, date, doctor, onView, onDownload, onDelete }) => {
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

  const showConsultationOptions = () => {
    Alert.alert(
      name,
      `Date: ${date}\nDoctor: ${doctor}`,
      [
        { text: 'View Details', onPress: onView },
        { text: 'Download', onPress: onDownload },
        { text: 'Delete', onPress: onDelete, style: 'destructive' },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  return (
    <Animated.View style={[styles.consultationCard, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.consultationContent}
        onPress={showConsultationOptions}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <View style={styles.consultationInfo}>
          <View style={styles.consultationHeader}>
            <Text style={styles.consultationName}>{name}</Text>
            <View style={styles.consultationBadge}>
              <Text style={styles.consultationBadgeText}>PDF</Text>
            </View>
          </View>
          <Text style={styles.consultationDate}>{date}</Text>
          <Text style={styles.consultationDoctor}>{doctor}</Text>
        </View>
        
        <View style={styles.consultationActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={onView}
          >
            <Text style={styles.actionIcon}>📋</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={onDownload}
          >
            <Text style={styles.actionIcon}>⬇️</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Upload Button Component
const UploadButton = ({ onPress }) => {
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
    <Animated.View style={[styles.uploadButtonContainer, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.uploadButton}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <Text style={styles.uploadIcon}>⬆️</Text>
        <Text style={styles.uploadText}>Upload Docs</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Main Consultation Screen
export default function ConsultationScreen() {
  const [consultations, setConsultations] = useState([
    {
      id: 4,
      name: 'Consultation - 4',
      date: 'Sep 1, 2025',
      doctor: 'Dr. Sarah Wilson Jones',
      type: 'Follow-up'
    },
    {
      id: 3,
      name: 'Consultation - 3',
      date: 'Aug 20, 2025',
      doctor: 'Dr. Michael Chen',
      type: 'General Check-up'
    },
    {
      id: 2,
      name: 'Consultation - 2',
      date: 'Aug 5, 2025',
      doctor: 'Dr. Emily Rodriguez',
      type: 'Specialist Visit'
    },
    {
      id: 1,
      name: 'Consultation - 1',
      date: 'Jul 18, 2025',
      doctor: 'Dr. James Thompson',
      type: 'Initial Consultation'
    }
  ]);

  const handleViewConsultation = (consultation) => {
    Alert.alert(
      `${consultation.name} Details`,
      `Date: ${consultation.date}\nDoctor: ${consultation.doctor}\nType: ${consultation.type}\n\nThis feature will open the consultation document in a viewer.`,
      [{ text: 'OK' }]
    );
  };

  const handleDownloadConsultation = (consultation) => {
    Alert.alert(
      'Download Started',
      `Downloading ${consultation.name}...\n\nThe document will be saved to your device's Downloads folder.`,
      [{ text: 'OK' }]
    );
  };

  const handleDeleteConsultation = (consultation) => {
    Alert.alert(
      'Delete Consultation',
      `Are you sure you want to delete ${consultation.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setConsultations(consultations.filter(c => c.id !== consultation.id));
            Alert.alert('Deleted', `${consultation.name} has been deleted.`);
          }
        }
      ]
    );
  };

  const handleUploadDocuments = async () => {
    Alert.alert(
      'Upload Consultation Document',
      'Choose how you want to add your consultation document:',
      [
        {
          text: 'Take Photo',
          onPress: () => {
            Alert.alert('Camera', 'Camera functionality will open to capture document image.');
          }
        },
        {
          text: 'Choose from Gallery',
          onPress: () => {
            Alert.alert('Gallery', 'Photo gallery will open to select document image.');
          }
        },
        {
          text: 'Select Document',
          onPress: () => {
            // Simulate document picker
            const doctorNames = ['Dr. Anderson', 'Dr. Martinez', 'Dr. Johnson', 'Dr. Patel'];
            const newConsultation = {
              id: consultations.length + 1,
              name: `Consultation - ${consultations.length + 1}`,
              date: new Date().toLocaleDateString('en-IN', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
              }),
              doctor: doctorNames[Math.floor(Math.random() * doctorNames.length)],
              type: 'New Consultation'
            };
            setConsultations([newConsultation, ...consultations]);
            Alert.alert('Success', 'Consultation document uploaded successfully!');
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const getRecentConsultations = () => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000));
    
    return consultations.filter(consultation => {
      const consultationDate = new Date(consultation.date);
      return consultationDate >= thirtyDaysAgo;
    }).length;
  };

  return (
    <View style={styles.container}>
      <Header />
      
      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{consultations.length}</Text>
          <Text style={styles.statLabel}>Total Records</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{getRecentConsultations()}</Text>
          <Text style={styles.statLabel}>This Month</Text>
        </View>
      </View>

      <ScrollView 
        style={styles.consultationsList} 
        contentContainerStyle={styles.consultationsContent}
        showsVerticalScrollIndicator={false}
      >
        {consultations.length > 0 ? (
          consultations.map((consultation) => (
            <ConsultationItem
              key={consultation.id}
              name={consultation.name}
              date={consultation.date}
              doctor={consultation.doctor}
              onView={() => handleViewConsultation(consultation)}
              onDownload={() => handleDownloadConsultation(consultation)}
              onDelete={() => handleDeleteConsultation(consultation)}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🩺</Text>
            <Text style={styles.emptyTitle}>No Consultations Yet</Text>
            <Text style={styles.emptySubtitle}>
              Upload your first consultation document to get started
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Upload Button */}
      <View style={styles.uploadSection}>
        <UploadButton onPress={handleUploadDocuments} />
      </View>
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
    backgroundColor: '#f1f5f9',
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
    backgroundColor: '#4f46e5',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    shadowColor: '#4f46e5',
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
    fontSize: 26,
    fontWeight: '800',
    color: '#1e293b',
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
    color: '#4f46e5',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Consultations List
  consultationsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  consultationsContent: {
    paddingTop: 20,
    paddingBottom: 120,
  },

  // Consultation Card Styles
  consultationCard: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
    borderWidth: 2,
    borderColor: '#e2e8f0',
  },
  consultationContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  consultationInfo: {
    flex: 1,
  },
  consultationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  consultationName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginRight: 10,
  },
  consultationBadge: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  consultationBadgeText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '600',
  },
  consultationDate: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
    fontWeight: '500',
  },
  consultationDoctor: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#059669',
  },
  consultationActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    width: 44,
    height: 44,
    backgroundColor: '#f1f5f9',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  actionIcon: {
    fontSize: 20,
  },

  // Upload Section
  uploadSection: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
  },
  uploadButtonContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    paddingHorizontal: 30,
    backgroundColor: '#4f46e5',
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#1e293b',
  },
  uploadIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  uploadText: {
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