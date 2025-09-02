import React, { useState } from 'react';
import { TextInput, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Colors } from '@/constants/Colors';

type Props = {
  label: string;
  value: string;
  setValue: (text: string) => void;
  isPassword?: boolean;
};

const AuthInput = ({ label, value, setValue, isPassword = false }: Props) => {
    const [isSecure, setIsSecure] = useState(isPassword);

    return (
        <View style={styles.container}>
            <Text style={styles.label}>{label}</Text>
            <View style={styles.inputContainer}>
                <TextInput
                    style={styles.input}
                    value={value}
                    onChangeText={setValue}
                    secureTextEntry={isSecure}
                    placeholderTextColor="#777"
                />
                {isPassword && (
                    <TouchableOpacity onPress={() => setIsSecure(!isSecure)}>
                        <MaterialCommunityIcons name={isSecure ? 'eye-off' : 'eye'} size={24} color={Colors.light.black} />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
  container: { marginVertical: 10 },
  label: { marginBottom: 5, color: Colors.light.text, fontSize: 14, fontWeight: 'bold' },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.light.white,
    borderRadius: 25,
    borderWidth: 1.5,
    borderColor: Colors.light.black,
    paddingHorizontal: 15,
  },
  input: { flex: 1, paddingVertical: 10, color: Colors.light.text, fontSize: 16 },
});

export default AuthInput;