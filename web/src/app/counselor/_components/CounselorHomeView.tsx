"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { FileText, Bell, Calendar, Clock, Users, Star } from "lucide-react";
import { useApp } from "@/lib/store";
import { Counselor, SessionMode } from "@/lib/types";
import { MetricCard } from "@/components/MetricCard";
import { AppointmentRow } from "@/components/AppointmentRow";

export function CounselorHomeView({
  myCounselor,
  onOpenSummary,
  onOpenChat,
  onManageAppointments,
  onOpenInbox,
}: {
  myCounselor: Counselor;
  onOpenSummary: () => void;
  onOpenChat: (clientName: string, mode: SessionMode) => void;
  onManageAppointments: () => void;
  onOpenInbox: () => void;
}) {
  const { appointments, clients, updateAppointmentStatus } = useApp();
  const [showNotifs, setShowNotifs] = useState(false);

  const myAppointments = useMemo(
    () => appointments.filter((a) => !a.counselorId || a.counselorId === myCounselor.id || a.counselorName === myCounselor.name),
    [appointments, myCounselor]
  );

  const upcomingCount = myAppointments.filter((a) => a.status === "confirmed" || a.status === "pending").length;
  const todayCount = myAppointments.filter((a) => a.date === "Today" && a.status !== "cancelled").length;
  const pendingCount = myAppointments.filter((a) => a.status === "pending").length;
  const nextAppt = myAppointments.find((a) => a.status === "confirmed" || a.status === "pending");

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-5.5 px-4.5 py-4.5 lg:px-[30px] lg:py-6.5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="mb-1.5 inline-block rounded-2xl bg-mint-light px-2.5 py-1 text-[11px] font-medium text-text-emerald">Counselor Portal</span>
          <h1 className="text-[22px] font-semibold tracking-[-0.5px] text-primary lg:text-[26px]">Today&apos;s schedule</h1>
          <p className="mt-1 text-sm text-text-secondary">
            {myCounselor.name}, you have {todayCount} active sessions scheduled for today
            {pendingCount > 0 ? ` (${pendingCount} pending confirmation)` : ""}.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button onClick={onOpenSummary} className="flex items-center gap-1.5 rounded-2xl border border-primary/10 bg-primary-ghost px-3.5 py-2 text-xs font-medium text-primary">
            <FileText size={15} />
            Session summaries
          </button>
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-primary/10 bg-white shadow-[0_1px_4px_rgba(15,76,58,0.04)]"
          >
            <Bell size={18} className="text-text-secondary" />
            {pendingCount > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#EF4444]" />}
          </button>
        </div>
      </div>

      {showNotifs && (
        <div className="rounded-2xl border border-card-border bg-white p-3.5">
          <p className="mb-1 text-[13px] font-medium text-primary">Practice Alerts</p>
          <p className="text-xs text-text-secondary">
            {pendingCount > 0 ? `You have ${pendingCount} pending appointment request(s) awaiting confirmation.` : "All scheduled appointments are confirmed."}
          </p>
        </div>
      )}

      <div className="flex flex-wrap gap-3.5">
        <MetricCard label="Upcoming Sessions" value={upcomingCount} subtext={`${pendingCount} pending confirmation`} icon={<Calendar size={16} className="text-primary" />} />
        <MetricCard label="Today's Sessions" value={todayCount} subtext={nextAppt ? `Next at ${nextAppt.time}` : "Schedule clear"} icon={<Clock size={16} className="text-primary" />} />
        <MetricCard
          label="Active Clients"
          value={clients.filter((c) => c.status === "active").length}
          subtext={`${clients.length} total on roster`}
          icon={<Users size={16} className="text-primary" />}
        />
        <MetricCard label="Rating" value={myCounselor.rating} subtext={`From ${myCounselor.reviewsCount} reviews`} icon={<Star size={16} className="fill-[#F59E0B] text-[#F59E0B]" />} />
      </div>

      <div className="flex flex-wrap gap-5">
        <div className="min-w-[300px] flex-[1.4] rounded-[22px] border border-card-border bg-white/92 p-5 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="text-base font-semibold text-text-primary">Upcoming Appointments</h3>
            <button onClick={onManageAppointments} className="text-xs font-medium text-primary">
              Manage all
            </button>
          </div>

          <div className="mb-3.5">
            {myAppointments.slice(0, 4).map((app) => (
              <AppointmentRow
                key={app.id}
                appointment={app}
                onPressAction={() => onOpenChat(app.clientName, app.mode)}
                onConfirm={() => updateAppointmentStatus(app.id, "confirmed")}
                onComplete={() => updateAppointmentStatus(app.id, "completed")}
              />
            ))}
          </div>

          {nextAppt && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-mint/25 bg-[#EDF6F1] p-4">
              <div className="flex flex-1 items-center gap-3">
                <span className="h-2.5 w-2.5 rounded-full bg-mint" />
                <div>
                  <p className="text-sm font-semibold text-primary">Next: {nextAppt.clientName}</p>
                  <p className="mt-0.5 text-xs text-text-secondary">
                    {nextAppt.mode.toUpperCase()} • {nextAppt.date} at {nextAppt.time}
                  </p>
                </div>
              </div>
              <button onClick={() => onOpenChat(nextAppt.clientName, nextAppt.mode)} className="rounded-2xl bg-primary px-4 py-2 text-xs font-medium text-white shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
                Join session
              </button>
            </div>
          )}
        </div>

        <div className="min-w-[280px] flex-1 rounded-[22px] border border-card-border bg-white/92 p-5 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="text-base font-semibold text-text-primary">Recent Client Messages</h3>
            <button onClick={onOpenInbox} className="text-xs font-medium text-primary">
              Open inbox
            </button>
          </div>
          <div className="flex flex-col gap-2.5">
            {clients.slice(0, 3).map((client) => (
              <button
                key={client.id}
                onClick={() => onOpenChat(client.name, client.mode)}
                className="flex items-center gap-3 rounded-2xl border border-primary/5 bg-[#F7FAF8] p-3 text-left"
              >
                <Image src={client.avatarUrl} alt={client.name} width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
                <div className="flex-1 overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[13px] font-medium text-text-primary">{client.name}</span>
                    <span className="text-[10px] font-medium text-text-emerald">{client.mode.toUpperCase()}</span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-text-secondary">{client.topicInterest || "Click to open live encrypted session"}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
