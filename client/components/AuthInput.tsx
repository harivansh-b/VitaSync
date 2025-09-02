import React, { useState } from 'react';
import { TextInput, StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type Props = {
  label: string;
  value: string;
  setValue: (text: string) => void;
  isPassword?: boolean;
  labelStyle?: object;
};

const AuthInput = ({ label, value, setValue, isPassword = false, labelStyle }: Props) => {
    const [isSecure, setIsSecure] = useState(isPassword);

    return (
        <View style={styles.container}>
            <Text style={[styles.label, labelStyle]}>{label}</Text>
            <View style={styles.inputContainer}>
                <TextInput
                    style={[styles.input, isPassword && styles.passwordInput]}
                    value={value}
                    onChangeText={setValue}
                    secureTextEntry={isSecure}
                    placeholderTextColor="#666"
                    autoCapitalize="none"
                />
                {isPassword && (
                    <TouchableOpacity 
                        style={styles.eyeIcon}
                        onPress={() => setIsSecure(!isSecure)}
                    >
                        <MaterialCommunityIcons 
                            name={isSecure ? 'eye-off' : 'eye'} 
                            size={20} 
                            color="#666" 
                        />
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginBottom: 24,
    },
    label: {
        fontSize: 18,
        fontWeight: '500',
        color: '#FDFFB6', // gold/yellow - matches login/signup screens
        marginBottom: 12,
    },
    inputContainer: {
        position: 'relative',
    },
    input: {
        backgroundColor: 'white',
        borderRadius: 25,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 16,
        borderWidth: 2,
        borderColor: 'black',
        color: 'black',
    },
    passwordInput: {
        paddingRight: 50, // Add space for eye icon
    },
    eyeIcon: {
        position: 'absolute',
        right: 16,
        top: 14,
    },
});

export default AuthInput;