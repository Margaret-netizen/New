export type SessionMode = "chat" | "audio" | "video";

export interface SupportTopic {
  id: string;
  label: string;
  iconName: string;
}

export interface UserPreferences {
  gender: string;
  language: string;
  faith: string;
  budget: string;
  availability: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: "client" | "counselor";
  avatarUrl: string;
  plan?: string;
  counselorId?: string;
}

export interface Counselor {
  id: string;
  name: string;
  role: string;
  experience: string;
  rating: number;
  reviewsCount: number;
  specialties: string[];
  languages: string[];
  faithFriendly: boolean;
  rate: string;
  hourlyPrice: number;
  avatarUrl: string;
  isOnline: boolean;
  bio: string;
  availableTimes: string[];
}

export interface Appointment {
  id: string;
  counselorName: string;
  counselorId?: string;
  clientName: string;
  clientId?: string;
  date: string;
  time: string;
  mode: SessionMode;
  status: "confirmed" | "pending" | "completed" | "cancelled";
  counselorAvatar?: string;
  clientAvatar?: string;
  duration: string;
  note?: string;
}

export interface ClientProfile {
  id: string;
  name: string;
  avatarUrl: string;
  lastSession?: string;
  nextSession?: string;
  mode: SessionMode;
  status: "active" | "past";
  duration: string;
  summaryStatus?: string;
  topicInterest?: string;
}

export interface ChatMessage {
  id: string;
  conversationId?: string;
  sender: "client" | "counselor" | "system";
  senderName: string;
  text: string;
  timestamp: string;
}

export type MoodLevel = "sad" | "down" | "neutral" | "good" | "joyful";

export interface MoodEntry {
  id?: string;
  level: MoodLevel;
  date: string;
  emoji: string;
  label: string;
  timestamp?: string;
  note?: string;
}

export interface SessionSummary {
  presentingConcerns: string[];
  topicsDiscussed: string[];
  goals: string[];
  clinicalNotes?: string;
  updatedAt?: string;
}

export type AuthStage =
  | "welcome"
  | "onboarding_topics"
  | "onboarding_mode"
  | "onboarding_preferences"
  | "app";

export type ClientNavTab =
  | "dashboard"
  | "counselors"
  | "appointments"
  | "messages"
  | "profile";

export type CounselorNavTab =
  | "dashboard"
  | "clients"
  | "appointments"
  | "messages"
  | "availability"
  | "profile";
