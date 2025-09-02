import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Colors } from '@/constants/Colors';
import PrimaryButton from '@/components/PrimaryButton';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const Title = () => <Text style={styles.title}>Consultation</Text>;

const ConsultationItem = ({ name }: { name: string }) => (
    <View style={styles.card}>
        <Text style={styles.cardText}>{name}</Text>
        <View style={styles.iconContainer}>
            <TouchableOpacity><MaterialCommunityIcons name="file-find-outline" size={28} color={Colors.light.black} /></TouchableOpacity>
            <TouchableOpacity><MaterialCommunityIcons name="download-outline" size={28} color={Colors.light.black} style={{marginLeft: 15}} /></TouchableOpacity>
        </View>
    </View>
);

export default function ConsultationScreen() {
  return (
    <ScrollView style={styles.container}>
      <Title />
      <ConsultationItem name="Consultation - 4" />
      <ConsultationItem name="Consultation - 3" />
      <ConsultationItem name="Consultation - 2" />
      <ConsultationItem name="Consultation - 1" />
      <PrimaryButton title="Upload Docs" onPress={() => {}} iconName="upload-outline" />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15 },
    title: { fontSize: 36, fontWeight: 'bold', color: Colors.light.red, textAlign: 'center', marginVertical: 20, fontFamily: 'monospace' },
    card: { backgroundColor: Colors.light.white, paddingVertical: 20, paddingHorizontal: 25, borderRadius: 25, marginVertical: 8, borderWidth: 1.5, borderColor: Colors.light.black, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    cardText: { color: Colors.light.text, fontSize: 18, fontWeight: '500' },
    iconContainer: { flexDirection: 'row' }
});