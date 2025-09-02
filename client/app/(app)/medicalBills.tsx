import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Dimensions,
  Modal,
  Animated,
} from 'react-native';
import { Colors } from '@/constants/Colors';
import * as DocumentPicker from 'expo-document-picker';
import * as FileSystem from 'expo-file-system';

const { width } = Dimensions.get('window');

// Header Component
const Header = () => (
  <View style={styles.headerContainer}>
    <View style={styles.headerContent}>
      <View style={styles.logoContainer}>
        <View style={styles.logoIcon}>
          <Text style={styles.logoText}>🏥</Text>
        </View>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Medical Bills</Text>
          <Text style={styles.subtitle}>Manage your medical documents</Text>
        </View>
      </View>
    </View>
  </View>
);

// Bill Item Component
const BillItem = ({ name, date, amount, onView, onDownload, onDelete }) => {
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

  const showBillOptions = () => {
    Alert.alert(
      name,
      `Date: ${date}\nAmount: ${amount}`,
      [
        { text: 'View Details', onPress: onView },
        { text: 'Download', onPress: onDownload },
        { text: 'Delete', onPress: onDelete, style: 'destructive' },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  return (
    <Animated.View style={[styles.billCard, { transform: [{ scale: scaleAnim }] }]}>
      <TouchableOpacity
        style={styles.billContent}
        onPress={showBillOptions}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={0.9}
      >
        <View style={styles.billInfo}>
          <View style={styles.billHeader}>
            <Text style={styles.billName}>{name}</Text>
            <View style={styles.billBadge}>
              <Text style={styles.billBadgeText}>PDF</Text>
            </View>
          </View>
          <Text style={styles.billDate}>{date}</Text>
          <Text style={styles.billAmount}>{amount}</Text>
        </View>
        
        <View style={styles.billActions}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={onView}
          >
            <Text style={styles.actionIcon}>📄</Text>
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
        <Text style={styles.uploadText}>Upload Bills</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

// Main Medical Bills Screen
export default function MedicalBillsScreen() {
  const [bills, setBills] = useState([
    {
      id: 4,
      name: 'Bill - 4',
      date: 'Aug 28, 2025',
      amount: '₹2,850',
      type: 'Consultation'
    },
    {
      id: 3,
      name: 'Bill - 3',
      date: 'Aug 15, 2025',
      amount: '₹1,250',
      type: 'Lab Tests'
    },
    {
      id: 2,
      name: 'Bill - 2',
      date: 'Jul 30, 2025',
      amount: '₹3,450',
      type: 'Medicine'
    },
    {
      id: 1,
      name: 'Bill - 1',
      date: 'Jul 12, 2025',
      amount: '₹890',
      type: 'Check-up'
    }
  ]);

  const handleViewBill = (bill) => {
    Alert.alert(
      `${bill.name} Details`,
      `Date: ${bill.date}\nType: ${bill.type}\nAmount: ${bill.amount}\n\nThis feature will open the bill in a document viewer.`,
      [{ text: 'OK' }]
    );
  };

  const handleDownloadBill = (bill) => {
    Alert.alert(
      'Download Started',
      `Downloading ${bill.name}...\n\nThe bill will be saved to your device's Downloads folder.`,
      [{ text: 'OK' }]
    );
  };

  const handleDeleteBill = (bill) => {
    Alert.alert(
      'Delete Bill',
      `Are you sure you want to delete ${bill.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setBills(bills.filter(b => b.id !== bill.id));
            Alert.alert('Deleted', `${bill.name} has been deleted.`);
          }
        }
      ]
    );
  };

  const handleUploadBills = async () => {
    Alert.alert(
      'Upload Medical Bill',
      'Choose how you want to add your medical bill:',
      [
        {
          text: 'Take Photo',
          onPress: () => {
            Alert.alert('Camera', 'Camera functionality will open to capture bill image.');
          }
        },
        {
          text: 'Choose from Gallery',
          onPress: () => {
            Alert.alert('Gallery', 'Photo gallery will open to select bill image.');
          }
        },
        {
          text: 'Select Document',
          onPress: () => {
            // Simulate document picker
            const newBill = {
              id: bills.length + 1,
              name: `Bill - ${bills.length + 1}`,
              date: new Date().toLocaleDateString('en-IN', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
              }),
              amount: '₹' + Math.floor(Math.random() * 5000 + 500),
              type: 'New Bill'
            };
            setBills([newBill, ...bills]);
            Alert.alert('Success', 'Bill uploaded successfully!');
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const getTotalAmount = () => {
    return bills.reduce((total, bill) => {
      const amount = parseInt(bill.amount.replace('₹', '').replace(',', ''));
      return total + amount;
    }, 0);
  };

  return (
    <View style={styles.container}>
      <Header />
      
      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{bills.length}</Text>
          <Text style={styles.statLabel}>Total Bills</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>₹{getTotalAmount().toLocaleString('en-IN')}</Text>
          <Text style={styles.statLabel}>Total Amount</Text>
        </View>
      </View>

      <ScrollView 
        style={styles.billsList} 
        contentContainerStyle={styles.billsContent}
        showsVerticalScrollIndicator={false}
      >
        {bills.length > 0 ? (
          bills.map((bill) => (
            <BillItem
              key={bill.id}
              name={bill.name}
              date={bill.date}
              amount={bill.amount}
              onView={() => handleViewBill(bill)}
              onDownload={() => handleDownloadBill(bill)}
              onDelete={() => handleDeleteBill(bill)}
            />
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📄</Text>
            <Text style={styles.emptyTitle}>No Bills Yet</Text>
            <Text style={styles.emptySubtitle}>
              Upload your first medical bill to get started
            </Text>
          </View>
        )}
      </ScrollView>

      {/* Upload Button */}
      <View style={styles.uploadSection}>
        <UploadButton onPress={handleUploadBills} />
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

  // Bills List
  billsList: {
    flex: 1,
    paddingHorizontal: 20,
  },
  billsContent: {
    paddingTop: 20,
    paddingBottom: 120,
  },

  // Bill Card Styles
  billCard: {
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
  billContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  billInfo: {
    flex: 1,
  },
  billHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  billName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginRight: 10,
  },
  billBadge: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  billBadgeText: {
    fontSize: 10,
    color: '#ffffff',
    fontWeight: '600',
  },
  billDate: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 4,
    fontWeight: '500',
  },
  billAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#059669',
  },
  billActions: {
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