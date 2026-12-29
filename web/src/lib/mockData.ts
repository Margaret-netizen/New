import { Counselor, SupportTopic, ClientProfile, Appointment, ChatMessage, MoodEntry, SessionSummary } from "./types";

export const SUPPORT_TOPICS: SupportTopic[] = [
  { id: "rel", label: "Relationship & marriage", iconName: "heart" },
  { id: "stress", label: "Stress & burnout", iconName: "zap" },
  { id: "grief", label: "Grief & loss", iconName: "feather" },
  { id: "anxiety", label: "Anxiety & worry", iconName: "cloud" },
  { id: "career", label: "Career pressure", iconName: "briefcase" },
  { id: "family", label: "Family conflict", iconName: "users" },
  { id: "parenting", label: "Parenting", iconName: "smile" },
  { id: "school", label: "School & university", iconName: "book-open" },
  { id: "self_esteem", label: "Self-esteem & confidence", iconName: "star" },
  { id: "talk", label: "Just someone to talk to", iconName: "message-circle" },
];

export const COUNSELORS: Counselor[] = [
  {
    id: "ama-mensah",
    name: "Dr. Ama Mensah",
    role: "Counselor • 5 years exp",
    experience: "5 years",
    rating: 4.8,
    reviewsCount: 124,
    specialties: ["Anxiety", "Stress", "Relationships"],
    languages: ["English", "Twi"],
    faithFriendly: true,
    rate: "$30–$50 / 45 min",
    hourlyPrice: 40,
    avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
    isOnline: true,
    bio: "I help individuals and couples manage stress, build healthier relationships and develop practical coping skills through evidence-based cognitive and culturally-attuned compassionate care.",
    availableTimes: ["9:00 AM", "10:00 AM", "2:00 PM", "4:00 PM", "5:30 PM"],
  },
  {
    id: "kofi-mensah",
    name: "Kofi Mensah",
    role: "Counselor • 7 years exp",
    experience: "7 years",
    rating: 4.7,
    reviewsCount: 95,
    specialties: ["Grief", "Family", "Career"],
    languages: ["English", "Ga", "Akan"],
    faithFriendly: true,
    rate: "$25–$45 / 45 min",
    hourlyPrice: 35,
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
    isOnline: true,
    bio: "Specializing in grief counseling, life transitions, and workplace burnout. Dedicated to creating an empowering, non-judgmental space for personal discovery and resilience.",
    availableTimes: ["11:00 AM", "1:30 PM", "3:00 PM", "6:00 PM"],
  },
  {
    id: "lina-alvarez",
    name: "Lina Alvarez",
    role: "Licensed Therapist • 6 years exp",
    experience: "6 years",
    rating: 4.9,
    reviewsCount: 78,
    specialties: ["Self-esteem", "Parenting", "Life coaching"],
    languages: ["English", "Spanish"],
    faithFriendly: false,
    rate: "$35–$60 / 45 min",
    hourlyPrice: 45,
    avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&auto=format&fit=crop&q=80",
    isOnline: false,
    bio: "Passionate about helping women, working mothers, and young adults reclaim their inner voice, build lasting self-worth, and establish healthy emotional boundaries.",
    availableTimes: ["10:00 AM", "12:00 PM", "3:30 PM", "5:00 PM"],
  },
  {
    id: "kwame-boateng",
    name: "Dr. Kwame Boateng",
    role: "Clinical Psychologist • 9 years exp",
    experience: "9 years",
    rating: 4.9,
    reviewsCount: 162,
    specialties: ["Anxiety & Depression", "Burnout", "Trauma"],
    languages: ["English", "Twi", "Fante"],
    faithFriendly: true,
    rate: "$40–$70 / 45 min",
    hourlyPrice: 55,
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&auto=format&fit=crop&q=80",
    isOnline: true,
    bio: "Certified in CBT and mindfulness-based interventions. Experienced in assisting professionals navigate high-pressure careers and chronic stress with actionable techniques.",
    availableTimes: ["8:30 AM", "1:00 PM", "4:30 PM"],
  },
];

export const CLIENT_ROSTER: ClientProfile[] = [
  {
    id: "c1",
    name: "Adeola Osei",
    avatarUrl: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&auto=format&fit=crop&q=80",
    nextSession: "Today, 10:00 AM",
    mode: "chat",
    status: "active",
    duration: "45 min",
    summaryStatus: "Summary Ready",
    topicInterest: "Stress & Relationships",
  },
  {
    id: "c2",
    name: "Emmanuel Kwame",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
    nextSession: "Today, 2:00 PM",
    mode: "video",
    status: "active",
    duration: "45 min",
    topicInterest: "Career Pressure",
  },
  {
    id: "c3",
    name: "Fatima Ibrahim",
    avatarUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80",
    nextSession: "Tomorrow, 11:00 AM",
    mode: "audio",
    status: "active",
    duration: "45 min",
    topicInterest: "Anxiety & Balance",
  },
  {
    id: "c4",
    name: "Daniel Mensah",
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80",
    lastSession: "Aug 23, 4:00 PM",
    mode: "chat",
    status: "past",
    duration: "45 min",
    topicInterest: "Grief & Transitions",
  },
];

export const TODAY_APPOINTMENTS: Appointment[] = [
  {
    id: "app-1",
    time: "10:00 AM",
    clientName: "Adeola Osei",
    counselorName: "Dr. Ama Mensah",
    counselorId: "ama-mensah",
    date: "Today",
    mode: "chat",
    status: "confirmed",
    clientAvatar: "https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=400&auto=format&fit=crop&q=80",
    counselorAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
    duration: "45 min",
  },
  {
    id: "app-2",
    time: "2:00 PM",
    clientName: "Emmanuel Kwame",
    counselorName: "Dr. Ama Mensah",
    counselorId: "ama-mensah",
    date: "Today",
    mode: "video",
    status: "confirmed",
    clientAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
    counselorAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
    duration: "45 min",
  },
  {
    id: "app-3",
    time: "4:00 PM",
    clientName: "Sarah Johnson",
    counselorName: "Dr. Ama Mensah",
    counselorId: "ama-mensah",
    date: "Today",
    mode: "audio",
    status: "pending",
    clientAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80",
    counselorAvatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&auto=format&fit=crop&q=80",
    duration: "45 min",
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: "m1",
    sender: "system",
    senderName: "Nkomo System",
    text: "Session started with Dr. Ama Mensah. Your session is end-to-end encrypted and completely confidential.",
    timestamp: "10:00 AM",
  },
  {
    id: "m2",
    sender: "client",
    senderName: "Adeola Osei",
    text: "Hi Dr. Mensah, I've been feeling overwhelmed at work and in my relationship lately.",
    timestamp: "10:02 AM",
  },
  {
    id: "m3",
    sender: "counselor",
    senderName: "Dr. Ama Mensah",
    text: "I'm here for you. Let's take this one step at a time. You're not alone.",
    timestamp: "10:03 AM",
  },
];

export const DEFAULT_MOODS: MoodEntry[] = [
  {
    id: "mood-init-1",
    level: "good",
    date: "Yesterday",
    emoji: "🙂",
    label: "Good",
    timestamp: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const INITIAL_AI_SUMMARY: SessionSummary = {
  presentingConcerns: [
    "Relationship breakdown & communication barriers",
    "Sleep difficulties and night wakefulness",
    "Reduced concentration and mental fatigue at work",
  ],
  topicsDiscussed: [
    "Coping strategies for high-stress deadlines",
    "Emotional adjustment and setting healthy boundaries",
    "Strengthening personal support systems",
  ],
  goals: [
    "Improve sleep hygiene & restore restful sleep quality",
    "Build healthier emotional coping mechanisms",
    "Increase confidence and autonomy in workplace conversations",
  ],
  clinicalNotes: "Client responded well to guided breathing. Recommended journaling feelings before bed.",
  updatedAt: new Date().toISOString(),
};

const SUPPORTIVE_REPLIES = [
  "Thank you for sharing that with me. It takes real courage to put these feelings into words.",
  "That sounds like a heavy weight to carry alone. Let us explore what boundary or coping tool might give you some breathing room today.",
  "I hear you. Notice how your body is holding this stress right now. Take one slow breath with me.",
  "Your feelings are completely valid. We can break this down together step by step.",
  "I appreciate you opening up about this. What feels like the smallest manageable step for you right now?",
];

export function pickSupportiveReply(): string {
  return SUPPORTIVE_REPLIES[Math.floor(Math.random() * SUPPORTIVE_REPLIES.length)];
}
