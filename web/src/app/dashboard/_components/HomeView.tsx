"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Bell, Search, X, Calendar, CheckCircle, ArrowRight, Clock, MessageCircle, TrendingUp, Feather } from "lucide-react";
import { useApp } from "@/lib/store";
import { Counselor, SessionMode } from "@/lib/types";
import { MoodTracker } from "@/components/MoodTracker";
import { Button } from "@/components/Button";

export function HomeView({
  onFindCounselor,
  onViewAppointments,
  onOpenSession,
  onOpenBreathing,
}: {
  onFindCounselor: () => void;
  onViewAppointments: () => void;
  onOpenSession: (counselor: Counselor, mode: SessionMode) => void;
  onOpenBreathing: () => void;
}) {
  const { user, counselors, appointments, moods, selectedTopicIds } = useApp();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProgress, setShowProgress] = useState(false);

  const firstName = (user?.name || "Adeola Osei").split(" ")[0];

  const upcomingAppointments = useMemo(() => appointments.filter((a) => a.status === "confirmed" || a.status === "pending"), [appointments]);
  const nextAppointment = upcomingAppointments[0] || null;

  const matchedCounselor = (counselorId?: string, counselorName?: string) =>
    counselors.find((c) => c.id === counselorId || c.name === counselorName) || counselors[0];

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-5.5 px-4.5 py-4.5 lg:px-[30px] lg:py-6.5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-[23px] font-semibold tracking-[-0.5px] text-primary lg:text-[28px]">Today</h1>
          <p className="mt-1 text-sm text-text-secondary">{firstName}, take care of your mind. You matter.</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-primary/10 bg-white shadow-[0_1px_4px_rgba(15,76,58,0.04)]"
          >
            <Bell size={18} className="text-text-secondary" />
            {upcomingAppointments.length > 0 && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-mint" />}
          </button>
          <button onClick={onFindCounselor} className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/10 bg-white shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
            <Search size={18} className="text-text-secondary" />
          </button>
        </div>
      </div>

      {showNotifications && (
        <div className="rounded-[18px] border border-card-border bg-white p-4 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-primary">Notifications</h3>
            <button onClick={() => setShowNotifications(false)} className="text-text-secondary">
              <X size={16} />
            </button>
          </div>
          {nextAppointment ? (
            <div className="flex items-start gap-2">
              <Calendar size={14} className="mt-0.5 shrink-0 text-text-secondary" />
              <p className="text-[13px] leading-[19px] text-text-secondary">
                Upcoming {nextAppointment.mode} session with {nextAppointment.counselorName} ({nextAppointment.date} at {nextAppointment.time}).
              </p>
            </div>
          ) : (
            <div className="flex items-start gap-2">
              <CheckCircle size={14} className="mt-0.5 shrink-0 text-text-secondary" />
              <p className="text-[13px] text-text-secondary">You have no pending alerts right now.</p>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-5">
        <div className="flex min-w-[280px] flex-1 flex-col justify-between rounded-3xl border border-card-border bg-white p-6 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
          <div className="mb-4 flex items-center justify-between">
            <span className="text-[15px] font-semibold text-text-primary">Next session</span>
            <span className="flex items-center gap-1.5 rounded-[14px] bg-mint-light px-2.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" />
              <span className="text-[10px] font-medium text-text-emerald">{nextAppointment ? nextAppointment.status.toUpperCase() : "OPEN"}</span>
            </span>
          </div>

          {nextAppointment ? (
            <>
              <div className="mb-4.5 flex items-center gap-3.5">
                <Image
                  src={nextAppointment.counselorAvatar || matchedCounselor(nextAppointment.counselorId, nextAppointment.counselorName).avatarUrl}
                  alt={nextAppointment.counselorName}
                  width={54}
                  height={54}
                  className="h-[54px] w-[54px] rounded-full border-2 border-sage object-cover"
                />
                <div>
                  <p className="text-sm font-medium text-primary">
                    {nextAppointment.date} • {nextAppointment.time}
                  </p>
                  <p className="mt-0.5 text-[13px] text-text-secondary">with {nextAppointment.counselorName}</p>
                  <p className="mt-0.5 text-[11px] font-medium text-text-emerald">
                    {nextAppointment.mode.toUpperCase()} • {nextAppointment.duration}
                  </p>
                </div>
              </div>
              <button
                onClick={() => onOpenSession(matchedCounselor(nextAppointment.counselorId, nextAppointment.counselorName), nextAppointment.mode)}
                className="flex items-center gap-2 self-start rounded-[18px] border border-primary/10 bg-primary-ghost px-4.5 py-2.5 text-xs font-medium text-primary"
              >
                Join session & chat
                <ArrowRight size={14} />
              </button>
            </>
          ) : (
            <>
              <p className="mb-4 text-sm text-text-secondary">You don&apos;t have an upcoming session scheduled yet. Book a time with a matched counselor.</p>
              <button
                onClick={onFindCounselor}
                className="flex items-center gap-2 self-start rounded-[18px] border border-primary/10 bg-primary-ghost px-4.5 py-2.5 text-xs font-medium text-primary"
              >
                Book a counselor
                <ArrowRight size={14} />
              </button>
            </>
          )}
        </div>

        <div className="min-w-[290px] flex-[1.25]">
          <MoodTracker />
        </div>
      </div>

      <div className="flex flex-wrap gap-5">
        <div className="min-w-[280px] flex-1 rounded-3xl border border-card-border bg-white/90 p-5.5 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
          <h3 className="mb-3.5 text-[17px] font-semibold text-text-primary">Quick actions</h3>
          <div className="flex flex-col gap-2.5">
            <button onClick={onFindCounselor} className="flex items-center gap-3 rounded-2xl border border-primary/5 bg-[#F7FAF8] px-3.5 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-light">
                <Calendar size={16} className="text-primary" />
              </span>
              <span className="flex-1 text-left text-[13px] font-medium text-text-primary">Find & book a counselor</span>
              <ArrowRight size={16} className="text-[#9CA3AF]" />
            </button>
            <button onClick={onViewAppointments} className="flex items-center gap-3 rounded-2xl border border-primary/5 bg-[#F7FAF8] px-3.5 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-light">
                <Clock size={16} className="text-primary" />
              </span>
              <span className="flex-1 text-left text-[13px] font-medium text-text-primary">My appointments ({upcomingAppointments.length} upcoming)</span>
              <ArrowRight size={16} className="text-[#9CA3AF]" />
            </button>
            <button onClick={() => onOpenSession(counselors[0], "chat")} className="flex items-center gap-3 rounded-2xl border border-primary/5 bg-[#F7FAF8] px-3.5 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-light">
                <MessageCircle size={16} className="text-primary" />
              </span>
              <span className="flex-1 text-left text-[13px] font-medium text-text-primary">Message my counselor</span>
              <ArrowRight size={16} className="text-[#9CA3AF]" />
            </button>
            <button onClick={() => setShowProgress(true)} className="flex items-center gap-3 rounded-2xl border border-primary/5 bg-[#F7FAF8] px-3.5 py-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-light">
                <TrendingUp size={16} className="text-primary" />
              </span>
              <span className="flex-1 text-left text-[13px] font-medium text-text-primary">Track my progress</span>
              <ArrowRight size={16} className="text-[#9CA3AF]" />
            </button>
          </div>
        </div>

        <div className="min-w-[290px] flex-[1.2] rounded-3xl border border-card-border bg-white p-6 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
          <div className="mb-3.5 flex items-center justify-between">
            <h3 className="text-[17px] font-semibold text-text-primary">Recommended for you</h3>
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mint-light">
              <Feather size={18} className="text-primary" />
            </span>
          </div>

          <button onClick={onOpenBreathing} className="flex w-full items-center gap-3.5 rounded-[20px] border border-mint/20 bg-[#EDF6F1] p-4.5">
            <div className="flex-1 text-left">
              <p className="mb-1 text-[15px] font-semibold text-primary">When life feels heavy</p>
              <p className="mb-2.5 text-xs leading-[18px] text-text-secondary">A guided 3-minute box breathing exercise to help you calm your nervous system.</p>
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-text-emerald">
                <Clock size={12} />
                3 min • Self-care
              </span>
            </div>
            <span className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
              ▶
            </span>
          </button>

          <div className="mt-4 rounded-2xl border-l-4 border-[#F59E0B] bg-[#FEFCE8] p-3.5">
            <p className="text-xs font-medium italic leading-[19px] text-[#92400E]">
              &quot;You don&apos;t have to carry it all by yourself. Small moments of gentleness matter.&quot;
            </p>
          </div>
        </div>
      </div>

      {showProgress && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(7,40,31,0.55)] p-5" onClick={() => setShowProgress(false)}>
          <div className="w-full max-w-[460px] rounded-3xl bg-white p-6 shadow-[0_20px_40px_rgba(15,76,58,0.2)]" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-[19px] font-semibold text-primary">Your Wellness Progress</h2>
              <button onClick={() => setShowProgress(false)} className="text-text-secondary">
                <X size={20} />
              </button>
            </div>

            <div className="my-4 flex gap-2.5">
              <div className="flex-1 rounded-2xl bg-[#F3F8F5] p-3 text-center">
                <p className="text-[22px] font-semibold text-primary">{moods.length}</p>
                <p className="mt-0.5 text-[11px] text-text-secondary">Mood Check-ins</p>
              </div>
              <div className="flex-1 rounded-2xl bg-[#F3F8F5] p-3 text-center">
                <p className="text-[22px] font-semibold text-primary">{appointments.filter((a) => a.status !== "cancelled").length}</p>
                <p className="mt-0.5 text-[11px] text-text-secondary">Active Sessions</p>
              </div>
              <div className="flex-1 rounded-2xl bg-[#F3F8F5] p-3 text-center">
                <p className="text-[22px] font-semibold text-primary">{selectedTopicIds.length}</p>
                <p className="mt-0.5 text-[11px] text-text-secondary">Focus Areas</p>
              </div>
            </div>

            <p className="mb-2 text-xs font-medium text-text-muted">Recent mood entries</p>
            <div className="mb-4.5 flex flex-col gap-2">
              {moods.slice(0, 4).map((m, i) => (
                <div key={m.id || i} className="flex items-center gap-2.5 rounded-xl bg-[#F7FAF8] p-2.5">
                  <span className="text-lg">{m.emoji}</span>
                  <span className="flex-1 text-[13px] font-medium text-text-primary">{m.label}</span>
                  <span className="text-[11px] text-text-muted">{m.date}</span>
                </div>
              ))}
              {moods.length === 0 && <p className="text-[13px] text-text-secondary">Log your first mood check-in on the dashboard to see trends here.</p>}
            </div>

            <Button fullWidth onClick={() => setShowProgress(false)}>
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
