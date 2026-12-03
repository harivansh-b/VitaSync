import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  Alert,
  Modal,
} from 'react-native';

export default function VitaBotSettingsScreen() {
  const [username, setUsername] = useState('Harivansh B');
  const [email, setEmail] = useState('abc@gmail.com');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  
  const [notifications, setNotifications] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoSync, setAutoSync] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  
  const [theme, setTheme] = useState('light');
  const [language, setLanguage] = useState('English (India)');
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  const handleSaveProfile = () => {
    if (!username.trim() || !email.trim()) {
      Alert.alert('Error', 'Username and email cannot be empty!');
      return;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Alert.alert('Error', 'Please enter a valid email address!');
      return;
    }

    setIsEditingProfile(false);
    Alert.alert('Success', 'Profile updated successfully!');
  };

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert('Error', 'All password fields are required!');
      return;
    }
    
    if (newPassword.length < 6) {
      Alert.alert('Error', 'New password must be at least 6 characters long!');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      Alert.alert('Error', 'New passwords do not match!');
      return;
    }

    // Reset password fields
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setIsChangingPassword(false);
    Alert.alert('Success', 'Password changed successfully!');
  };

  const handleNotificationToggle = (value: boolean) => {
    setNotifications(value);
    if (value) {
      Alert.alert('Notifications Enabled', 'You will receive health reminders and updates.');
    } else {
      Alert.alert('Notifications Disabled', 'You will not receive any notifications.');
    }
  };

  const handleSoundToggle = (value: boolean) => {
    setSoundEnabled(value);
    // In a real app, this would configure the sound system
    console.log('Sound effects:', value ? 'enabled' : 'disabled');
  };

  const handleAutoSyncToggle = (value: boolean) => {
    setAutoSync(value);
    if (value) {
      Alert.alert('Auto-Sync Enabled', 'Your health data will sync automatically.');
      // In a real app, start sync process
    } else {
      Alert.alert('Auto-Sync Disabled', 'You will need to manually sync your data.');
    }
  };

  const handleLocationToggle = (value: boolean) => {
    setLocationEnabled(value);
    if (value) {
      // In a real app, request location permission
      Alert.alert('Location Access', 'Location services enabled for better health tracking.');
    } else {
      Alert.alert('Location Disabled', 'Location-based features will not work.');
    }
  };

  const handleBiometricToggle = (value: boolean) => {
    setBiometricEnabled(value);
    if (value) {
      // In a real app, setup biometric authentication
      Alert.alert('Biometric Setup', 'Biometric authentication has been enabled.');
    } else {
      Alert.alert('Biometric Disabled', 'You will use password for authentication.');
    }
  };

  const handleThemeChange = (selectedTheme: string) => {
    setTheme(selectedTheme);
    setShowThemeModal(false);
    
    // In a real app, apply theme changes
    switch (selectedTheme) {
      case 'light':
        Alert.alert('Theme Changed', 'Light mode activated');
        break;
      case 'dark':
        Alert.alert('Theme Changed', 'Dark mode activated');
        break;
      case 'system':
        Alert.alert('Theme Changed', 'System default theme applied');
        break;
    }
  };

  const handleLanguageChange = (selectedLanguage: string) => {
    setLanguage(selectedLanguage);
    setShowLanguageModal(false);
    Alert.alert('Language Changed', `App language changed to ${selectedLanguage}`);
  };

  const getThemeDisplayText = () => {
    switch (theme) {
      case 'light': return 'Light Mode';
      case 'dark': return 'Dark Mode';
      case 'system': return 'System Default';
      default: return 'Light Mode';
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>🏥</Text>
        </View>
        <View>
          <Text style={styles.title}>Settings</Text>
          <Text style={styles.subtitle}>VitaBot Configuration</Text>
        </View>
      </View>

      <ScrollView style={styles.content}>
        
        {/* Profile Section */}
        <Text style={styles.sectionHeader}>PROFILE</Text>
        
        <View style={styles.profileSection}>
          <View style={styles.profileField}>
            <Text style={styles.fieldLabel}>Username</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>👤</Text>
              {isEditingProfile ? (
                <TextInput
                  style={styles.textInput}
                  value={username}
                  onChangeText={setUsername}
                  placeholder="Enter username"
                />
              ) : (
                <Text style={styles.displayText}>{username}</Text>
              )}
            </View>
          </View>

          <View style={styles.profileField}>
            <Text style={styles.fieldLabel}>Email</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>📧</Text>
              {isEditingProfile ? (
                <TextInput
                  style={styles.textInput}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="Enter email"
                  keyboardType="email-address"
                />
              ) : (
                <Text style={styles.displayText}>{email}</Text>
              )}
            </View>
          </View>

          <View style={styles.profileActions}>
            {isEditingProfile ? (
              <View style={styles.editActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setIsEditingProfile(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSaveProfile}
                >
                  <Text style={styles.saveButtonText}>Save</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                style={styles.editButton}
                onPress={() => setIsEditingProfile(true)}
              >
                <Text style={styles.editButtonText}>Edit Profile</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Password Section */}
        <Text style={styles.sectionHeader}>SECURITY</Text>
        
        <View style={styles.profileSection}>
          <TouchableOpacity
            style={styles.passwordToggle}
            onPress={() => setIsChangingPassword(!isChangingPassword)}
          >
            <Text style={styles.passwordToggleText}>
              {isChangingPassword ? 'Cancel Password Change' : 'Change Password'}
            </Text>
            <Text style={styles.arrow}>{isChangingPassword ? '▲' : '▼'}</Text>
          </TouchableOpacity>

          {isChangingPassword && (
            <View style={styles.passwordSection}>
              <View style={styles.profileField}>
                <Text style={styles.fieldLabel}>Current Password</Text>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputIcon}>🔒</Text>
                  <TextInput
                    style={styles.textInput}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    placeholder="Enter current password"
                    secureTextEntry
                  />
                </View>
              </View>

              <View style={styles.profileField}>
                <Text style={styles.fieldLabel}>New Password</Text>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputIcon}>🔑</Text>
                  <TextInput
                    style={styles.textInput}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="Enter new password"
                    secureTextEntry
                  />
                </View>
              </View>

              <View style={styles.profileField}>
                <Text style={styles.fieldLabel}>Confirm New Password</Text>
                <View style={styles.inputContainer}>
                  <Text style={styles.inputIcon}>🔑</Text>
                  <TextInput
                    style={styles.textInput}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm new password"
                    secureTextEntry
                  />
                </View>
              </View>

              <TouchableOpacity
                style={styles.changePasswordButton}
                onPress={handlePasswordChange}
              >
                <Text style={styles.changePasswordButtonText}>Update Password</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.settingsCard}>
            <View style={styles.cardContent}>
              <Text style={styles.cardIcon}>{biometricEnabled ? "👆" : "🔐"}</Text>
              <View style={styles.cardInfo}>
                <Text style={styles.cardTitle}>Biometric Authentication</Text>
                <Text style={styles.cardSubtitle}>
                  {biometricEnabled ? "Fingerprint/Face ID enabled" : "Use password only"}
                </Text>
              </View>
              <Switch
                value={biometricEnabled}
                onValueChange={handleBiometricToggle}
                trackColor={{ false: '#767577', true: '#4f46e5' }}
                thumbColor={biometricEnabled ? '#ffffff' : '#f4f3f4'}
              />
            </View>
          </View>
        </View>

        {/* App Preferences */}
        <Text style={styles.sectionHeader}>APP PREFERENCES</Text>
        
        <TouchableOpacity
          style={styles.settingsCard}
          onPress={() => setShowThemeModal(true)}
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardIcon}>🎨</Text>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>Appearance</Text>
              <Text style={styles.cardSubtitle}>{getThemeDisplayText()}</Text>
            </View>
            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => setShowThemeModal(true)}
            >
              <Text style={styles.changeButtonText}>Change</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        <View style={styles.settingsCard}>
          <View style={styles.cardContent}>
            <Text style={styles.cardIcon}>🔔</Text>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>Notifications</Text>
              <Text style={styles.cardSubtitle}>
                {notifications ? "All notifications enabled" : "Notifications disabled"}
              </Text>
            </View>
            <Switch
              value={notifications}
              onValueChange={handleNotificationToggle}
              trackColor={{ false: '#767577', true: '#4f46e5' }}
              thumbColor={notifications ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>

        <View style={styles.settingsCard}>
          <View style={styles.cardContent}>
            <Text style={styles.cardIcon}>{soundEnabled ? "🔊" : "🔇"}</Text>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>Sound Effects</Text>
              <Text style={styles.cardSubtitle}>
                {soundEnabled ? "App sounds enabled" : "Silent mode"}
              </Text>
            </View>
            <Switch
              value={soundEnabled}
              onValueChange={handleSoundToggle}
              trackColor={{ false: '#767577', true: '#4f46e5' }}
              thumbColor={soundEnabled ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>

        <View style={styles.settingsCard}>
          <View style={styles.cardContent}>
            <Text style={styles.cardIcon}>{autoSync ? "🔄" : "⏸️"}</Text>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>Auto-Sync Data</Text>
              <Text style={styles.cardSubtitle}>
                {autoSync ? "Automatic data synchronization" : "Manual sync required"}
              </Text>
            </View>
            <Switch
              value={autoSync}
              onValueChange={handleAutoSyncToggle}
              trackColor={{ false: '#767577', true: '#4f46e5' }}
              thumbColor={autoSync ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>

        <View style={styles.settingsCard}>
          <View style={styles.cardContent}>
            <Text style={styles.cardIcon}>{locationEnabled ? "📍" : "📍"}</Text>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>Location Services</Text>
              <Text style={styles.cardSubtitle}>
                {locationEnabled ? "Location tracking enabled" : "Location services disabled"}
              </Text>
            </View>
            <Switch
              value={locationEnabled}
              onValueChange={handleLocationToggle}
              trackColor={{ false: '#767577', true: '#4f46e5' }}
              thumbColor={locationEnabled ? '#ffffff' : '#f4f3f4'}
            />
          </View>
        </View>

        <TouchableOpacity
          style={styles.settingsCard}
          onPress={() => setShowLanguageModal(true)}
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardIcon}>🌐</Text>
            <View style={styles.cardInfo}>
              <Text style={styles.cardTitle}>Language</Text>
              <Text style={styles.cardSubtitle}>{language}</Text>
            </View>
            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => setShowLanguageModal(true)}
            >
              <Text style={styles.changeButtonText}>Change</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>VitaBot Health Assistant</Text>
          <Text style={styles.footerSubtext}>Version 1.0.0 • Build 2025 September</Text>
        </View>
      </ScrollView>

      {/* Theme Modal */}
      <Modal visible={showThemeModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Choose Theme</Text>
            {[
              { value: 'light', label: 'Light Mode', icon: '☀️' },
              { value: 'dark', label: 'Dark Mode', icon: '🌙' },
              { value: 'system', label: 'System Default', icon: '⚙️' }
            ].map((option) => (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.modalOption,
                  theme === option.value && styles.modalOptionSelected
                ]}
                onPress={() => handleThemeChange(option.value)}
              >
                <Text style={styles.modalOptionIcon}>{option.icon}</Text>
                <Text style={styles.modalOptionText}>{option.label}</Text>
                {theme === option.value && (
                  <Text style={styles.checkMark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
            <TouchableOpacity 
              style={styles.modalCloseButton} 
              onPress={() => setShowThemeModal(false)}
            >
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Language Modal */}
      <Modal visible={showLanguageModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Select Language</Text>
            <ScrollView style={styles.languageList}>
              {[
                'English (India)', 'English (US)', 'Hindi', 'Tamil', 
                'Telugu', 'Bengali', 'Marathi', 'Gujarati'
              ].map((lang) => (
                <TouchableOpacity
                  key={lang}
                  style={[
                    styles.modalOption,
                    language === lang && styles.modalOptionSelected
                  ]}
                  onPress={() => handleLanguageChange(lang)}
                >
                  <Text style={styles.modalOptionText}>{lang}</Text>
                  {language === lang && (
                    <Text style={styles.checkMark}>✓</Text>
                  )}
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity 
              style={styles.modalCloseButton} 
              onPress={() => setShowLanguageModal(false)}
            >
              <Text style={styles.modalCloseText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: '#f1f5f9',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  logo: {
    width: 50,
    height: 50,
    backgroundColor: '#4f46e5',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  logoText: { fontSize: 24 },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#dc2626',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    marginTop: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4f46e5',
    marginTop: 30,
    marginBottom: 15,
    marginLeft: 5,
  },
  profileSection: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  profileField: { marginBottom: 20 },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  inputIcon: { fontSize: 18, marginRight: 12 },
  textInput: { flex: 1, fontSize: 16, color: '#374151' },
  displayText: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  profileActions: { marginTop: 10 },
  editActions: { flexDirection: 'row', gap: 12 },
  editButton: {
    backgroundColor: '#4f46e5',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  editButtonText: { color: '#ffffff', fontWeight: '600', fontSize: 16 },
  saveButton: {
    flex: 1,
    backgroundColor: '#10b981',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonText: { color: '#ffffff', fontWeight: '600', fontSize: 16 },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cancelButtonText: { color: '#6b7280', fontWeight: '600', fontSize: 16 },
  passwordToggle: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    marginBottom: 10,
  },
  passwordToggleText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#4f46e5',
  },
  passwordSection: {
    marginTop: 10,
  },
  changePasswordButton: {
    backgroundColor: '#dc2626',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  changePasswordButtonText: { color: '#ffffff', fontWeight: '600', fontSize: 16 },
  settingsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  cardIcon: { fontSize: 20, marginRight: 16 },
  cardInfo: { flex: 1 },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  cardSubtitle: { fontSize: 14, color: '#6b7280' },
  changeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4f46e5',
  },
  changeButtonText: { color: '#4f46e5', fontWeight: '600', fontSize: 14 },
  arrow: { fontSize: 18, color: '#4f46e5', fontWeight: 'bold' },
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
    gap: 4,
  },
  footerText: { fontSize: 14, color: '#6b7280', fontWeight: '600' },
  footerSubtext: { fontSize: 12, color: '#9ca3af' },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    width: '85%',
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    textAlign: 'center',
    marginBottom: 20,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginVertical: 2,
  },
  modalOptionSelected: {
    backgroundColor: '#eff6ff',
    borderWidth: 2,
    borderColor: '#4f46e5',
  },
  modalOptionIcon: { fontSize: 20, marginRight: 12 },
  modalOptionText: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  checkMark: { fontSize: 18, color: '#4f46e5', fontWeight: 'bold' },
  modalCloseButton: {
    marginTop: 20,
    paddingVertical: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalCloseText: { fontSize: 16, color: '#6b7280', fontWeight: '600' },
  languageList: { maxHeight: 300 },
});
