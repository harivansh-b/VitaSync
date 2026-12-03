import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL;
const expoHost = Constants.expoConfig?.hostUri?.split(':')[0] ?? Constants.expoGoConfig?.debuggerHost?.split(':')[0];
const API_URL = (configuredApiUrl ?? `http://${expoHost ?? '127.0.0.1'}:8000`).replace(/\b(localhost|127\.0\.0\.1)\b/, expoHost ?? '127.0.0.1');
const TOKEN_KEY = 'vitasync.access_token';
let tokenGetter: (() => Promise<string | null>) | null = null;

export type ChatResponse = { reply: string; disclaimer: string };
export type AuthUser = { id: string; username: string; email: string; created_at: string };
export type AuthResponse = { access_token: string; token_type: string; user: AuthUser };
export type Medication = { id: string; name: string; dosage?: string; time: string; taken: boolean; created_at: string };
export type JournalEntry = { id: string; content: string; mood: string; created_at: string };
export type Document = { id: string; name: string; document_type: 'bill' | 'consultation'; date: string; amount?: number; doctor?: string; notes?: string; created_at: string };
export type HealthProfile = { name: string; age?: number; gender?: string; height_cm?: number; weight_kg?: number; blood_group?: string; heart_rate?: number; blood_pressure?: string; blood_oxygen?: number; temperature_f?: number };
export type HealthScore = { score: number; status: string };

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = tokenGetter ? await tokenGetter() : await AsyncStorage.getItem(TOKEN_KEY);
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init.headers ?? {}),
    },
  });
  if (!response.ok) throw new Error((await response.text()) || `Request failed with status ${response.status}`);
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}

function authHeaders(token: string | null): Record<string, string> { return token ? { Authorization: `Bearer ${token}` } : {}; }

export const api = {
  async login(email: string, password: string) {
    const result = await request<AuthResponse>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    await AsyncStorage.setItem(TOKEN_KEY, result.access_token);
    return result;
  },
  async register(username: string, email: string, password: string) {
    const result = await request<AuthResponse>('/api/v1/auth/register', { method: 'POST', body: JSON.stringify({ username, email, password }) });
    await AsyncStorage.setItem(TOKEN_KEY, result.access_token);
    return result;
  },
  chat(message: string) {
    return request<ChatResponse>('/api/v1/chat', { method: 'POST', body: JSON.stringify({ message }) });
  },
  listMedications() { return request<Medication[]>('/api/v1/medications'); },
  createMedication(payload: { name: string; dosage?: string; time: string }) { return request<Medication>('/api/v1/medications', { method: 'POST', body: JSON.stringify(payload) }); },
  updateMedication(id: string, taken: boolean) { return request<Medication>(`/api/v1/medications/${id}`, { method: 'PATCH', body: JSON.stringify({ taken }) }); },
  deleteMedication(id: string) { return request<void>(`/api/v1/medications/${id}`, { method: 'DELETE' }); },
  listJournal() { return request<JournalEntry[]>('/api/v1/journal'); },
  createJournal(payload: { content: string; mood: string }) { return request<JournalEntry>('/api/v1/journal', { method: 'POST', body: JSON.stringify(payload) }); },
  deleteJournal(id: string) { return request<void>(`/api/v1/journal/${id}`, { method: 'DELETE' }); },
  getProfile() { return request<HealthProfile>('/api/v1/profile'); },
  getHealthScore() { return request<HealthScore>('/api/v1/profile/score'); },
  updateProfile(payload: HealthProfile) { return request<HealthProfile>('/api/v1/profile', { method: 'PUT', body: JSON.stringify(payload) }); },
  listDocuments(type?: Document['document_type']) { return request<Document[]>(`/api/v1/documents${type ? `?document_type=${type}` : ''}`); },
  createDocument(payload: Omit<Document, 'id' | 'created_at'>) { return request<Document>('/api/v1/documents', { method: 'POST', body: JSON.stringify(payload) }); },
  deleteDocument(id: string) { return request<void>(`/api/v1/documents/${id}`, { method: 'DELETE' }); },
  me() { return request<AuthUser>('/api/v1/auth/me'); },
  saveToken(token: string) { return AsyncStorage.setItem(TOKEN_KEY, token); },
  clearToken() { return AsyncStorage.removeItem(TOKEN_KEY); },
  logout() { return AsyncStorage.removeItem(TOKEN_KEY); },
  setTokenGetter(getter: (() => Promise<string | null>) | null) { tokenGetter = getter; },
  async uploadDocument(file: { uri: string; name: string; type?: string }, metadata: { document_type: Document['document_type']; date: string; name?: string; amount?: number; doctor?: string; notes?: string }) {
    const token = tokenGetter ? await tokenGetter() : await AsyncStorage.getItem(TOKEN_KEY);
    const form = new FormData();
    form.append('file', { uri: file.uri, name: file.name, type: file.type || 'application/octet-stream' } as unknown as Blob);
    Object.entries(metadata).forEach(([key, value]) => { if (value !== undefined) form.append(key, String(value)); });
    const response = await fetch(`${API_URL}/api/v1/documents/upload`, { method: 'POST', headers: authHeaders(token), body: form });
    if (!response.ok) throw new Error((await response.text()) || `Upload failed with status ${response.status}`);
    return response.json() as Promise<Document>;
  },
};
