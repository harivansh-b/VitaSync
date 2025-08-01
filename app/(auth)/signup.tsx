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
            <View style={styles.logoContainer}>
                <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
                <Text style={styles.title}>Vita Sync</Text>
            </View>
            <View style={styles.box}>
                <AuthInput label="Username:" value={username} setValue={setUsername} />
                <AuthInput label="Email:" value={email} setValue={setEmail} />
                <AuthInput label="Password:" value={password} setValue={setPassword} isPassword />
                <AuthInput label="Retype - Password:" value={rePassword} setValue={setRePassword} isPassword />
                <AuthInput label="Phone:" value={phone} setValue={setPhone} />
                <PrimaryButton title="Signup" onPress={() => router.replace('/login')} />
            </View>
        </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
    scrollContainer: {
        flexGrow: 1,
        backgroundColor: Colors.light.background,
    },
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 20,
    },
    logo: {
        width: 100,
        height: 100,
    },
    title: {
        fontSize: 42,
        fontWeight: 'bold',
        color: Colors.light.red,
        textAlign: 'center',
        fontFamily: 'monospace'
    },
    box: {
        backgroundColor: Colors.light.primary,
        padding: 20,
        borderRadius: 20,
        borderWidth: 2,
        borderColor: Colors.light.black
    },
});