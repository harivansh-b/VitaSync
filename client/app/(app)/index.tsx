import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform } from 'react-native';

// Compact Header
const Header = () => (
  <View style={styles.header}>
    <View style={styles.logoIcon}>
      <Text style={styles.logoText}>🏥</Text>
    </View>
    <View>
      <Text style={styles.title}>Vita Bot</Text>
      <Text style={styles.subtitle}>AI Health Assistant</Text>
    </View>
  </View>
);

export default function VitaBotScreen() {
  const [message, setMessage] = useState('');

  const handleSendMessage = () => {
    if (message.trim()) {
      console.log('Sending message:', message);
      setMessage('');
    }
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <Header />
      
      <ScrollView style={styles.chatArea}>
        <View style={styles.messages}>
          {/* User Message */}
          <View style={styles.userMsg}>
            <View style={styles.userBubble}>
              <Text style={styles.userText}>
                Hi! Vita Bot.{'\n\n'}
                I need u to tell me about the symptoms of Piles.
              </Text>
            </View>
            <Text style={styles.time}>2:34 PM</Text>
          </View>
          
          {/* Bot Message */}
          <View style={styles.botMsg}>
            <View style={styles.botAvatar}>
              <Text>🤖</Text>
            </View>
            <View style={styles.botContent}>
              <View style={styles.botBubble}>
                <Text style={styles.botText}>
                  <Text style={styles.greeting}>Hey Harivansh!</Text>
                  {'\n\n'}
                  Piles (hemorrhoids) are swollen veins in the lower rectum and anus.
                  {'\n\n'}
                  <Text style={styles.bold}>Common symptoms:</Text>
                  {'\n'}
                  <Text style={styles.symptom}>1. Bleeding</Text> - Bright red blood during bowel movements.
                  {'\n'}
                  <Text style={styles.symptom}>2. Pain</Text> - Especially while sitting or passing stools.
                  {'\n'}
                  <Text style={styles.symptom}>3. Itching</Text> - Around the anal region.
                  {'\n'}
                  <Text style={styles.symptom}>4. Swelling</Text> - A lump near the anus.
                  {'\n'}
                  <Text style={styles.symptom}>5. Mucus discharge</Text> - After passing stools.
                  {'\n'}
                  <Text style={styles.symptom}>6. Incomplete evacuation</Text> - Feeling after stools.
                  {'\n\n'}
                  Can be internal (inside rectum) or external (outside anus).
                  {'\n\n'}
                  <Text style={styles.important}>If symptoms persist, consult a doctor.</Text>
                  {'\n\n'}
                  Need more details? 😊
                </Text>
              </View>
              <Text style={styles.time}>2:35 PM</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Input Area */}
      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.attachBtn}>
          <Text style={styles.attachIcon}>📎</Text>
        </TouchableOpacity>
        
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            placeholder="Type your health question..."
            placeholderTextColor="#94a3b8"
            value={message}
            onChangeText={setMessage}
            multiline
          />
        </View>
        
        <TouchableOpacity 
          style={[styles.sendBtn, message.trim() && styles.sendBtnActive]}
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
  
  // Header
  header: {
    backgroundColor: '#f1f5f9',
    paddingTop: 40,
    paddingBottom: 15,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  logoIcon: {
    width: 40,
    height: 40,
    backgroundColor: '#4f46e5',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  logoText: {
    fontSize: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 1,
  },
  
  // Chat Area
  chatArea: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  messages: {
    padding: 15,
    gap: 15,
  },
  
  // User Message
  userMsg: {
    alignItems: 'flex-end',
  },
  userBubble: {
    backgroundColor: '#4f46e5',
    padding: 12,
    borderRadius: 15,
    borderTopRightRadius: 4,
    maxWidth: '80%',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  userText: {
    fontSize: 14,
    color: '#ffffff',
    lineHeight: 20,
  },
  
  // Bot Message
  botMsg: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  botAvatar: {
    width: 32,
    height: 32,
    backgroundColor: '#06b6d4',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  botContent: {
    flex: 1,
  },
  botBubble: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 15,
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },
  botText: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 20,
  },
  
  // Message Time
  time: {
    fontSize: 10,
    color: '#94a3b8',
    marginTop: 4,
    marginHorizontal: 6,
  },
  
  // Text Formatting
  greeting: {
    fontWeight: 'bold',
    color: '#dc2626',
    fontSize: 15,
  },
  bold: {
    fontWeight: 'bold',
    color: '#1e293b',
  },
  symptom: {
    fontWeight: 'bold',
    color: '#dc2626',
  },
  important: {
    fontStyle: 'italic',
    fontWeight: '600',
    color: '#7c3aed',
    backgroundColor: '#f3f4f6',
    padding: 8,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#7c3aed',
    marginTop: 4,
  },

  // Input Container
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#ffffff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  attachBtn: {
    width: 36,
    height: 36,
    backgroundColor: '#f1f5f9',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  attachIcon: {
    fontSize: 16,
    transform: [{ rotate: '45deg' }],
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 36,
    maxHeight: 100,
  },
  input: {
    fontSize: 14,
    color: '#334155',
    lineHeight: 18,
    textAlignVertical: 'top',
  },
  sendBtn: {
    width: 36,
    height: 36,
    backgroundColor: '#94a3b8',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  sendBtnActive: {
    backgroundColor: '#4f46e5',
    shadowColor: '#4f46e5',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  sendIcon: {
    fontSize: 16,
    color: '#ffffff',
    fontWeight: 'bold',
  },
});