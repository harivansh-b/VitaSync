import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import AuthInput from '@/components/AuthInput';
import PrimaryButton from '@/components/PrimaryButton';

export default function SignupScreen() {
    const [username, setUsername] = useState('Alan Walker');
    const [email, setEmail] = useState('abc@gmail.com');
    const [password, setPassword] = useState('**********');
    const [rePassword, setRePassword] = useState('**********');
    const [phone, setPhone] = useState('9123007781');
    const router = useRouter();

    return (
        <KeyboardAvoidingView 
            style={styles.container} 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView 
                contentContainerStyle={styles.scrollViewContent}
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
            >
                {/* Header */}
                <View style={styles.header}>
                <View style={styles.logoContainer}>
                    <View style={styles.logoBackground}>
                    <MaterialCommunityIcons 
                        name="heart-pulse" 
                        size={32} 
                        color="#00D4AA" 
                    />
                    </View>
                    <Text style={styles.logoText}>VitaSync</Text>
                </View>
                </View>
                
                {/* Main Signup Form */}
                <View style={styles.formContainer}>
                    <AuthInput 
                        label="Username:" 
                        value={username} 
                        setValue={setUsername} 
                        labelStyle={styles.inputLabel}
                    />
                    <AuthInput 
                        label="Email:" 
                        value={email} 
                        setValue={setEmail} 
                        labelStyle={styles.inputLabel}
                    />
                    <AuthInput 
                        label="Password:" 
                        value={password} 
                        setValue={setPassword} 
                        isPassword 
                        labelStyle={styles.inputLabel}
                    />
                    <AuthInput 
                        label="Retype - Password:" 
                        value={rePassword} 
                        setValue={setRePassword} 
                        isPassword 
                        labelStyle={styles.inputLabel}
                    />
                    <AuthInput 
                        label="Phone:" 
                        value={phone} 
                        setValue={setPhone} 
                        labelStyle={styles.inputLabel}
                    />
                    <PrimaryButton 
                        title="Signup" 
                        onPress={() => router.replace('/(app)')} 
                        style={styles.signupButton}
                        textStyle={styles.signupButtonText}
                    />
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#9BF6FF', // light cyan - same as login
    },
    scrollViewContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 20,
        paddingVertical: 20,
    },
    header: {
        alignItems: 'center',
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    logoBackground: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: {
        width: 0,
        height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    logoText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#000000',
    },
    logo: {
        width: 150,
        height: 100,
    },
    title: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#EF4444', // red
        fontFamily: 'monospace',
    },
    formContainer: {
        backgroundColor: '#13D1FF', // cyan-400 - same as login
        borderRadius: 24,
        padding: 25,
        borderWidth: 3,
        borderColor: 'black',
    },
    inputLabel: {
        color: '#FDFFB6', // gold/yellow - same as login
        fontSize: 18,
        fontWeight: '500',
        marginBottom: 12,
    },
    signupButton: {
        backgroundColor: 'white', // white background - same as login
        marginTop: 24,
        paddingVertical: 14,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: 'black',
        alignItems: 'center',
    },
    signupButtonText: {
        color: '#F72585', // red/pink - same as login buttons
        fontSize: 20,
        fontWeight: 'bold',
    },
});