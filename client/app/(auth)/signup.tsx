import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/Colors';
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
        <ScrollView contentContainerStyle={styles.scrollContainer}>
            <View style={styles.container}>
                <View style={styles.header}>
                    <View style={styles.logoContainer}>
                        <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
                        <Text style={styles.logoText}>VitaSync</Text>
                    </View>
                    <Text style={styles.title}>Vita Sync</Text>
                </View>
                
                <View style={styles.formContainer}>
                    <View style={styles.box}>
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
                            onPress={() => router.replace('/login')} 
                            style={styles.signupButton}
                            textStyle={styles.signupButtonText}
                        />
                    </View>
                </View>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
        backgroundColor: '#9BF6FF', // Light blue/cyan background
    },
    container: {
        flex: 1,
        padding: 20,
        paddingTop: 60,
    },
    header: {
        alignItems: 'center',
        marginBottom: 40,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    logo: {
        width: 40,
        height: 40,
        marginRight: 10,
    },
    logoText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
    },
    title: {
        fontSize: 48,
        fontWeight: 'bold',
        color: '#FF0000', // Red color for title
        textAlign: 'center',
        fontFamily: 'System', // Use system font
        letterSpacing: 2,
    },
    formContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    box: {
        backgroundColor: '#00BFFF', // Bright blue background
        padding: 30,
        paddingVertical: 40,
        borderRadius: 25,
        borderWidth: 3,
        borderColor: '#000000',
        width: '100%',
        maxWidth: 400,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 8,
    },
    inputLabel: {
        color: '#FFD700', // Gold/yellow color for labels
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    signupButton: {
        backgroundColor: '#E0E0E0', // Light gray background
        marginTop: 30,
        paddingVertical: 15,
        borderRadius: 25,
        borderWidth: 2,
        borderColor: '#000',
    },
    signupButtonText: {
        color: '#FF1493', // Pink/magenta color for button text
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
    },
});