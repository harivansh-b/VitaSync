import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Svg, { Path } from 'react-native-svg';
import AuthInput from '@/components/AuthInput';
import PrimaryButton from '@/components/PrimaryButton';

// Google Icon Component
const GoogleIcon = () => (
  <Svg width="24" height="24" viewBox="0 0 24 24">
    <Path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <Path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <Path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <Path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </Svg>
);

// Apple Icon Component
const AppleIcon = () => (
  <Svg width="20" height="24" viewBox="0 0 20 24">
    <Path
      d="M15.5 1.5c-1.4 0-2.7 0.6-3.6 1.5-0.8 0.8-1.4 2-1.3 3.2 1.5 0.1 3-0.8 3.8-1.7 0.8-0.9 1.3-2.1 1.1-3zm-1.1 4.7c-2 0-3.6 1.1-4.5 1.1-1 0-2.4-1-4-1-2.1 0-4 1.2-5.1 3.1-2.2 3.8-0.6 9.4 1.6 12.5 1.1 1.5 2.4 3.2 4.1 3.1 1.6-0.1 2.2-1 4.1-1s2.4 1 4.1 1c1.7-0.1 2.8-1.5 3.9-3 1.3-1.7 1.8-3.4 1.8-3.5-0.1 0-3.4-1.3-3.5-5.1-0.1-3.2 2.6-4.7 2.7-4.8-1.5-2.2-3.8-2.5-4.6-2.5z"
      fill="black"
    />
  </Svg>
);

export default function LoginScreen() {
  const [email, setEmail] = useState('abc@gmail.com');
  const [password, setPassword] = useState('**********');
  const router = useRouter();

  const handleLogin = () => {
    router.replace('/(app)');
  };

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

        {/* Main Login Form */}
        <View style={styles.formContainer}>
          {/* Email Field */}
          <AuthInput 
            label="Email / Username:" 
            value={email} 
            setValue={setEmail}
            labelStyle={styles.inputLabel}
          />

          {/* Password Field */}
          <AuthInput 
            label="Password:" 
            value={password} 
            setValue={setPassword}
            isPassword
            labelStyle={styles.inputLabel}
          />

          {/* Forgot Password */}
          <TouchableOpacity style={styles.forgotPasswordContainer}>
            <Text style={styles.forgotPassword}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Login Button */}
          <PrimaryButton 
            title="Login" 
            onPress={handleLogin}
            style={styles.loginButton}
            textStyle={styles.loginButtonText}
          />

          {/* Divider */}
          <View style={styles.divider} />

          {/* Signup Button */}
          <PrimaryButton 
            title="Signup" 
            onPress={() => router.push('/signup')}
            style={styles.signupButton}
            textStyle={styles.signupButtonText}
          />

          {/* Continue with Google */}
          <TouchableOpacity style={styles.googleButton}>
            <GoogleIcon />
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          </TouchableOpacity>

          {/* Continue with Apple */}
          <TouchableOpacity style={styles.appleButton}>
            <AppleIcon />
            <Text style={styles.appleButtonText}>Continue with Apple</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#9BF6FF', // light cyan
  },
  scrollViewContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 18,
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
    backgroundColor: '#13D1FF', // cyan-400
    borderRadius: 24,
    padding: 30,
    borderWidth: 3,
    borderColor: 'black',
  },
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 18,
    fontWeight: '500',
    color: '#FDFFB6',
    marginBottom: 12,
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
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    backgroundColor: 'white',
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingRight: 50,
    fontSize: 16,
    borderWidth: 2,
    borderColor: 'black',
    color: 'black',
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    top: 14,
  },
  forgotPasswordContainer: {
    alignSelf: 'flex-end',
    marginBottom: 24,
  },
  forgotPassword: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
    alignItems: 'center',
  },
  loginButton: {
    backgroundColor: 'white',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'black',
    marginBottom: 24,
  },
  loginButtonText: {
    color: '#F72585', // red
    fontSize: 20,
    fontWeight: 'bold',
  },
  divider: {
    height: 2,
    backgroundColor: '#0891B2', // darker cyan
    marginBottom: 24,
  },
  signupButton: {
    backgroundColor: 'white',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'black',
    marginBottom: 16,
  },
  signupButtonText: {
    color: '#F72585', // red
    fontSize: 20,
    fontWeight: 'bold',
  },
  googleButton: {
    backgroundColor: 'white',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'black',
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'center',
  },
  googleButtonText: {
    color: '#0AEFFF', // cyan
    fontSize: 20,
    fontWeight: 'bold',
    alignItems: 'flex-start',
  },
  appleButton: {
    backgroundColor: 'white',
    borderRadius: 25,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'black',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  appleIcon: {
    width: 24,
    height: 24,
    borderRadius: 4,
    backgroundColor: 'black',
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  appleButtonText: {
    color: '#FF0000', // red
    fontSize: 20,
    fontWeight: 'bold',
  },
});