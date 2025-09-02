import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type Props = {
  title: string;
  onPress: () => void;
  iconName?: React.ComponentProps<typeof MaterialCommunityIcons>['name'];
  style?: object;
  textStyle?: object;
};

const PrimaryButton = ({ title, onPress, iconName, style, textStyle }: Props) => (
  <TouchableOpacity style={[styles.button, style]} onPress={onPress}>
    <View style={styles.content}>
      {iconName && (
        <MaterialCommunityIcons 
          name={iconName} 
          size={22} 
          color="#F72585" 
          style={styles.icon} 
        />
      )}
      <Text style={[styles.buttonText, textStyle]}>{title}</Text>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  button: {
    backgroundColor: 'white',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 25,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'black',
  },
  content: { 
    flexDirection: 'row', 
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { 
    marginRight: 10 
  },
  buttonText: { 
    color: '#F72585', // red/pink - matches login/signup screens
    fontWeight: 'bold', 
    fontSize: 20, // increased to match login/signup buttons
  },
});

export default PrimaryButton;