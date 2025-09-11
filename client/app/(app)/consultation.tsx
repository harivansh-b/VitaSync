import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';

// Compact Header
const Header = () => (
  <View style={styles.header}>
    <View style={styles.logoIcon}>
      <Text style={styles.logoText}>🩺</Text>
    </View>
    <View>
      <Text style={styles.title}>Consultation</Text>
      <Text style={styles.subtitle}>Manage your documents</Text>
    </View>
  </View>
);

// Compact Consultation Item
const ConsultationItem = ({ item, onView, onDownload, onDelete }) => (
  <TouchableOpacity
    style={styles.card}
    onPress={() => Alert.alert(
      item.name,
      `${item.date} • ${item.doctor}`,
      [
        { text: 'View', onPress: onView },
        { text: 'Download', onPress: onDownload },
        { text: 'Delete', onPress: onDelete, style: 'destructive' },
        { text: 'Cancel', style: 'cancel' }
      ]
    )}
  >
    <View style={styles.cardContent}>
      <View>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>{item.name}</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>PDF</Text>
          </View>
        </View>
        <Text style={styles.cardDate}>{item.date}</Text>
        <Text style={styles.cardDoctor}>{item.doctor}</Text>
      </View>
      
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn} onPress={onView}>
          <Text>📋</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn} onPress={onDownload}>
          <Text>⬇️</Text>
        </TouchableOpacity>
      </View>
    </View>
  </TouchableOpacity>
);

// Main Screen
export default function ConsultationScreen() {
  const [consultations, setConsultations] = useState([
    {
      id: 4,
      name: 'Consultation - 4',
      date: 'Sep 1, 2025',
      doctor: 'Dr. Sarah Wilson',
      type: 'Follow-up'
    },
    {
      id: 3,
      name: 'Consultation - 3',
      date: 'Aug 20, 2025',
      doctor: 'Dr. Michael Chen',
      type: 'Check-up'
    },
    {
      id: 2,
      name: 'Consultation - 2',
      date: 'Aug 5, 2025',
      doctor: 'Dr. Emily Rodriguez',
      type: 'Specialist'
    },
    {
      id: 1,
      name: 'Consultation - 1',
      date: 'Jul 18, 2025',
      doctor: 'Dr. James Thompson',
      type: 'Initial'
    }
  ]);

  const handleView = (item) => {
    Alert.alert(`${item.name} Details`, `${item.date} • ${item.doctor} • ${item.type}`);
  };

  const handleDownload = (item) => {
    Alert.alert('Download Started', `Downloading ${item.name}...`);
  };

  const handleDelete = (item) => {
    Alert.alert(
      'Delete?',
      `Delete ${item.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setConsultations(consultations.filter(c => c.id !== item.id));
            Alert.alert('Deleted', `${item.name} deleted.`);
          }
        }
      ]
    );
  };

  const handleUpload = () => {
    Alert.alert(
      'Upload Document',
      'Add consultation document:',
      [
        { text: 'Take Photo', onPress: () => Alert.alert('Camera', 'Camera opening...') },
        { text: 'Gallery', onPress: () => Alert.alert('Gallery', 'Gallery opening...') },
        {
          text: 'Document',
          onPress: () => {
            const doctors = ['Dr. Anderson', 'Dr. Martinez', 'Dr. Johnson'];
            const newItem = {
              id: consultations.length + 1,
              name: `Consultation - ${consultations.length + 1}`,
              date: new Date().toLocaleDateString('en-IN', { 
                year: 'numeric', month: 'short', day: 'numeric' 
              }),
              doctor: doctors[Math.floor(Math.random() * doctors.length)],
              type: 'New'
            };
            setConsultations([newItem, ...consultations]);
            Alert.alert('Success', 'Document uploaded!');
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const recentCount = consultations.filter(item => {
    const itemDate = new Date(item.date);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    return itemDate >= thirtyDaysAgo;
  }).length;

  return (
    <View style={styles.container}>
      <Header />
      
      {/* Compact Stats */}
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{consultations.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{recentCount}</Text>
          <Text style={styles.statLabel}>Recent</Text>
        </View>
      </View>

      <ScrollView style={styles.list} showsVerticalScrollIndicator={false}>
        {consultations.length > 0 ? (
          consultations.map((item) => (
            <ConsultationItem
              key={item.id}
              item={item}
              onView={() => handleView(item)}
              onDownload={() => handleDownload(item)}
              onDelete={() => handleDelete(item)}
            />
          ))
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>🩺</Text>
            <Text style={styles.emptyTitle}>No Consultations</Text>
            <Text style={styles.emptyText}>Upload your first document</Text>
          </View>
        )}
      </ScrollView>

      {/* Compact Upload Button */}
      <TouchableOpacity style={styles.uploadBtn} onPress={handleUpload}>
        <Text style={styles.uploadIcon}>⬆️</Text>
        <Text style={styles.uploadText}>Upload</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },

  // Header
  header: {
    backgroundColor: '#f1f5f9',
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
    backgroundColor: '#4f46e5',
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
    color: '#1e293b',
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
  },
  statNum: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4f46e5',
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

  // Card
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginRight: 8,
  },
  badge: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 6,
  },
  badgeText: {
    fontSize: 8,
    color: '#ffffff',
    fontWeight: '600',
  },
  cardDate: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 3,
  },
  cardDoctor: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#059669',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    width: 36,
    height: 36,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Upload
  uploadBtn: {
    position: 'absolute',
    bottom: 25,
    left: 15,
    right: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    backgroundColor: '#4f46e5',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  uploadIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  uploadText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
  },

  // Empty State
  empty: {
    alignItems: 'center',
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
    marginBottom: 6,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
  },
});