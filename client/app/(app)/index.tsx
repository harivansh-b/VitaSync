import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';
import { Colors } from '@/constants/Colors';

const Title = () => (
  <View style={styles.headerContainer}>
    <View style={styles.headerContent}>
      <View style={styles.logoContainer}>
        <View style={styles.logoIcon}>
          <Text style={styles.logoText}>🏥</Text>
        </View>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Vita Bot</Text>
          <Text style={styles.subtitle}>AI Health Assistant</Text>
        </View>
      </View>
    </View>
  </View>
);

export default function VitaBotScreen() {
  const [message, setMessage] = useState('');

  const handleSendMessage = () => {
    if (message.trim()) {
      // Handle message sending logic here
      console.log('Sending message:', message);
      setMessage('');
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <Title />
      
      <ScrollView style={styles.chatArea} contentContainerStyle={styles.chatContent}>
        <View style={styles.messageContainer}>
          <View style={styles.userMessageWrapper}>
            <View style={styles.chatBubbleUser}>
              <Text style={styles.chatTextUser}>
                Hi! Vita Bot.{'\n\n'}
                I need u to tell me about the symptoms of Piles.
              </Text>
            </View>
            <View style={styles.messageTime}>
              <Text style={styles.timeText}>2:34 PM</Text>
            </View>
          </View>
          
          <View style={styles.botMessageWrapper}>
            <View style={styles.botAvatar}>
              <Text style={styles.avatarText}>🤖</Text>
            </View>
            <View style={styles.botContentWrapper}>
              <View style={styles.chatBubbleBot}>
                <Text style={styles.chatTextBot}>
                  <Text style={styles.greeting}>Hey Harivansh!</Text>
                  {'\n\n'}
                  Piles (also known as hemorrhoids) are swollen veins in the lower rectum and anus.
                  {'\n\n'}
                  <Text style={styles.subheading}>Here are the common symptoms:</Text>
                  {'\n\n'}
                  <Text style={styles.bold}>Symptoms of Piles:</Text>
                  {'\n'}
                  <Text style={styles.symptomItem}>1. Bleeding</Text> - Bright red blood during or after bowel movements.
                  {'\n'}
                  <Text style={styles.symptomItem}>2. Pain or Discomfort</Text> - Especially while sitting or passing stools.
                  {'\n'}
                  <Text style={styles.symptomItem}>3. Itching or Irritation</Text> - Around the anal region.
                  {'\n'}
                  <Text style={styles.symptomItem}>4. Swelling</Text> - A lump or swelling near the anus.
                  {'\n'}
                  <Text style={styles.symptomItem}>5. Mucus Discharge</Text> - A slimy discharge after passing stools.
                  {'\n'}
                  <Text style={styles.symptomItem}>6. Feeling of Incomplete Evacuation</Text> - Even after passing stools.
                  {'\n\n'}
                  Piles can be internal (inside the rectum) or external (outside the anus).
                  {'\n\n'}
                  <Text style={styles.important}>If symptoms persist, it's best to consult a doctor for proper diagnosis and treatment.</Text>
                  {'\n\n'}
                  Let me know if you need more details! 😊
                </Text>
              </View>
              <View style={styles.messageTime}>
                <Text style={styles.timeText}>2:35 PM</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Message Input Area */}
      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.attachmentButton}>
          <Text style={styles.attachmentIcon}>📎</Text>
        </TouchableOpacity>
        
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.textInput}
            placeholder="Type your health question..."
            placeholderTextColor="#94a3b8"
            value={message}
            onChangeText={setMessage}
            multiline
          />
        </View>
        
        <TouchableOpacity 
          style={[styles.sendButton, message.trim() ? styles.sendButtonActive : null]}
          onPress={handleSendMessage}
          disabled={!message.trim()}
        >
          <Text style={styles.sendIcon}>➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  
  // Header Styles
  headerContainer: {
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
    color: '#1e293b',
    fontFamily: 'monospace',
    letterSpacing: 1,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
    marginTop: 2,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0fdf4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#bbf7d0',
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22c55e',
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#16a34a',
  },
  
  // Chat Area Styles
  chatArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  chatContent: {
    padding: 20,
    paddingBottom: 30,
  },
  messageContainer: {
    gap: 20,
  },
  
  // User Message Styles
  userMessageWrapper: {
    alignItems: 'flex-end',
  },
  chatBubbleUser: {
    backgroundColor: '#4f46e5',
    padding: 16,
    borderRadius: 20,
    borderTopRightRadius: 5,
    maxWidth: '80%',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  chatTextUser: {
    fontSize: 16,
    color: '#ffffff',
    lineHeight: 22,
    fontWeight: '500',
  },
  
  // Bot Message Styles
  botMessageWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  botAvatar: {
    width: 40,
    height: 40,
    backgroundColor: '#06b6d4',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 5,
    shadowColor: '#06b6d4',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarText: {
    fontSize: 18,
  },
  botContentWrapper: {
    flex: 1,
  },
  chatBubbleBot: {
    backgroundColor: '#ffffff',
    padding: 18,
    borderRadius: 20,
    borderTopLeftRadius: 5,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
  },
  chatTextBot: {
    fontSize: 16,
    color: '#334155',
    lineHeight: 24,
  },
  
  // Message Time
  messageTime: {
    marginTop: 6,
    marginHorizontal: 8,
  },
  timeText: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  
  // Text Formatting
  greeting: {
    fontWeight: '700',
    color: '#dc2626',
    fontSize: 17,
  },
  subheading: {
    fontWeight: '600',
    color: '#1e293b',
    fontSize: 16,
  },
  bold: {
    fontWeight: '700',
    color: '#0f172a',
    fontSize: 16,
  },
  symptomItem: {
    fontWeight: '700',
    color: '#dc2626',
  },
  important: {
    fontStyle: 'italic',
    fontWeight: '600',
    color: '#7c3aed',
    backgroundColor: '#f3f4f6',
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#7c3aed',
    marginTop: 8,
  },

  // Input Container Styles
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#ffffff',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 8,
  },
  attachmentButton: {
    width: 40,
    height: 40,
    backgroundColor: '#f1f5f9',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  attachmentIcon: {
    fontSize: 18,
    transform: [{ rotate: '45deg' }],
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 40,
    maxHeight: 120,
  },
  textInput: {
    fontSize: 16,
    color: '#334155',
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  sendButton: {
    width: 40,
    height: 40,
    backgroundColor: '#94a3b8',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 12,
  },
  sendButtonActive: {
    backgroundColor: '#4f46e5',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  sendIcon: {
    fontSize: 18,
    color: '#ffffff',
    fontWeight: 'bold',
  },
});