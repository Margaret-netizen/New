"use client";

import { CheckCircle, Circle } from "lucide-react";
import { useApp } from "@/lib/store";
import { Counselor } from "@/lib/types";

const ALL_TIME_SLOTS = ["8:30 AM", "9:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "1:30 PM", "2:00 PM", "3:30 PM", "4:00 PM", "5:30 PM"];

export function AvailabilityView({ myCounselor }: { myCounselor: Counselor }) {
  const { updateCounselorAvailability } = useApp();

  const toggleSlot = (slot: string) => {
    const exists = myCounselor.availableTimes.includes(slot);
    const updated = exists ? myCounselor.availableTimes.filter((s) => s !== slot) : [...myCounselor.availableTimes, slot];
    updateCounselorAvailability(myCounselor.id, updated);
  };

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-4 px-4.5 py-4.5 lg:px-[30px] lg:py-6.5">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.5px] text-primary">Schedule & Availability</h1>
        <p className="mt-1 text-sm text-text-secondary">Toggle the time slots clients can book with you. Changes update client booking immediately.</p>
      </div>

      <div className="rounded-[22px] border border-card-border bg-white/92 p-5 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
        <h3 className="text-base font-semibold text-text-primary">Active Booking Slots</h3>
        <div className="mt-3 flex flex-wrap gap-2.5">
          {ALL_TIME_SLOTS.map((slot) => {
            const active = myCounselor.availableTimes.includes(slot);
            return (
              <button
                key={slot}
                onClick={() => toggleSlot(slot)}
                className={`flex items-center gap-1.5 rounded-2xl border px-3.5 py-2.5 ${
                  active ? "border-primary bg-primary text-white" : "border-[#E0E8E2] bg-[#F4F7F5] text-text-primary"
                }`}
              >
                {active ? <CheckCircle size={14} /> : <Circle size={14} className="text-text-muted" />}
                <span className="text-[13px] font-semibold">{slot}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-3.5 text-xs text-text-secondary">{myCounselor.availableTimes.length} daily slots currently open for client bookings.</p>
      </div>
    </div>
  );
}
