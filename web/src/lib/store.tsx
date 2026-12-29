"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  Appointment,
  AuthStage,
  ClientProfile,
  ChatMessage,
  Counselor,
  MoodEntry,
  MoodLevel,
  SessionMode,
  SessionSummary,
  UserAccount,
  UserPreferences,
} from "./types";
import {
  COUNSELORS,
  TODAY_APPOINTMENTS,
  CLIENT_ROSTER,
  INITIAL_AI_SUMMARY,
  INITIAL_CHAT_MESSAGES,
  DEFAULT_MOODS,
  pickSupportiveReply,
} from "./mockData";

const STORE_KEY = "nkomo_web_store_v1";

export const DEFAULT_CLIENT_ACCOUNT: UserAccount = {
  id: "c1",
  name: "Adeola Osei",
  email: "adeola.osei@example.com",
  role: "client",
  avatarUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&auto=format&fit=crop&q=80",
  plan: "Premium Care Plan",
};

export const DEFAULT_COUNSELOR_ACCOUNT: UserAccount = {
  id: "ama-mensah",
  counselorId: "ama-mensah",
  name: "Dr. Ama Mensah",
  email: "ama.mensah@nkomohealth.com",
  role: "counselor",
  avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
  plan: "Licensed Clinical Psychologist",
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
  chatMessages: ChatMessage[];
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
  }) => Appointment;
  updateAppointmentStatus: (id: string, status: Appointment["status"]) => void;
  rescheduleAppointment: (id: string, date: string, time: string) => void;
  logMood: (level: MoodLevel, emoji: string, label: string, note?: string) => string;
  updateSummary: (data: Partial<SessionSummary>) => void;
  updateCounselorAvailability: (counselorId: string, times: string[]) => void;
  sendChatMessage: (text: string, sender: "client" | "counselor", senderName: string, counselorName: string) => void;
  resetChat: () => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [authStage, setAuthStage] = useState<AuthStage>("welcome");
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>(["rel", "stress", "anxiety"]);
  const [preferredMode, setPreferredMode] = useState<SessionMode>("chat");
  const [preferences, setPreferences] = useState<UserPreferences>({
    gender: "No preference",
    language: "English + others",
    faith: "No preference",
    budget: "$30 - $60",
    availability: "Any time",
  });

  const [counselors, setCounselors] = useState<Counselor[]>(COUNSELORS);
  const [favoriteCounselorIds, setFavoriteCounselorIds] = useState<string[]>(["ama-mensah"]);
  const [appointments, setAppointments] = useState<Appointment[]>(TODAY_APPOINTMENTS);
  const [clients] = useState<ClientProfile[]>(CLIENT_ROSTER);
  const [moods, setMoods] = useState<MoodEntry[]>(DEFAULT_MOODS);
  const [summary, setSummary] = useState<SessionSummary>(INITIAL_AI_SUMMARY);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [remindersEnabled, setRemindersEnabled] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(STORE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.selectedTopicIds) setSelectedTopicIds(parsed.selectedTopicIds);
        if (parsed.preferredMode) setPreferredMode(parsed.preferredMode);
        if (parsed.preferences) setPreferences(parsed.preferences);
        if (parsed.favoriteCounselorIds) setFavoriteCounselorIds(parsed.favoriteCounselorIds);
        if (parsed.appointments) setAppointments(parsed.appointments);
        if (parsed.moods) setMoods(parsed.moods);
        if (parsed.summary) setSummary(parsed.summary);
        if (parsed.chatMessages) setChatMessages(parsed.chatMessages);
        if (parsed.counselors) setCounselors(parsed.counselors);
        if (parsed.user) {
          setUser(parsed.user);
          setAuthStage("app");
        }
      }
    } catch {
      // ignore corrupt storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        STORE_KEY,
        JSON.stringify({
          user,
          selectedTopicIds,
          preferredMode,
          preferences,
          favoriteCounselorIds,
          appointments,
          moods,
          summary,
          chatMessages,
          counselors,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    hydrated,
    user,
    selectedTopicIds,
    preferredMode,
    preferences,
    favoriteCounselorIds,
    appointments,
    moods,
    summary,
    chatMessages,
    counselors,
  ]);

  const signInAsClient = (customName?: string, customEmail?: string) => {
    setUser({
      ...DEFAULT_CLIENT_ACCOUNT,
      name: customName?.trim() || DEFAULT_CLIENT_ACCOUNT.name,
      email: customEmail?.trim() || DEFAULT_CLIENT_ACCOUNT.email,
    });
    setAuthStage("app");
  };

  const signInAsCounselor = () => {
    setUser(DEFAULT_COUNSELOR_ACCOUNT);
    setAuthStage("app");
  };

  const completeOnboarding = (finalPrefs: UserPreferences) => {
    setPreferences(finalPrefs);
    setUser(DEFAULT_CLIENT_ACCOUNT);
    setAuthStage("app");
  };

  const signOut = () => {
    setUser(null);
    setAuthStage("welcome");
  };

  const updateUserProfile = (updates: Partial<UserAccount>) => {
    setUser((prev) => (prev ? { ...prev, ...updates } : prev));
  };

  const toggleFavoriteCounselor = (id: string) => {
    setFavoriteCounselorIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const bookAppointment = ({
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
  }): Appointment => {
    const clientName = user?.role === "client" ? user.name : DEFAULT_CLIENT_ACCOUNT.name;
    const clientAvatar = user?.role === "client" ? user.avatarUrl : DEFAULT_CLIENT_ACCOUNT.avatarUrl;
    const created: Appointment = {
      id: `app-${Date.now()}`,
      counselorName: counselor.name,
      counselorId: counselor.id,
      counselorAvatar: counselor.avatarUrl,
      clientName,
      clientAvatar,
      date,
      time,
      mode,
      status: "confirmed",
      duration: "45 min",
      note,
    };
    setAppointments((prev) => [created, ...prev]);
    return created;
  };

  const updateAppointmentStatus = (id: string, status: Appointment["status"]) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
  };

  const rescheduleAppointment = (id: string, date: string, time: string) => {
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, date, time, status: "confirmed" } : a)));
  };

  const logMood = (level: MoodLevel, emoji: string, label: string, note?: string) => {
    const entry: MoodEntry = {
      id: `mood-${Date.now()}`,
      level,
      emoji,
      label,
      date: "Today",
      timestamp: new Date().toISOString(),
      note: note || "",
    };
    setMoods((prev) => [entry, ...prev]);
    return `Logged as "${label}" for today! Keep taking care of yourself.`;
  };

  const updateSummary = (data: Partial<SessionSummary>) => {
    setSummary((prev) => ({ ...prev, ...data, updatedAt: new Date().toISOString() }));
  };

  const updateCounselorAvailability = (counselorId: string, times: string[]) => {
    setCounselors((prev) => prev.map((c) => (c.id === counselorId ? { ...c, availableTimes: times } : c)));
  };

  const sendChatMessage = (
    text: string,
    sender: "client" | "counselor",
    senderName: string,
    counselorName: string
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const msg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender,
      senderName,
      text: trimmed,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };
    setChatMessages((prev) => [...prev, msg]);

    if (sender === "client") {
      setTimeout(() => {
        const reply: ChatMessage = {
          id: `msg-${Date.now() + 1}`,
          sender: "counselor",
          senderName: counselorName,
          text: pickSupportiveReply(),
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        setChatMessages((prev) => [...prev, reply]);
      }, 1200);
    }
  };

  const resetChat = () => {
    setChatMessages(INITIAL_CHAT_MESSAGES);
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
        chatMessages,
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
        sendChatMessage,
        resetChat,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
