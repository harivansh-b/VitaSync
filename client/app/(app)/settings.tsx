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
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';

const { width } = Dimensions.get('window');

// Custom Switch Component
const CustomSwitch = ({ value, onValueChange, activeColor = '#4f46e5' }) => (
  <Switch
    value={value}
    onValueChange={onValueChange}
    trackColor={{ false: '#767577', true: activeColor }}
    thumbColor={value ? '#ffffff' : '#f4f3f4'}
    ios_backgroundColor="#767577"
  />
);

// Settings Card Component
const SettingsCard = ({ icon, title, subtitle, rightComponent, onPress, style }) => (
  <TouchableOpacity
    style={[styles.settingsCard, style]}
    onPress={onPress}
    activeOpacity={0.7}
  >
    <View style={styles.cardContent}>
      <View style={styles.leftSection}>
        <View style={styles.iconContainer}>
          <Text style={styles.iconText}>{icon}</Text>
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.cardTitle}>{title}</Text>
          {subtitle && <Text style={styles.cardSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightComponent}
    </View>
  </TouchableOpacity>
);

// Section Header Component
const SectionHeader = ({ title }) => (
  <Text style={styles.sectionHeader}>{title}</Text>
);

// Modal for theme selection
const ThemeModal = ({ visible, onClose, currentTheme, onThemeChange }) => (
  <Modal visible={visible} transparent animationType="slide">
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
              currentTheme === option.value && styles.modalOptionSelected
            ]}
            onPress={() => {
              onThemeChange(option.value);
              onClose();
            }}
          >
            <Text style={styles.modalOptionIcon}>{option.icon}</Text>
            <Text style={styles.modalOptionText}>{option.label}</Text>
            {currentTheme === option.value && (
              <Text style={styles.checkMark}>✓</Text>
            )}
          </TouchableOpacity>
        ))}
        <TouchableOpacity style={styles.modalCloseButton} onPress={onClose}>
          <Text style={styles.modalCloseText}>Cancel</Text>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

// Language Modal
const LanguageModal = ({ visible, onClose, currentLanguage, onLanguageChange }) => {
  const languages = [
    'English (India)',
    'English (US)',
    'Hindi',
    'Tamil',
    'Telugu',
    'Bengali',
    'Marathi',
    'Gujarati'
  ];

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <Text style={styles.modalTitle}>Select Language</Text>
          <ScrollView style={styles.languageList}>
            {languages.map((lang) => (
              <TouchableOpacity
                key={lang}
                style={[
                  styles.modalOption,
                  currentLanguage === lang && styles.modalOptionSelected
                ]}
                onPress={() => {
                  onLanguageChange(lang);
                  onClose();
                }}
              >
                <Text style={styles.modalOptionText}>{lang}</Text>
                {currentLanguage === lang && (
                  <Text style={styles.checkMark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity style={styles.modalCloseButton} onPress={onClose}>
            <Text style={styles.modalCloseText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default function VitaBotSettingsScreen() {
  // Profile state
  const [username, setUsername] = useState('Harivansh B');
  const [email, setEmail] = useState('abc@gmail.com');
  const [password, setPassword] = useState('********');
  const [showPassword, setShowPassword] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);

  // App preferences
  const [theme, setTheme] = useState('light');
  const [notifications, setNotifications] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [language, setLanguage] = useState('English (India)');
  const [autoSync, setAutoSync] = useState(true);
  const [locationEnabled, setLocationEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);

  // Modal states
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);

  const handleSaveProfile = () => {
    setIsEditingProfile(false);
    Alert.alert('Success', 'Profile updated successfully!');
  };

  const handlePasswordChange = () => {
    Alert.prompt(
      'Change Password',
      'Enter your new password:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Change',
          onPress: (newPassword) => {
            if (newPassword && newPassword.length >= 6) {
              setPassword('*'.repeat(newPassword.length));
              Alert.alert('Success', 'Password changed successfully!');
            } else if (newPassword) {
              Alert.alert('Error', 'Password must be at least 6 characters long!');
            }
          }
        }
      ],
      'secure-text'
    );
  };



  const showAbout = () => {
    Alert.alert(
      'About VitaBot',
      'VitaBot v1.0.0\nAI Health Assistant\nBuilt with React Native\n\nYour personal health companion for better wellness tracking and medical guidance.',
      [{ text: 'OK' }]
    );
  };

  const showHelp = () => {
    Alert.alert(
      'Help & Support',
      'Need help? Contact us:\n\n📧 support@vitabot.com\n🌐 www.vitabot.com/help\n📞 +91-800-VITABOT\n\nWe\'re here to help you stay healthy!',
      [{ text: 'OK' }]
    );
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
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <Text style={styles.logoText}>🏥</Text>
            </View>
            <View style={styles.titleContainer}>
              <Text style={styles.title}>Settings</Text>
              <Text style={styles.subtitle}>VitaBot Configuration</Text>
            </View>
          </View>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        
        {/* Profile Section */}
        <SectionHeader title="PROFILE" />
        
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

          <View style={styles.profileField}>
            <Text style={styles.fieldLabel}>Password</Text>
            <View style={styles.inputContainer}>
              <Text style={styles.inputIcon}>🔒</Text>
              <Text style={styles.displayText}>
                {showPassword ? 'mypassword123' : password}
              </Text>
              <TouchableOpacity
                onPress={() => setShowPassword(!showPassword)}
                style={styles.eyeButton}
              >
                <Text style={styles.eyeIcon}>{showPassword ? '🙈' : '👁️'}</Text>
              </TouchableOpacity>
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
                  <Text style={styles.saveButtonText}>Save Changes</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.editActions}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => setIsEditingProfile(true)}
                >
                  <Text style={styles.editButtonText}>Edit Profile</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.passwordButton}
                  onPress={handlePasswordChange}
                >
                  <Text style={styles.passwordButtonText}>Change Password</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>

        {/* App Preferences */}
        <SectionHeader title="APP PREFERENCES" />
        
        <SettingsCard
          icon="🎨"
          title="Appearance"
          subtitle={getThemeDisplayText()}
          rightComponent={
            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => setShowThemeModal(true)}
            >
              <Text style={styles.changeButtonText}>Change</Text>
            </TouchableOpacity>
          }
          onPress={() => setShowThemeModal(true)}
        />

        <SettingsCard
          icon="🔔"
          title="Notifications"
          subtitle={notifications ? "All notifications enabled" : "Notifications disabled"}
          rightComponent={
            <CustomSwitch
              value={notifications}
              onValueChange={setNotifications}
            />
          }
        />

        <SettingsCard
          icon={soundEnabled ? "🔊" : "🔇"}
          title="Sound Effects"
          subtitle={soundEnabled ? "App sounds enabled" : "Silent mode"}
          rightComponent={
            <CustomSwitch
              value={soundEnabled}
              onValueChange={setSoundEnabled}
            />
          }
        />

        <SettingsCard
          icon="🌐"
          title="Language & Region"
          subtitle={language}
          rightComponent={
            <TouchableOpacity
              style={styles.changeButton}
              onPress={() => setShowLanguageModal(true)}
            >
              <Text style={styles.changeButtonText}>Change</Text>
            </TouchableOpacity>
          }
          onPress={() => setShowLanguageModal(true)}
        />

        {/* Data & Security */}
        <SectionHeader title="DATA & SECURITY" />
        
        <SettingsCard
          icon="🔄"
          title="Auto Sync"
          subtitle={autoSync ? "Syncing every 15 minutes" : "Manual sync only"}
          rightComponent={
            <CustomSwitch
              value={autoSync}
              onValueChange={setAutoSync}
              activeColor="#10b981"
            />
          }
        />

        <SettingsCard
          icon="📍"
          title="Location Services"
          subtitle={locationEnabled ? "Enabled for health tracking" : "Location disabled"}
          rightComponent={
            <CustomSwitch
              value={locationEnabled}
              onValueChange={setLocationEnabled}
              activeColor="#f59e0b"
            />
          }
        />

        <SettingsCard
          icon="🔐"
          title="Biometric Login"
          subtitle={biometricEnabled ? "Fingerprint/Face ID enabled" : "Use password only"}
          rightComponent={
            <CustomSwitch
              value={biometricEnabled}
              onValueChange={setBiometricEnabled}
              activeColor="#8b5cf6"
            />
          }
        />

        {/* Privacy & Support */}
        <SectionHeader title="PRIVACY & SUPPORT" />
        
        <SettingsCard
          icon="🛡️"
          title="Privacy Settings"
          subtitle="Control data sharing and permissions"
          rightComponent={<Text style={styles.arrow}>➤</Text>}
          onPress={() => Alert.alert('Privacy Settings', 'Privacy controls coming soon!')}
        />

        <SettingsCard
          icon="💾"
          title="Backup & Restore"
          subtitle="Last backup: Today"
          rightComponent={<Text style={styles.arrow}>➤</Text>}
          onPress={() => Alert.alert('Backup & Restore', 'Your data is automatically backed up to secure cloud storage.')}
        />

        <SettingsCard
          icon="❓"
          title="Help & Support"
          subtitle="Get help • FAQ • Contact us"
          rightComponent={<Text style={styles.arrow}>➤</Text>}
          onPress={showHelp}
        />

        <SettingsCard
          icon="ℹ️"
          title="About VitaBot"
          subtitle="Version 1.0.0 • What's new"
          rightComponent={<Text style={styles.arrow}>➤</Text>}
          onPress={showAbout}
        />



        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>VitaBot Health Assistant</Text>
          <Text style={styles.footerSubtext}>Version 1.0.0 • Build 2025 September</Text>
        </View>
      </ScrollView>

      {/* Theme Selection Modal */}
      <ThemeModal
        visible={showThemeModal}
        onClose={() => setShowThemeModal(false)}
        currentTheme={theme}
        onThemeChange={setTheme}
      />

      {/* Language Selection Modal */}
      <LanguageModal
        visible={showLanguageModal}
        onClose={() => setShowLanguageModal(false)}
        currentLanguage={language}
        onLanguageChange={setLanguage}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },

  // Header Styles
  header: {
    backgroundColor: '#f1f5f9',
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIcon: {
    width: 50,
    height: 50,
    backgroundColor: '#4f46e5',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  logoText: {
    fontSize: 24,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#dc2626',
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
    marginTop: 2,
  },

  // Content Styles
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
    letterSpacing: 1,
  },

  // Profile Section Styles
  profileSection: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  profileField: {
    marginBottom: 20,
  },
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
  inputIcon: {
    fontSize: 18,
    marginRight: 12,
  },
  textInput: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
  },
  displayText: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  eyeButton: {
    padding: 4,
  },
  eyeIcon: {
    fontSize: 18,
  },
  profileActions: {
    marginTop: 10,
  },
  editActions: {
    flexDirection: 'row',
    gap: 12,
  },
  editButton: {
    flex: 1,
    backgroundColor: '#4f46e5',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  editButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
  },
  passwordButton: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#4f46e5',
  },
  passwordButtonText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontSize: 16,
  },
  saveButton: {
    flex: 1,
    backgroundColor: '#10b981',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 16,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontWeight: '600',
    fontSize: 16,
  },

  // Settings Card Styles
  settingsCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 48,
    height: 48,
    backgroundColor: '#4f46e5',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  iconText: {
    fontSize: 24,
  },
  textContainer: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 18,
  },
  changeButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4f46e5',
  },
  changeButtonText: {
    color: '#4f46e5',
    fontWeight: '600',
    fontSize: 14,
  },
  arrow: {
    fontSize: 18,
    color: '#4f46e5',
    fontWeight: 'bold',
  },



  // Footer
  footer: {
    alignItems: 'center',
    paddingVertical: 30,
    gap: 4,
  },
  footerText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '600',
  },
  footerSubtext: {
    fontSize: 12,
    color: '#9ca3af',
  },

  // Modal Styles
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
    width: width * 0.85,
    maxHeight: '70%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
  modalTitle: {
    fontSize: 20,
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
  modalOptionIcon: {
    fontSize: 20,
    marginRight: 12,
  },
  modalOptionText: {
    flex: 1,
    fontSize: 16,
    color: '#374151',
    fontWeight: '500',
  },
  checkMark: {
    fontSize: 18,
    color: '#4f46e5',
    fontWeight: 'bold',
  },
  modalCloseButton: {
    marginTop: 20,
    paddingVertical: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 10,
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 16,
    color: '#6b7280',
    fontWeight: '600',
  },
  languageList: {
    maxHeight: 300,
  },
});