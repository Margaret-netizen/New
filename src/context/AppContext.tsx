import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Platform } from 'react-native';
import {
  Appointment,
  AuthStage,
  ClientProfile,
  Counselor,
  MoodEntry,
  MoodLevel,
  SessionMode,
  SessionSummary,
  UserAccount,
  UserPreferences,
} from '../types';
import {
  COUNSELORS,
  TODAY_APPOINTMENTS,
  CLIENT_ROSTER,
  INITIAL_AI_SUMMARY,
} from '../data/mockData';
import { api } from '../services/api';

const USER_PREFS_KEY = 'nkomo_user_state_v1';

export const DEFAULT_CLIENT_ACCOUNT: UserAccount = {
  id: 'c1',
  name: 'Adeola Osei',
  email: 'adeola.osei@example.com',
  role: 'client',
  avatarUrl: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&auto=format&fit=crop&q=80',
  plan: 'Premium Care Plan',
};

export const DEFAULT_COUNSELOR_ACCOUNT: UserAccount = {
  id: 'ama-mensah',
  counselorId: 'ama-mensah',
  name: 'Dr. Ama Mensah',
  email: 'ama.mensah@nkomohealth.com',
  role: 'counselor',
  avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80',
  plan: 'Licensed Clinical Psychologist',
};

interface AppContextValue {
  user: UserAccount | null;
  authStage: AuthStage;
  setAuthStage: (stage: AuthStage) => void;
  selectedTopicIds: string[];
  setSelectedTopicIds: (ids: string[]) => void;
  preferredMode: SessionMode;
  setPreferredMode: (mode: SessionMode) => void;
  preferences: UserPreferences;
  setPreferences: (prefs: UserPreferences) => void;
  counselors: Counselor[];
  favoriteCounselorIds: string[];
  toggleFavoriteCounselor: (id: string) => void;
  appointments: Appointment[];
  clients: ClientProfile[];
  moods: MoodEntry[];
  summary: SessionSummary;
  notificationsEnabled: boolean;
  setNotificationsEnabled: (val: boolean) => void;
  remindersEnabled: boolean;
  setRemindersEnabled: (val: boolean) => void;
  signInAsClient: (customName?: string, customEmail?: string) => void;
  signInAsCounselor: () => void;
  completeOnboarding: (finalPrefs: UserPreferences) => void;
  signOut: () => void;
  updateUserProfile: (updates: Partial<UserAccount>) => void;
  bookAppointment: (params: {
    counselor: Counselor;
    date: string;
    time: string;
    mode: SessionMode;
    note?: string;
  }) => Promise<Appointment>;
  updateAppointmentStatus: (id: string, status: Appointment['status']) => Promise<void>;
  rescheduleAppointment: (id: string, date: string, time: string) => Promise<void>;
  logMood: (level: MoodLevel, emoji: string, label: string, note?: string) => Promise<string>;
  updateSummary: (data: Partial<SessionSummary>) => Promise<void>;
  updateCounselorAvailability: (counselorId: string, times: string[]) => void;
  refreshData: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [authStage, setAuthStage] = useState<AuthStage>('welcome');
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(['rel', 'stress', 'anxiety']);
  const [preferredMode, setPreferredMode] = useState<SessionMode>('chat');
  const [preferences, setPreferences] = useState<UserPreferences>({
    gender: 'No preference',
    language: 'English + others',
    faith: 'No preference',
    budget: '$30 - $60',
    availability: 'Any time',
  });

  const [counselors, setCounselors] = useState<Counselor[]>(COUNSELORS);
  const [favoriteCounselorIds, setFavoriteCounselorIds] = useState<string[]>(['ama-mensah']);
  const [appointments, setAppointments] = useState<Appointment[]>(TODAY_APPOINTMENTS);
  const [clients, setClients] = useState<ClientProfile[]>(CLIENT_ROSTER);
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [summary, setSummary] = useState<SessionSummary>(INITIAL_AI_SUMMARY);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [remindersEnabled, setRemindersEnabled] = useState(true);

  const refreshData = useCallback(async () => {
    const [fetchedCounselors, fetchedAppointments, fetchedClients, fetchedMoods, fetchedSummary] =
      await Promise.all([
        api.getCounselors(),
        api.getAppointments(),
        api.getClients(),
        api.getMoods(),
        api.getSessionSummary(),
      ]);
    if (fetchedCounselors.length) setCounselors(fetchedCounselors);
    if (fetchedAppointments) setAppointments(fetchedAppointments);
    if (fetchedClients.length) setClients(fetchedClients);
    if (fetchedMoods) setMoods(fetchedMoods);
    if (fetchedSummary) setSummary(fetchedSummary);
  }, []);

  useEffect(() => {
    refreshData();

    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      try {
        const saved = window.localStorage.getItem(USER_PREFS_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed.selectedTopicIds) setSelectedTopicIds(parsed.selectedTopicIds);
          if (parsed.preferredMode) setPreferredMode(parsed.preferredMode);
          if (parsed.preferences) setPreferences(parsed.preferences);
          if (parsed.favoriteCounselorIds) setFavoriteCounselorIds(parsed.favoriteCounselorIds);
          if (parsed.user) {
            setUser(parsed.user);
            setAuthStage('app');
          }
        }
      } catch {
        // Ignore parse error
      }
    }
  }, [refreshData]);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && window.localStorage) {
      try {
        window.localStorage.setItem(
          USER_PREFS_KEY,
          JSON.stringify({
            user,
            selectedTopicIds,
            preferredMode,
            preferences,
            favoriteCounselorIds,
          })
        );
      } catch {
        // Ignore storage error
      }
    }
  }, [user, selectedTopicIds, preferredMode, preferences, favoriteCounselorIds]);

  const signInAsClient = (customName?: string, customEmail?: string) => {
    setUser({
      ...DEFAULT_CLIENT_ACCOUNT,
      name: customName?.trim() || DEFAULT_CLIENT_ACCOUNT.name,
      email: customEmail?.trim() || DEFAULT_CLIENT_ACCOUNT.email,
    });
    setAuthStage('app');
  };

  const signInAsCounselor = () => {
    setUser(DEFAULT_COUNSELOR_ACCOUNT);
    setAuthStage('app');
  };

  const completeOnboarding = (finalPrefs: UserPreferences) => {
    setPreferences(finalPrefs);
    setUser(DEFAULT_CLIENT_ACCOUNT);
    setAuthStage('app');
  };

  const signOut = () => {
    setUser(null);
    setAuthStage('welcome');
  };

  const updateUserProfile = (updates: Partial<UserAccount>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const toggleFavoriteCounselor = (id: string) => {
    setFavoriteCounselorIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const bookAppointment = async ({
    counselor,
    date,
    time,
    mode,
    note,
  }: {
    counselor: Counselor;
    date: string;
    time: string;
    mode: SessionMode;
    note?: string;
  }) => {
    const clientName = user?.role === 'client' ? user.name : 'Adeola Osei';
    const clientAvatar = user?.role === 'client' ? user.avatarUrl : DEFAULT_CLIENT_ACCOUNT.avatarUrl;
    const created = await api.createAppointment({
      counselorName: counselor.name,
      counselorId: counselor.id,
      counselorAvatar: counselor.avatarUrl,
      clientName,
      clientAvatar,
      date,
      time,
      mode,
      duration: '45 min',
      note,
    });
    setAppointments((prev) => [created, ...prev.filter((a) => a.id !== created.id)]);
    return created;
  };

  const updateAppointmentStatus = async (id: string, status: Appointment['status']) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    await api.updateAppointmentStatus(id, status);
  };

  const rescheduleAppointment = async (id: string, date: string, time: string) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, date, time, status: 'confirmed' } : a))
    );
    await api.rescheduleAppointment(id, date, time);
  };

  const logMood = async (level: MoodLevel, emoji: string, label: string, note?: string) => {
    const res = await api.logMood(level, emoji, label, note);
    if (res.data) {
      setMoods((prev) => [res.data, ...prev]);
    }
    return res.message;
  };

  const updateSummary = async (data: Partial<SessionSummary>) => {
    const updated = await api.updateSessionSummary(data);
    setSummary(updated);
  };

  const updateCounselorAvailability = (counselorId: string, times: string[]) => {
    setCounselors((prev) =>
      prev.map((c) => (c.id === counselorId ? { ...c, availableTimes: times } : c))
    );
  };

  return (
    <AppContext.Provider
      value={{
        user,
        authStage,
        setAuthStage,
        selectedTopicIds,
        setSelectedTopicIds,
        preferredMode,
        setPreferredMode,
        preferences,
        setPreferences,
        counselors,
        favoriteCounselorIds,
        toggleFavoriteCounselor,
        appointments,
        clients,
        moods,
        summary,
        notificationsEnabled,
        setNotificationsEnabled,
        remindersEnabled,
        setRemindersEnabled,
        signInAsClient,
        signInAsCounselor,
        completeOnboarding,
        signOut,
        updateUserProfile,
        bookAppointment,
        updateAppointmentStatus,
        rescheduleAppointment,
        logMood,
        updateSummary,
        updateCounselorAvailability,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
