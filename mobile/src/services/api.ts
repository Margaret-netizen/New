import { Platform } from 'react-native';
import {
  Counselor,
  Appointment,
  ChatMessage,
  MoodEntry,
  MoodLevel,
  ClientProfile,
  SupportTopic,
  SessionSummary,
  SessionMode,
} from '../types';
import {
  COUNSELORS,
  TODAY_APPOINTMENTS,
  CLIENT_ROSTER,
  INITIAL_CHAT_MESSAGES,
  INITIAL_AI_SUMMARY,
  SUPPORT_TOPICS,
} from '../data/mockData';

const API_BASE_URL = 'http://localhost:5000/api';
const LOCAL_STORE_KEY = 'nkomo_local_store_v1';

interface LocalStore {
  counselors: Counselor[];
  appointments: Appointment[];
  clients: ClientProfile[];
  chatMessages: ChatMessage[];
  moods: MoodEntry[];
  summary: SessionSummary;
}

const DEFAULT_MOODS: MoodEntry[] = [
  {
    id: 'mood-init-1',
    level: 'good',
    date: 'Yesterday',
    emoji: '🙂',
    label: 'Good',
    timestamp: new Date(Date.now() - 86400000).toISOString(),
  },
];

function createDefaultStore(): LocalStore {
  return {
    counselors: JSON.parse(JSON.stringify(COUNSELORS)),
    appointments: JSON.parse(JSON.stringify(TODAY_APPOINTMENTS)),
    clients: JSON.parse(JSON.stringify(CLIENT_ROSTER)),
    chatMessages: JSON.parse(JSON.stringify(INITIAL_CHAT_MESSAGES)),
    moods: JSON.parse(JSON.stringify(DEFAULT_MOODS)),
    summary: JSON.parse(JSON.stringify(INITIAL_AI_SUMMARY)),
  };
}

function loadLocalStore(): LocalStore {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      const raw = window.localStorage.getItem(LOCAL_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<LocalStore>;
        return {
          ...createDefaultStore(),
          ...parsed,
        };
      }
    } catch {
      // Ignore storage errors
    }
  }
  return createDefaultStore();
}

function saveLocalStore(store: LocalStore) {
  if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
    try {
      window.localStorage.setItem(LOCAL_STORE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }
}

const SUPPORTIVE_REPLIES = [
  'Thank you for sharing that with me. It takes real courage to put these feelings into words.',
  'That sounds like a heavy weight to carry alone. Let us explore what boundary or coping tool might give you some breathing room today.',
  'I hear you. Notice how your body is holding this stress right now. Take one slow breath with me.',
  'Your feelings are completely valid. We can break this down together step by step.',
  'I appreciate you opening up about this. What feels like the smallest manageable step for you right now?',
];

class ApiService {
  private baseUrl = API_BASE_URL;
  private localStore: LocalStore = loadLocalStore();

  private persistLocal() {
    saveLocalStore(this.localStore);
  }

  private async fetchWithTimeout(url: string, options?: RequestInit, timeoutMs = 1500): Promise<Response> {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
    try {
      return await fetch(url, {
        ...options,
        signal: controller?.signal,
      });
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  private async request<T>(endpoint: string, options?: RequestInit, fallbackFn?: () => T): Promise<T> {
    try {
      const res = await this.fetchWithTimeout(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...(options?.headers || {}),
        },
        ...options,
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}: ${res.statusText}`);
      }

      const json = await res.json();
      return (json.data !== undefined ? json.data : json) as T;
    } catch {
      if (fallbackFn) {
        return fallbackFn();
      }
      throw new Error(`Request to ${endpoint} failed`);
    }
  }

  async checkHealth(): Promise<{ status: string }> {
    return this.request('/health', undefined, () => ({ status: 'local' }));
  }

  async getCounselors(): Promise<Counselor[]> {
    return this.request<Counselor[]>('/counselors', undefined, () => this.localStore.counselors);
  }

  async getCounselorById(id: string): Promise<Counselor | null> {
    return this.request<Counselor | null>(
      `/counselors/${id}`,
      undefined,
      () => this.localStore.counselors.find((c) => c.id === id) || null
    );
  }

  async getAppointments(status?: string): Promise<Appointment[]> {
    const query = status ? `?status=${status}` : '';
    return this.request<Appointment[]>(
      `/appointments${query}`,
      undefined,
      () => {
        if (!status) return this.localStore.appointments;
        return this.localStore.appointments.filter((a) => a.status === status);
      }
    );
  }

  async createAppointment(data: {
    counselorName: string;
    counselorId?: string;
    counselorAvatar?: string;
    clientName?: string;
    clientAvatar?: string;
    date?: string;
    time: string;
    mode?: SessionMode;
    duration?: string;
    note?: string;
  }): Promise<Appointment> {
    const localAppt: Appointment = {
      id: `app-${Date.now()}`,
      counselorName: data.counselorName,
      counselorId: data.counselorId || 'ama-mensah',
      clientName: data.clientName || 'Adeola Osei',
      date: data.date || 'Today',
      time: data.time,
      mode: data.mode || 'chat',
      status: 'confirmed',
      counselorAvatar: data.counselorAvatar,
      clientAvatar: data.clientAvatar,
      duration: data.duration || '45 min',
      note: data.note,
    };

    this.localStore.appointments = [localAppt, ...this.localStore.appointments];
    this.persistLocal();

    return this.request<Appointment>(
      '/appointments',
      {
        method: 'POST',
        body: JSON.stringify(data),
      },
      () => localAppt
    );
  }

  async updateAppointmentStatus(
    id: string,
    status: 'confirmed' | 'pending' | 'completed' | 'cancelled'
  ): Promise<Appointment | null> {
    let localUpdated: Appointment | null = null;
    this.localStore.appointments = this.localStore.appointments.map((a) => {
      if (a.id === id) {
        localUpdated = { ...a, status };
        return localUpdated;
      }
      return a;
    });
    this.persistLocal();

    return this.request<Appointment | null>(
      `/appointments/${id}`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      },
      () => localUpdated
    );
  }

  async rescheduleAppointment(id: string, date: string, time: string): Promise<Appointment | null> {
    let localUpdated: Appointment | null = null;
    this.localStore.appointments = this.localStore.appointments.map((a) => {
      if (a.id === id) {
        localUpdated = { ...a, date, time, status: 'confirmed' };
        return localUpdated;
      }
      return a;
    });
    this.persistLocal();
    return localUpdated;
  }

  async getChatMessages(): Promise<ChatMessage[]> {
    return this.request<ChatMessage[]>(
      '/chat/messages',
      undefined,
      () => this.localStore.chatMessages
    );
  }

  async sendChatMessage(
    text: string,
    sender: 'client' | 'counselor' = 'client',
    senderName = 'Adeola Osei',
    counselorName = 'Dr. Ama Mensah'
  ): Promise<{ message: ChatMessage; usedBackend: boolean }> {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender,
      senderName,
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    this.localStore.chatMessages = [...this.localStore.chatMessages, newMsg];
    this.persistLocal();

    try {
      const res = await this.fetchWithTimeout(`${this.baseUrl}/chat/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim(), sender, senderName }),
      });

      if (res.ok) {
        const json = await res.json();
        return { message: (json.data || newMsg) as ChatMessage, usedBackend: true };
      }
    } catch {
      // Offline fallback below
    }

    if (sender === 'client') {
      const replyText = SUPPORTIVE_REPLIES[Math.floor(Math.random() * SUPPORTIVE_REPLIES.length)];
      setTimeout(() => {
        const reply: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          sender: 'counselor',
          senderName: counselorName,
          text: replyText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        this.localStore.chatMessages = [...this.localStore.chatMessages, reply];
        this.persistLocal();
      }, 1000);
    }

    return { message: newMsg, usedBackend: false };
  }

  async resetChat(): Promise<ChatMessage[]> {
    this.localStore.chatMessages = JSON.parse(JSON.stringify(INITIAL_CHAT_MESSAGES));
    this.persistLocal();
    return this.request<ChatMessage[]>(
      '/chat/reset',
      { method: 'POST' },
      () => this.localStore.chatMessages
    );
  }

  async getMoods(): Promise<MoodEntry[]> {
    return this.request<MoodEntry[]>('/moods', undefined, () => this.localStore.moods);
  }

  async logMood(
    level: MoodLevel,
    emoji: string,
    label: string,
    note?: string
  ): Promise<{ success: boolean; message: string; data: MoodEntry }> {
    const entry: MoodEntry = {
      id: `mood-${Date.now()}`,
      level,
      emoji,
      label,
      date: 'Today',
      timestamp: new Date().toISOString(),
      note: note || '',
    };

    this.localStore.moods = [entry, ...this.localStore.moods];
    this.persistLocal();

    try {
      const res = await this.fetchWithTimeout(`${this.baseUrl}/moods`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ level, emoji, label, note }),
      });
      if (res.ok) {
        const json = await res.json();
        return {
          success: true,
          message: json.message || `Logged as "${label}" for today!`,
          data: json.data || entry,
        };
      }
    } catch {
      // Local store already persisted
    }

    return {
      success: true,
      message: `Logged as "${label}" for today! Keep taking care of yourself.`,
      data: entry,
    };
  }

  async getSessionSummary(): Promise<SessionSummary> {
    return this.request<SessionSummary>(
      '/sessions/summary',
      undefined,
      () => this.localStore.summary
    );
  }

  async updateSessionSummary(data: Partial<SessionSummary>): Promise<SessionSummary> {
    this.localStore.summary = {
      ...this.localStore.summary,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    this.persistLocal();

    return this.request<SessionSummary>(
      '/sessions/summary',
      {
        method: 'PUT',
        body: JSON.stringify(this.localStore.summary),
      },
      () => this.localStore.summary
    );
  }

  async getClients(status?: 'active' | 'past'): Promise<ClientProfile[]> {
    const query = status ? `?status=${status}` : '';
    return this.request<ClientProfile[]>(
      `/clients${query}`,
      undefined,
      () => {
        if (!status) return this.localStore.clients;
        return this.localStore.clients.filter((c) => c.status === status);
      }
    );
  }

  async getTopics(): Promise<SupportTopic[]> {
    return this.request<SupportTopic[]>('/topics', undefined, () => SUPPORT_TOPICS);
  }
}

export const api = new ApiService();
