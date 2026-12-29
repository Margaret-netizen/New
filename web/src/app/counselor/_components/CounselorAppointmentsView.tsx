"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/lib/store";
import { Counselor, SessionMode } from "@/lib/types";
import { AppointmentRow } from "@/components/AppointmentRow";

type Filter = "all" | "pending" | "confirmed" | "completed" | "cancelled";

export function CounselorAppointmentsView({
  myCounselor,
  onOpenChat,
}: {
  myCounselor: Counselor;
  onOpenChat: (clientName: string, mode: SessionMode) => void;
}) {
  const { appointments, updateAppointmentStatus } = useApp();
  const [filter, setFilter] = useState<Filter>("all");

  const myAppointments = useMemo(
    () => appointments.filter((a) => !a.counselorId || a.counselorId === myCounselor.id || a.counselorName === myCounselor.name),
    [appointments, myCounselor]
  );

  const filtered = useMemo(() => {
    if (filter === "all") return myAppointments;
    return myAppointments.filter((a) => a.status === filter);
  }, [myAppointments, filter]);

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-4 px-4.5 py-4.5 lg:px-[30px] lg:py-6.5">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.5px] text-primary">Appointments & Schedule</h1>
        <p className="mt-1 text-sm text-text-secondary">Confirm pending requests, join active sessions, or mark sessions completed.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "confirmed", "completed", "cancelled"] as const).map((tab) => (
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

      <div className="rounded-[22px] border border-card-border bg-white/92 p-5 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
        {filtered.length === 0 ? (
          <p className="text-[13px] text-text-secondary">No {filter} appointments found.</p>
        ) : (
          filtered.map((app) => (
            <AppointmentRow
              key={app.id}
              appointment={app}
              onPressAction={() => onOpenChat(app.clientName, app.mode)}
              onConfirm={() => updateAppointmentStatus(app.id, "confirmed")}
              onComplete={() => updateAppointmentStatus(app.id, "completed")}
              onCancel={() => updateAppointmentStatus(app.id, "cancelled")}
            />
          ))
        )}
      </div>
    </div>
  );
}
