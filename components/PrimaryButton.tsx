import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

type Props = {
  title: string;
  onPress: () => void;
  iconName?: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
};

const PrimaryButton = ({ title, onPress, iconName }: Props) => (
  <TouchableOpacity style={styles.button} onPress={onPress}>
    <View style={styles.content}>
      {iconName && <MaterialCommunityIcons name={iconName} size={22} color={Colors.light.text} style={styles.icon} />}
      <Text style={styles.buttonText}>{title}</Text>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    backgroundColor: Colors.light.white,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
    marginVertical: 10,
    borderWidth: 1.5,
    borderColor: Colors.light.black,
  },
  content: { flexDirection: 'row', alignItems: 'center' },
  icon: { marginRight: 10 },
  buttonText: { color: Colors.light.text, fontWeight: 'bold', fontSize: 16 },
});

export default PrimaryButton;