"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Home, Users, Calendar, MessageSquare, User, type LucideIcon } from "lucide-react";
import { useApp } from "@/lib/store";
import { Counselor, SessionMode } from "@/lib/types";
import { DashboardShell, NavItem } from "@/components/DashboardShell";
import { ChatPanel } from "@/components/ChatPanel";
import { SessionSummaryPanel } from "@/components/SessionSummaryPanel";
import { BreathingModal } from "@/components/BreathingModal";
import { ThreadStrip } from "@/components/ThreadStrip";
import { HomeView } from "./_components/HomeView";
import { CounselorsListView } from "./_components/CounselorsListView";
import { CounselorProfileView } from "./_components/CounselorProfileView";
import { AppointmentsView } from "./_components/AppointmentsView";
import { ProfileView } from "./_components/ProfileView";

type Tab = "dashboard" | "counselors" | "appointments" | "messages" | "profile";

const NAV_ITEMS: { id: Tab; label: string; shortLabel: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", shortLabel: "Home", icon: Home },
  { id: "counselors", label: "Counselors", shortLabel: "Counselors", icon: Users },
  { id: "appointments", label: "Appointments", shortLabel: "Bookings", icon: Calendar },
  { id: "messages", label: "Messages", shortLabel: "Session", icon: MessageSquare },
  { id: "profile", label: "Profile & Settings", shortLabel: "Profile", icon: User },
];

export default function ClientDashboardPage() {
  const router = useRouter();
  const { user, counselors, preferredMode, setAuthStage, signOut } = useApp();

  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [selectedCounselor, setSelectedCounselor] = useState<Counselor | null>(null);
  const [viewingProfile, setViewingProfile] = useState(false);
  const [viewingSummary, setViewingSummary] = useState(false);
  const [activeSessionMode, setActiveSessionMode] = useState<SessionMode>(preferredMode);
  const [showBreathing, setShowBreathing] = useState(false);

  useEffect(() => {
    if (!user) router.replace("/");
    else if (user.role !== "client") router.replace("/counselor");
  }, [user, router]);

  if (!user || user.role !== "client") return null;

  const changeTab = (id: string) => {
    setActiveTab(id as Tab);
    setViewingProfile(false);
    setViewingSummary(false);
  };

  const openSessionWith = (counselor: Counselor, mode: SessionMode = "chat") => {
    setSelectedCounselor(counselor);
    setActiveSessionMode(mode);
    setViewingProfile(false);
    setViewingSummary(false);
    setActiveTab("messages");
  };

  const effectiveCounselor = selectedCounselor || counselors[0];

  let body: React.ReactNode;

  if (activeTab === "counselors") {
    body =
      viewingProfile && selectedCounselor ? (
        <CounselorProfileView
          counselor={selectedCounselor}
          onBack={() => setViewingProfile(false)}
          onBookingConfirmed={(appt) => openSessionWith(selectedCounselor, appt.mode)}
          onViewAppointments={() => {
            setViewingProfile(false);
            setActiveTab("appointments");
          }}
        />
      ) : (
        <CounselorsListView
          onSelectCounselor={(c) => {
            setSelectedCounselor(c);
            setViewingProfile(true);
          }}
          onEditPreferences={() => {
            setAuthStage("onboarding_topics");
            router.push("/onboarding/topics");
          }}
        />
      );
  } else if (activeTab === "appointments") {
    body = (
      <AppointmentsView
        onFindCounselor={() => changeTab("counselors")}
        onOpenSession={openSessionWith}
        onViewSummary={(c) => {
          setSelectedCounselor(c);
          setActiveTab("messages");
          setViewingSummary(true);
        }}
      />
    );
  } else if (activeTab === "messages") {
    body = viewingSummary ? (
      <SessionSummaryPanel onClose={() => setViewingSummary(false)} />
    ) : (
      <div className="flex h-full flex-col">
        <ThreadStrip items={counselors} activeId={effectiveCounselor.id} onSelect={setSelectedCounselor} />
        <div className="flex-1 overflow-hidden">
          <ChatPanel
            counselor={effectiveCounselor}
            clientName={user.name}
            clientAvatar={user.avatarUrl}
            initialMode={activeSessionMode}
            viewerRole="client"
            onOpenSummary={() => setViewingSummary(true)}
          />
        </div>
      </div>
    );
  } else if (activeTab === "profile") {
    body = (
      <ProfileView
        onEditPreferences={() => {
          setAuthStage("onboarding_topics");
          router.push("/onboarding/topics");
        }}
      />
    );
  } else {
    body = (
      <HomeView
        onFindCounselor={() => changeTab("counselors")}
        onViewAppointments={() => changeTab("appointments")}
        onOpenSession={openSessionWith}
        onOpenBreathing={() => setShowBreathing(true)}
      />
    );
  }

  return (
    <>
      <DashboardShell
        navItems={NAV_ITEMS as NavItem[]}
        activeId={activeTab}
        onChange={changeTab}
        footerName={user.name}
        footerRole={user.plan || "Client Member"}
        footerAvatar={user.avatarUrl}
        onSignOut={() => {
          signOut();
          router.push("/");
        }}
      >
        {body}
      </DashboardShell>
      <BreathingModal open={showBreathing} onClose={() => setShowBreathing(false)} />
    </>
  );
}
