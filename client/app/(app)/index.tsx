import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Colors } from '@/constants/Colors';

const Title = () => <Text style={styles.title}>Vita Bot</Text>;

export default function VitaBotScreen() {
  return (
    <ScrollView style={styles.container}>
        <Title />
        <View style={styles.chatBubbleUser}>
            <Text style={styles.chatText}>Hi! Vita Bot. I need u to tell me about the symptoms of Piles.</Text>
        </View>
        <View style={styles.chatBubbleBot}>
            <Text style={styles.chatText}>
                Hey Harivansh! Piles (also known as hemorrhoids) are swollen veins...
                {'\n\n'}
                If symptoms persist, it`s best to consult a doctor.
            </Text>
        </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 15 },
    title: { fontSize: 36, fontWeight: 'bold', color: Colors.light.red, textAlign: 'center', marginVertical: 20, fontFamily: 'monospace' },
    chatBubbleUser: { backgroundColor: Colors.light.white, padding: 15, borderRadius: 20, borderWidth: 1.5, borderColor: Colors.light.black, marginBottom: 20, alignSelf: 'flex-end', maxWidth: '80%'},
    chatBubbleBot: { backgroundColor: Colors.light.white, padding: 15, borderRadius: 20, borderWidth: 1.5, borderColor: Colors.light.black, alignSelf: 'flex-start', maxWidth: '80%'},
    chatText: { fontSize: 16, color: Colors.light.text }
});