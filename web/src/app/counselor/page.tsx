"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LayoutGrid, Users, Calendar, MessageCircle, Clock, User, type LucideIcon } from "lucide-react";
import { useApp } from "@/lib/store";
import { ClientProfile, SessionMode } from "@/lib/types";
import { DashboardShell, NavItem } from "@/components/DashboardShell";
import { ChatPanel } from "@/components/ChatPanel";
import { SessionSummaryPanel } from "@/components/SessionSummaryPanel";
import { ThreadStrip } from "@/components/ThreadStrip";
import { CounselorHomeView } from "./_components/CounselorHomeView";
import { ClientsView } from "./_components/ClientsView";
import { CounselorAppointmentsView } from "./_components/CounselorAppointmentsView";
import { AvailabilityView } from "./_components/AvailabilityView";
import { CounselorProfileEarningsView } from "./_components/CounselorProfileEarningsView";

type Tab = "dashboard" | "clients" | "appointments" | "messages" | "availability" | "profile";

const NAV_ITEMS: { id: Tab; label: string; shortLabel: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", shortLabel: "Home", icon: LayoutGrid },
  { id: "clients", label: "My Clients", shortLabel: "Clients", icon: Users },
  { id: "appointments", label: "Appointments", shortLabel: "Schedule", icon: Calendar },
  { id: "messages", label: "Messages", shortLabel: "Inbox", icon: MessageCircle },
  { id: "availability", label: "Availability", shortLabel: "Hours", icon: Clock },
  { id: "profile", label: "Profile & Earnings", shortLabel: "Profile", icon: User },
];

export default function CounselorDashboardPage() {
  const router = useRouter();
  const { user, counselors, clients, signOut } = useApp();

  const myCounselor = useMemo(() => counselors.find((c) => c.id === (user?.counselorId || "ama-mensah")) || counselors[0], [counselors, user]);

  const [activeTab, setActiveTab] = useState<Tab>("dashboard");
  const [selectedClient, setSelectedClient] = useState<ClientProfile>(clients[0]);
  const [activeSessionMode, setActiveSessionMode] = useState<SessionMode>("chat");
  const [viewingSummary, setViewingSummary] = useState(false);

  useEffect(() => {
    if (!user) router.replace("/");
    else if (user.role !== "counselor") router.replace("/dashboard");
  }, [user, router]);

  if (!user || user.role !== "counselor") return null;

  const changeTab = (id: string) => {
    setActiveTab(id as Tab);
    setViewingSummary(false);
  };

  const openChatWith = (clientName: string, mode: SessionMode = "chat") => {
    const found = clients.find((c) => c.name === clientName) || clients[0];
    setSelectedClient(found);
    setActiveSessionMode(mode);
    setViewingSummary(false);
    setActiveTab("messages");
  };

  let body: React.ReactNode;

  if (activeTab === "clients") {
    body = (
      <ClientsView
        onOpenNotes={(clientName) => {
          const found = clients.find((c) => c.name === clientName) || clients[0];
          setSelectedClient(found);
          setActiveTab("messages");
          setViewingSummary(true);
        }}
        onOpenChat={openChatWith}
      />
    );
  } else if (activeTab === "appointments") {
    body = <CounselorAppointmentsView myCounselor={myCounselor} onOpenChat={openChatWith} />;
  } else if (activeTab === "availability") {
    body = <AvailabilityView myCounselor={myCounselor} />;
  } else if (activeTab === "profile") {
    body = <CounselorProfileEarningsView myCounselor={myCounselor} />;
  } else if (activeTab === "messages") {
    body = viewingSummary ? (
      <SessionSummaryPanel onClose={() => setViewingSummary(false)} />
    ) : (
      <div className="flex h-full flex-col">
        <ThreadStrip items={clients} activeId={selectedClient.id} onSelect={setSelectedClient} />
        <div className="flex-1 overflow-hidden">
          <ChatPanel
            counselor={myCounselor}
            clientName={selectedClient.name}
            clientAvatar={selectedClient.avatarUrl}
            initialMode={activeSessionMode}
            viewerRole="counselor"
            onOpenSummary={() => setViewingSummary(true)}
          />
        </div>
      </div>
    );
  } else {
    body = (
      <CounselorHomeView
        myCounselor={myCounselor}
        onOpenSummary={() => {
          setActiveTab("messages");
          setViewingSummary(true);
        }}
        onOpenChat={openChatWith}
        onManageAppointments={() => changeTab("appointments")}
        onOpenInbox={() => changeTab("messages")}
      />
    );
  }

  return (
    <DashboardShell
      navItems={NAV_ITEMS as NavItem[]}
      activeId={activeTab}
      onChange={changeTab}
      footerName={myCounselor.name}
      footerRole="Licensed Counselor"
      footerAvatar={myCounselor.avatarUrl}
      onSignOut={() => {
        signOut();
        router.push("/");
      }}
    >
      {body}
    </DashboardShell>
  );
}
