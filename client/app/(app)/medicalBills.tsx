import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';

const BillItem = ({ name, date, amount, onPress }) => (
  <TouchableOpacity style={styles.billCard} onPress={onPress}>
    <View style={styles.billInfo}>
      <Text style={styles.billName}>{name}</Text>
      <Text style={styles.billDate}>{date}</Text>
      <Text style={styles.billAmount}>{amount}</Text>
    </View>
    <View style={styles.actions}>
      <Text style={styles.actionIcon}>📄</Text>
      <Text style={styles.actionIcon}>⬇️</Text>
    </View>
  </TouchableOpacity>
);

export default function MedicalBillsScreen() {
  const [bills, setBills] = useState([
    { id: 1, name: 'Bill - 1', date: 'Aug 28, 2025', amount: '₹2,850' },
    { id: 2, name: 'Bill - 2', date: 'Aug 15, 2025', amount: '₹1,250' },
    { id: 3, name: 'Bill - 3', date: 'Jul 30, 2025', amount: '₹3,450' },
  ]);

  const handleBillPress = (bill) => {
    Alert.alert(
      bill.name,
      `Date: ${bill.date}\nAmount: ${bill.amount}`,
      [
        { text: 'View', onPress: () => Alert.alert('View', 'Opening bill...') },
        { text: 'Download', onPress: () => Alert.alert('Download', 'Downloading...') },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => setBills(bills.filter(b => b.id !== bill.id))
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const handleUpload = () => {
    Alert.alert(
      'Upload Bill',
      'Choose upload method:',
      [
        { text: 'Camera', onPress: () => Alert.alert('Camera', 'Opening camera...') },
        { text: 'Gallery', onPress: () => Alert.alert('Gallery', 'Opening gallery...') },
        { 
          text: 'Document', 
          onPress: () => {
            const newBill = {
              id: Date.now(),
              name: `Bill - ${bills.length + 1}`,
              date: new Date().toLocaleDateString('en-IN', { 
                year: 'numeric', month: 'short', day: 'numeric' 
              }),
              amount: '₹' + Math.floor(Math.random() * 5000 + 500)
            };
            setBills([newBill, ...bills]);
            Alert.alert('Success', 'Bill uploaded!');
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  const totalAmount = bills.reduce((sum, bill) => 
    sum + parseInt(bill.amount.replace('₹', '').replace(',', '')), 0
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>🏥</Text>
        </View>
        <View>
          <Text style={styles.title}>Medical Bills</Text>
          <Text style={styles.subtitle}>Manage documents</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.stats}>
        <View style={styles.stat}>
          <Text style={styles.statNum}>{bills.length}</Text>
          <Text style={styles.statLabel}>Bills</Text>
        </View>
        <View style={styles.stat}>
          <Text style={styles.statNum}>₹{totalAmount.toLocaleString('en-IN')}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>
      </View>

      {/* Bills List */}
      <ScrollView style={styles.content}>
        {bills.length > 0 ? (
          bills.map((bill) => (
            <BillItem
              key={bill.id}
              name={bill.name}
              date={bill.date}
              amount={bill.amount}
              onPress={() => handleBillPress(bill)}
            />
          ))
        ) : (
          <View style={styles.empty}>
            <Text style={styles.emptyIcon}>📄</Text>
            <Text style={styles.emptyText}>No Bills Yet</Text>
          </View>
        )}
      </ScrollView>

      {/* Upload Button */}
      <TouchableOpacity style={styles.uploadBtn} onPress={handleUpload}>
        <Text style={styles.uploadIcon}>⬆️</Text>
        <Text style={styles.uploadText}>Upload Bills</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#f1f5f9',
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
    backgroundColor: '#4f46e5',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  logoText: { fontSize: 24 },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc2626',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
  },
  stats: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingTop: 20,
    gap: 15,
  },
  stat: {
    flex: 1,
    backgroundColor: '#ffffff',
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
    color: '#4f46e5',
  },
  statLabel: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  billCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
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
  billInfo: {
    flex: 1,
  },
  billName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 4,
  },
  billDate: {
    fontSize: 12,
    color: '#64748b',
    marginBottom: 4,
  },
  billAmount: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#059669',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionIcon: {
    fontSize: 18,
    padding: 8,
  },
  uploadBtn: {
    position: 'absolute',
    bottom: 30,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    backgroundColor: '#4f46e5',
    borderRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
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
  empty: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
  },
});