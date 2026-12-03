import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { api, type Document } from '@/lib/api';

const palette = { bg: '#F4F8F7', card: '#FFFFFF', ink: '#19383D', muted: '#6D8587', accent: '#0F766E', soft: '#E2F2EE', border: '#DCE8E6' };

export default function ConsultationScreen() {
  const [items, setItems] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const load = () => api.listDocuments('consultation').then(setItems).catch(() => Alert.alert('Offline', 'Could not load consultations from the server.')).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  const recent = useMemo(() => { const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 30); return items.filter((item) => new Date(item.date) >= cutoff).length; }, [items]);
  const upload = async () => {
    const result = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'image/*'], copyToCacheDirectory: false });
    if (result.canceled) return;
    const file = result.assets[0];
    try { const created = await api.uploadDocument({ uri: file.uri, name: file.name || 'consultation-document', type: file.mimeType }, { name: file.name || 'Consultation document', document_type: 'consultation', date: new Date().toISOString().slice(0, 10), doctor: 'Not specified' }); setItems((current) => [created, ...current]); }
    catch { Alert.alert('Upload failed', 'The document could not be saved. Please check the server connection.'); }
  };
  const remove = (item: Document) => Alert.alert('Delete document?', item.name, [{ text: 'Cancel', style: 'cancel' }, { text: 'Delete', style: 'destructive', onPress: async () => { try { await api.deleteDocument(item.id); setItems((current) => current.filter((entry) => entry.id !== item.id)); } catch { Alert.alert('Delete failed', 'Please try again.'); } } }]);
  return <View style={styles.screen}>
    <View style={styles.header}><View><Text style={styles.eyebrow}>RECORDS</Text><Text style={styles.title}>Consultations</Text><Text style={styles.subtitle}>Your visits, kept in one place</Text></View><Text style={styles.headerIcon}>🩺</Text></View>
    <View style={styles.stats}><View><Text style={styles.statValue}>{items.length}</Text><Text style={styles.statLabel}>Total visits</Text></View><View><Text style={styles.statValue}>{recent}</Text><Text style={styles.statLabel}>Last 30 days</Text></View></View>
    <FlatList data={items} keyExtractor={(item) => item.id} contentContainerStyle={styles.list} refreshing={loading} onRefresh={load} ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyIcon}>🩺</Text><Text style={styles.emptyTitle}>{loading ? 'Loading records…' : 'No consultations yet'}</Text><Text style={styles.emptyText}>Upload a PDF or image after your next visit.</Text></View>} renderItem={({ item }) => <View style={styles.card}><View style={styles.cardIcon}><Text>📄</Text></View><View style={styles.cardBody}><Text style={styles.cardTitle} numberOfLines={1}>{item.name}</Text><Text style={styles.cardMeta}>{new Date(item.date).toLocaleDateString('en-IN')} · {item.doctor || 'Doctor not added'}</Text></View><TouchableOpacity onPress={() => remove(item)} hitSlop={12}><Text style={styles.more}>•••</Text></TouchableOpacity></View>} />
    <TouchableOpacity style={styles.primaryButton} onPress={upload}><Text style={styles.primaryText}>＋ Upload consultation</Text></TouchableOpacity>
  </View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.bg }, header: { paddingHorizontal: 22, paddingTop: 28, paddingBottom: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, eyebrow: { color: palette.accent, fontSize: 11, fontWeight: '800', letterSpacing: 1.4 }, title: { color: palette.ink, fontSize: 28, fontWeight: '800', marginTop: 4 }, subtitle: { color: palette.muted, fontSize: 13, marginTop: 4 }, headerIcon: { fontSize: 38 }, stats: { marginHorizontal: 22, marginBottom: 10, padding: 18, borderRadius: 18, backgroundColor: palette.card, borderWidth: 1, borderColor: palette.border, flexDirection: 'row', gap: 48 }, statValue: { color: palette.accent, fontSize: 24, fontWeight: '800' }, statLabel: { color: palette.muted, fontSize: 12, marginTop: 3 }, list: { paddingHorizontal: 22, paddingTop: 8, paddingBottom: 100 }, card: { backgroundColor: palette.card, borderRadius: 16, borderWidth: 1, borderColor: palette.border, padding: 15, marginBottom: 10, flexDirection: 'row', alignItems: 'center' }, cardIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: palette.soft, justifyContent: 'center', alignItems: 'center', marginRight: 12 }, cardBody: { flex: 1 }, cardTitle: { color: palette.ink, fontSize: 15, fontWeight: '700' }, cardMeta: { color: palette.muted, fontSize: 12, marginTop: 5 }, more: { color: palette.muted, fontWeight: '800', letterSpacing: 2 }, empty: { alignItems: 'center', paddingTop: 70, paddingHorizontal: 25 }, emptyIcon: { fontSize: 42 }, emptyTitle: { color: palette.ink, fontSize: 18, fontWeight: '700', marginTop: 14 }, emptyText: { color: palette.muted, fontSize: 13, textAlign: 'center', marginTop: 7, lineHeight: 19 }, primaryButton: { position: 'absolute', bottom: 22, left: 22, right: 22, backgroundColor: palette.accent, borderRadius: 15, paddingVertical: 15, alignItems: 'center' }, primaryText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
});
