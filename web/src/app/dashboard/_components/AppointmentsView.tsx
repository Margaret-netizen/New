"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { MessageCircle, Calendar, XCircle, FileText, X } from "lucide-react";
import { useApp } from "@/lib/store";
import { Appointment, Counselor, SessionMode } from "@/lib/types";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";

type Filter = "upcoming" | "completed" | "cancelled";

export function AppointmentsView({
  onFindCounselor,
  onOpenSession,
  onViewSummary,
}: {
  onFindCounselor: () => void;
  onOpenSession: (counselor: Counselor, mode: SessionMode) => void;
  onViewSummary: (counselor: Counselor) => void;
}) {
  const { appointments, counselors, updateAppointmentStatus, rescheduleAppointment } = useApp();
  const [filter, setFilter] = useState<Filter>("upcoming");
  const [rescheduleTarget, setRescheduleTarget] = useState<Appointment | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState("Tomorrow");
  const [rescheduleTime, setRescheduleTime] = useState("10:00 AM");

  const matchedCounselor = (appt: Appointment) =>
    counselors.find((c) => c.id === appt.counselorId || c.name === appt.counselorName) || counselors[0];

  const filtered = useMemo(() => {
    if (filter === "upcoming") return appointments.filter((a) => a.status === "confirmed" || a.status === "pending");
    return appointments.filter((a) => a.status === filter);
  }, [appointments, filter]);

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-5 px-4.5 py-4.5 lg:px-[30px] lg:py-6.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold tracking-[-0.5px] text-primary">My Appointments</h1>
          <p className="mt-1 text-sm text-text-secondary">Manage your upcoming, completed, and cancelled counseling sessions.</p>
        </div>
        <Button size="sm" onClick={onFindCounselor}>
          + Book Session
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["upcoming", "completed", "cancelled"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-2xl border px-4 py-2 text-xs font-semibold ${
              filter === tab ? "border-primary bg-primary text-white" : "border-[#E2E9E4] bg-white text-text-secondary"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[22px] border border-card-border bg-white/92 p-5.5 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
          <p className="mb-1 text-base font-medium text-text-primary">No {filter} appointments</p>
          <p className="text-[13px] text-text-secondary">Browse verified counselors to schedule a chat, audio, or video session.</p>
          <Button size="md" onClick={onFindCounselor} className="mt-3">
            Find a Counselor
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-3.5">
          {filtered.map((appt) => {
            const c = matchedCounselor(appt);
            return (
              <div key={appt.id} className="flex flex-col gap-3.5 rounded-[20px] border border-card-border bg-white p-4.5 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
                <div className="flex items-center gap-3.5">
                  <Image
                    src={appt.counselorAvatar || c.avatarUrl}
                    alt={appt.counselorName}
                    width={54}
                    height={54}
                    className="h-[54px] w-[54px] rounded-full border-2 border-sage object-cover"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-primary">
                        {appt.date} • {appt.time}
                      </p>
                      <Badge
                        label={appt.status.charAt(0).toUpperCase() + appt.status.slice(1)}
                        variant={appt.status === "confirmed" ? "online" : appt.status === "pending" ? "amber" : appt.status === "completed" ? "green" : "neutral"}
                      />
                    </div>
                    <p className="mt-0.5 text-[13px] text-text-secondary">{appt.counselorName}</p>
                    <p className="mt-0.5 text-xs font-medium text-text-emerald">
                      {appt.mode.toUpperCase()} Session • {appt.duration}
                    </p>
                    {appt.note && <p className="mt-1 text-xs italic text-text-secondary">Note: &quot;{appt.note}&quot;</p>}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-[#F0F4F1] pt-3">
                  {appt.status !== "cancelled" && (
                    <button
                      onClick={() => onOpenSession(c, appt.mode)}
                      className="flex items-center gap-1.5 rounded-[14px] bg-primary px-3.5 py-2 text-xs font-medium text-white"
                    >
                      <MessageCircle size={13} />
                      {appt.status === "completed" ? "View Transcript" : "Join Session"}
                    </button>
                  )}
                  {(appt.status === "confirmed" || appt.status === "pending") && (
                    <>
                      <button
                        onClick={() => {
                          setRescheduleTarget(appt);
                          setRescheduleDate(appt.date);
                          setRescheduleTime(appt.time);
                        }}
                        className="flex items-center gap-1.5 rounded-[14px] bg-primary-ghost px-3 py-2 text-xs font-medium text-primary"
                      >
                        <Calendar size={13} />
                        Reschedule
                      </button>
                      <button
                        onClick={() => updateAppointmentStatus(appt.id, "cancelled")}
                        className="flex items-center gap-1.5 rounded-[14px] bg-[#FEF2F2] px-3 py-2 text-xs font-medium text-[#EF4444]"
                      >
                        <XCircle size={13} />
                        Cancel
                      </button>
                    </>
                  )}
                  {appt.status === "completed" && (
                    <button
                      onClick={() => onViewSummary(c)}
                      className="flex items-center gap-1.5 rounded-[14px] bg-primary-ghost px-3 py-2 text-xs font-medium text-primary"
                    >
                      <FileText size={13} />
                      View AI Summary
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(7,40,31,0.55)] p-5" onClick={() => setRescheduleTarget(null)}>
          <div className="w-full max-w-[460px] rounded-3xl bg-white p-6 shadow-[0_20px_40px_rgba(15,76,58,0.2)]" onClick={(e) => e.stopPropagation()}>
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-[19px] font-semibold text-primary">Reschedule Session</h2>
              <button onClick={() => setRescheduleTarget(null)} className="text-text-secondary">
                <X size={20} />
              </button>
            </div>
            <p className="mb-3.5 text-[13px] text-text-secondary">Choose a new date &amp; time with {rescheduleTarget.counselorName}</p>

            <p className="mb-2 text-xs font-medium text-text-secondary">Date</p>
            <div className="mb-3.5 flex flex-wrap gap-2">
              {["Today", "Tomorrow", "Fri, Aug 26", "Sat, Aug 27"].map((d) => (
                <button
                  key={d}
                  onClick={() => setRescheduleDate(d)}
                  className={`rounded-2xl border px-4 py-2 text-xs font-semibold ${
                    rescheduleDate === d ? "border-primary bg-primary text-white" : "border-[#E2E9E4] bg-white text-text-secondary"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <p className="mb-2 text-xs font-medium text-text-secondary">Time</p>
            <div className="mb-4.5 flex flex-wrap gap-2">
              {["9:00 AM", "10:00 AM", "2:00 PM", "4:00 PM"].map((t) => (
                <button
                  key={t}
                  onClick={() => setRescheduleTime(t)}
                  className={`rounded-2xl border px-4 py-2 text-xs font-semibold ${
                    rescheduleTime === t ? "border-primary bg-primary text-white" : "border-[#E2E9E4] bg-white text-text-secondary"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>

            <Button
              fullWidth
              onClick={() => {
                rescheduleAppointment(rescheduleTarget.id, rescheduleDate, rescheduleTime);
                setRescheduleTarget(null);
              }}
            >
              Save New Time
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
