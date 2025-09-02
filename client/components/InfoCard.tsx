import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/Colors';

type Props = { content: string };

const InfoCard = ({ content }: Props) => (
  <View style={styles.card}>
    <Text style={styles.cardText}>{content}</Text>
  </View>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.light.card,
    paddingVertical: 20,
    paddingHorizontal: 25,
    borderRadius: 25,
    marginVertical: 8,
    borderWidth: 1.5,
    borderColor: Colors.light.border,
  },
  cardText: { color: Colors.light.text, fontSize: 16, fontWeight: '500' },
});

export default InfoCard;