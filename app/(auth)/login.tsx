import React, { useState } from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { Colors } from '@/constants/Colors';
import AuthInput from '@/components/AuthInput';
import PrimaryButton from '@/components/PrimaryButton';

export default function LoginScreen() {
  const [email, setEmail] = useState('abc@gmail.com');
  const [password, setPassword] = useState('**********');
  const router = useRouter();

  const handleLogin = () => {
    // On successful login, replace the auth stack with the app stack
    router.replace('/(app)');
  };

  return (
    <View style={styles.container}>
        <View style={styles.logoContainer}>
            <Image source={require('@/assets/images/logo.png')} style={styles.logo} />
            <Text style={styles.title}>Vita Sync</Text>
        </View>

      <View style={styles.box}>
        <AuthInput label="Email / Username:" value={email} setValue={setEmail} />
        <AuthInput label="Password:" value={password} setValue={setPassword} isPassword />
        <Text style={styles.forgotPassword}>Forgot Password?</Text>
        <PrimaryButton title="Login" onPress={handleLogin} />
      </View>

      <View style={styles.box}>
        <PrimaryButton title="Signup" onPress={() => router.push('/signup')} />
        <PrimaryButton title="Continue with Google" iconName="google" />
        <PrimaryButton title="Continue with Apple" iconName="apple" />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: Colors.light.background, justifyContent: 'center', padding: 20 },
    logoContainer: { alignItems: 'center', marginBottom: 20 },
    logo: { width: 100, height: 100 },
    title: { fontSize: 42, fontWeight: 'bold', color: Colors.light.red, textAlign: 'center', fontFamily: 'monospace' },
    box: { backgroundColor: Colors.light.primary, padding: 20, borderRadius: 20, marginVertical: 10, borderWidth: 2, borderColor: Colors.light.black },
    forgotPassword: { textAlign: 'right', marginVertical: 10, color: Colors.light.text, fontWeight: 'bold' },
});