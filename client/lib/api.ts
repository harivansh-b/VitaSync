import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { toPart } from './files';
import type { Language } from './prefs';

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL;
const expoHost = Constants.expoConfig?.hostUri?.split(':')[0] ?? Constants.expoGoConfig?.debuggerHost?.split(':')[0];
const API_URL = (configuredApiUrl ?? `http://${expoHost ?? '127.0.0.1'}:8000`).replace(/\b(localhost|127\.0\.0\.1)\b/, expoHost ?? '127.0.0.1');
const TOKEN_KEY = 'vitasync.access_token';
let tokenGetter: (() => Promise<string | null>) | null = null;
let personId: string | null = null;

export type AuthUser = { id: string; username: string; email: string | null; created_at: string };
export type Me = AuthUser & { is_provider: boolean };
export type AuthResponse = { access_token: string; token_type: string; user: AuthUser };
export type Medication = { id: string; name: string; dosage: string | null; time: string; taken_dates: string[]; created_at: string };
export type MedicationInput = { name: string; dosage: string | null; time: string };
export type Mood = 'Happy' | 'Calm' | 'Grateful' | 'Excited' | 'Tired' | 'Sad' | 'Anxious' | 'Stressed';
export type JournalEntry = { id: string; content: string; mood: Mood; created_at: string };
export type DocumentType = 'bill' | 'consultation';
export type DocumentInput = { name: string; document_type: DocumentType; date: string; amount?: number; doctor?: string; notes?: string };
export type HealthDocument = { id: string; name: string; document_type: DocumentType; date: string; amount: number | null; doctor: string | null; notes: string | null; has_file: boolean; created_at: string };
export type HealthProfile = {
  name: string; age: number | null; gender: string | null; height_cm: number | null; weight_kg: number | null; blood_group: string | null;
  heart_rate: number | null; blood_pressure: string | null; blood_oxygen: number | null; temperature_f: number | null; conditions: string[]; allergies: string[];
};
export type HealthScore = { score: number | null; status: string; notes: string[] };
export type ChatMessage = { id: string; role: 'user' | 'assistant'; content: string; created_at: string };
export type ChatResponse = { reply: string; urgent: boolean; source: 'model' | 'offline'; disclaimer: string };
export type SymptomInput = { symptom: string; duration: 'today' | 'days' | 'week' | 'longer'; severity: number; warning_signs: string[]; language: Language };
export type SymptomResult = { level: 'emergency' | 'today' | 'soon' | 'self_care'; title: string; advice: string; summary: string | null; disclaimer: string };
export type FamilyMember = { id: string; name: string; relation: string; created_at: string };
export type Dose = { person: string | null; name: string; dosage: string | null; time: string };
export type FeedbackTopic = 'care' | 'app' | 'other';
export type Feedback = { id: string; rating: number; topic: FeedbackTopic; message: string; reply: string | null; created_at: string };
export type ProviderFeedback = Feedback & { sender: string };
export type PatientSummary = { id: string; name: string; age: number | null; status: string; notes: string[]; medicines: number; adherence: number | null; last_visit: string | null };
export type PatientDetail = PatientSummary & { profile: HealthProfile; medications: Medication[]; visits: HealthDocument[] };
export type PickedFile = { uri: string; name: string };

export class ApiError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}
export const messageOf = (error: unknown) => (error instanceof ApiError ? error.message : 'Something went wrong. Please try again.');

async function request<T>(path: string, init: { method?: string; json?: unknown; form?: FormData } = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 60_000);
  try {
    const token = tokenGetter ? await tokenGetter() : await AsyncStorage.getItem(TOKEN_KEY);
    const response = await fetch(`${API_URL}/api/v1${path}`, {
      method: init.method,
      signal: controller.signal,
      // FormData sets its own Content-Type, including the boundary.
      headers: { ...(init.json !== undefined ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(personId ? { 'X-Person-Id': personId } : {}) },
      body: init.form ?? (init.json !== undefined ? JSON.stringify(init.json) : undefined),
    });
    if (!response.ok) {
      const detail = await response.json().then((body) => body.detail, () => null);
      throw new ApiError(typeof detail === 'string' ? detail : 'The server had a problem. Please try again.', response.status);
    }
    return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    console.warn(`Request to ${path} failed`, error);
    throw new ApiError('Can’t reach VitaSync. Check your connection and try again.', 0);
  } finally {
    clearTimeout(timer);
  }
}

const post = <T>(path: string, json: unknown) => request<T>(path, { method: 'POST', json });
const drop = (path: string) => request<void>(path, { method: 'DELETE' });

export const api = {
  login: (email: string, password: string) => post<AuthResponse>('/auth/login', { email, password }),
  register: (username: string, email: string, password: string) => post<AuthResponse>('/auth/register', { username, email, password }),
  logout: () => request<void>('/auth/logout', { method: 'POST' }),
  changePassword: (current_password: string, new_password: string) => post<void>('/auth/password', { current_password, new_password }),
  me: () => request<Me>('/auth/me'),
  exportAccount: () => request<unknown>('/account/export'),
  deleteAccount: () => drop('/account'),

  getProfile: () => request<HealthProfile>('/profile'),
  getHealthScore: () => request<HealthScore>('/profile/score'),
  updateProfile: (json: HealthProfile) => request<HealthProfile>('/profile', { method: 'PUT', json }),

  listMedications: () => request<Medication[]>('/medications'),
  createMedication: (json: MedicationInput) => post<Medication>('/medications', json),
  updateMedication: (id: string, json: MedicationInput) => request<Medication>(`/medications/${id}`, { method: 'PATCH', json }),
  recordDose: (id: string, date: string, taken: boolean) => request<Medication>(`/medications/${id}/doses`, { method: 'PUT', json: { date, taken } }),
  deleteMedication: (id: string) => drop(`/medications/${id}`),

  listJournal: () => request<JournalEntry[]>('/journal'),
  createJournal: (json: { content: string; mood: Mood }) => post<JournalEntry>('/journal', json),
  updateJournal: (id: string, json: { content: string; mood: Mood }) => request<JournalEntry>(`/journal/${id}`, { method: 'PATCH', json }),
  deleteJournal: (id: string) => drop(`/journal/${id}`),

  listDocuments: () => request<HealthDocument[]>('/documents'),
  async createDocument(details: DocumentInput, file: PickedFile | null) {
    if (!file) return post<HealthDocument>('/documents', details);
    const form = new FormData();
    form.append('file', await toPart(file.uri), file.name);
    Object.entries(details).forEach(([key, value]) => { if (value !== undefined) form.append(key, String(value)); });
    return request<HealthDocument>('/documents/upload', { method: 'POST', form });
  },
  documentFile: async (id: string) => (await request<{ url: string }>(`/documents/${id}/file`)).url,
  deleteDocument: (id: string) => drop(`/documents/${id}`),

  listFamily: () => request<FamilyMember[]>('/family'),
  addFamilyMember: (json: { name: string; relation: string }) => post<FamilyMember>('/family', json),
  updateFamilyMember: (id: string, json: { name: string; relation: string }) => request<FamilyMember>(`/family/${id}`, { method: 'PATCH', json }),
  removeFamilyMember: (id: string) => drop(`/family/${id}`),
  listReminders: () => request<Dose[]>('/reminders'),

  getSharing: async () => (await request<{ shared: boolean }>('/sharing')).shared,
  setSharing: (shared: boolean) => request<{ shared: boolean }>('/sharing', { method: 'PUT', json: { shared } }),
  listFeedback: () => request<Feedback[]>('/feedback'),
  sendFeedback: (json: { rating: number; topic: FeedbackTopic; message: string }) => post<Feedback>('/feedback', json),

  listPatients: () => request<PatientSummary[]>('/provider/patients'),
  getPatient: (id: string) => request<PatientDetail>(`/provider/patients/${id}`),
  listAllFeedback: () => request<ProviderFeedback[]>('/provider/feedback'),
  replyToFeedback: (id: string, reply: string) => request<Feedback>(`/provider/feedback/${id}/reply`, { method: 'PUT', json: { reply } }),

  chatHistory: () => request<ChatMessage[]>('/chat/history'),
  chat: (message: string, language: Language) => post<ChatResponse>('/chat', { message, language }),
  clearChat: () => drop('/chat/history'),
  async transcribe(uri: string, name: string, language: Language) {
    const form = new FormData();
    form.append('file', await toPart(uri), name);
    form.append('language', language);
    return (await request<{ text: string }>('/chat/transcribe', { method: 'POST', form })).text;
  },
  checkSymptom: (json: SymptomInput) => post<SymptomResult>('/symptoms/check', json),

  readToken: () => AsyncStorage.getItem(TOKEN_KEY),
  saveToken: (token: string) => AsyncStorage.setItem(TOKEN_KEY, token),
  clearToken: () => AsyncStorage.removeItem(TOKEN_KEY),
  /** Whose records later requests are about. Null means the account holder. */
  setPerson(id: string | null) { personId = id; },
  setTokenGetter(getter: (() => Promise<string | null>) | null) { tokenGetter = getter; },
};
