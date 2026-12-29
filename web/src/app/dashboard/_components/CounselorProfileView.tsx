"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { ChevronLeft, Heart, Globe, MessageSquare, Phone, Video, CheckCircle, Star } from "lucide-react";
import { useApp } from "@/lib/store";
import { Appointment, Counselor, SessionMode } from "@/lib/types";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";

const DATE_OPTIONS = ["Today", "Tomorrow", "Fri, Aug 26", "Sat, Aug 27"];
const MODE_OPTIONS: { id: SessionMode; label: string; icon: typeof MessageSquare }[] = [
  { id: "chat", label: "Chat", icon: MessageSquare },
  { id: "audio", label: "Audio", icon: Phone },
  { id: "video", label: "Video", icon: Video },
];

export function CounselorProfileView({
  counselor,
  onBack,
  onBookingConfirmed,
  onViewAppointments,
}: {
  counselor: Counselor;
  onBack: () => void;
  onBookingConfirmed: (appt: Appointment) => void;
  onViewAppointments: () => void;
}) {
  const { preferredMode, favoriteCounselorIds, toggleFavoriteCounselor, appointments, bookAppointment } = useApp();
  const isFavorite = favoriteCounselorIds.includes(counselor.id);

  const [selectedDate, setSelectedDate] = useState(DATE_OPTIONS[0]);
  const [selectedTime, setSelectedTime] = useState(counselor.availableTimes[0] || "10:00 AM");
  const [selectedMode, setSelectedMode] = useState<SessionMode>(preferredMode);
  const [bookingNote, setBookingNote] = useState("");
  const [isBooking, setIsBooking] = useState(false);
  const [confirmedAppt, setConfirmedAppt] = useState<Appointment | null>(null);

  const bookedSlots = useMemo(
    () =>
      appointments
        .filter((a) => (a.counselorId === counselor.id || a.counselorName === counselor.name) && a.date === selectedDate && a.status !== "cancelled")
        .map((a) => a.time),
    [appointments, counselor, selectedDate]
  );

  const handleConfirm = () => {
    if (!selectedTime || bookedSlots.includes(selectedTime)) return;
    setIsBooking(true);
    const created = bookAppointment({ counselor, date: selectedDate, time: selectedTime, mode: selectedMode, note: bookingNote.trim() || undefined });
    setConfirmedAppt(created);
    setIsBooking(false);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#EEF2EE] bg-white/90 px-5 py-3">
        <button onClick={onBack} className="flex items-center gap-1 text-sm font-medium text-primary">
          <ChevronLeft size={22} />
          Back to Counselors
        </button>
        <span className="rounded-xl bg-mint-light px-2.5 py-1 text-xs font-medium text-text-emerald">{counselor.rate}</span>
      </div>

      <div className="flex-1 overflow-y-auto px-4.5 py-4.5 lg:px-[30px] lg:py-6">
        <div className="mx-auto flex max-w-[1100px] flex-col gap-4.5 lg:flex-row lg:items-start lg:gap-6">
          <div className="flex flex-col gap-4.5 lg:flex-1">
            <div className="rounded-[22px] border border-[#E7ECE8] bg-white p-5 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
              <div className="mb-3.5 flex gap-3.5">
                <div className="relative shrink-0">
                  <Image src={counselor.avatarUrl} alt={counselor.name} width={74} height={74} className="h-[74px] w-[74px] rounded-full object-cover" />
                  {counselor.isOnline && <span className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-mint" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-text-primary">{counselor.name}</h2>
                    <button onClick={() => toggleFavoriteCounselor(counselor.id)} className="p-0.5">
                      <Heart size={22} className={isFavorite ? "fill-[#E11D48] text-[#E11D48]" : "text-[#9CA3AF]"} />
                    </button>
                  </div>
                  <p className="my-0.5 text-[13px] text-text-secondary">{counselor.role}</p>
                  <div className="flex items-center gap-1">
                    <Star size={14} className="fill-[#F59E0B] text-[#F59E0B]" />
                    <span className="text-[13px] font-medium text-text-primary">{counselor.rating}</span>
                    <span className="text-xs text-text-muted">({counselor.reviewsCount} reviews)</span>
                  </div>
                </div>
              </div>

              <div className="mb-3 flex flex-wrap gap-1.5">
                {counselor.specialties.map((spec) => (
                  <Badge key={spec} label={spec} variant="neutral" size="sm" />
                ))}
              </div>

              <div className="mb-3.5 flex flex-wrap gap-2">
                <span className="flex items-center gap-1.5 rounded-xl bg-sage-light px-2.5 py-1.5 text-[11px] font-semibold text-primary">
                  <Globe size={12} />
                  {counselor.languages.join(" • ")}
                </span>
                {counselor.faithFriendly && (
                  <span className="flex items-center gap-1.5 rounded-xl bg-sage-light px-2.5 py-1.5 text-[11px] font-semibold text-primary">
                    <Heart size={12} />
                    Faith-friendly
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between rounded-xl bg-[#F7FAF8] p-3">
                <span className="text-sm font-medium text-primary">{counselor.rate}</span>
                <span className="text-[11px] text-text-secondary">45-min private consultation</span>
              </div>
            </div>

            <div className="rounded-[22px] border border-[#E7ECE8] bg-white p-5 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
              <h3 className="mb-3 text-[17px] font-semibold text-text-primary">About {counselor.name.split(" ")[0]}</h3>
              <p className="text-sm leading-[22px] text-text-secondary">{counselor.bio}</p>
            </div>
          </div>

          <div className="lg:flex-[1.05]">
            {confirmedAppt ? (
              <div className="flex flex-col items-center rounded-3xl border-[1.5px] border-mint bg-white p-7 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
                <span className="mb-3.5 flex h-16 w-16 items-center justify-center rounded-full bg-mint-light">
                  <CheckCircle size={32} className="text-mint" />
                </span>
                <h3 className="mb-2 text-xl font-semibold text-primary">Session Booked!</h3>
                <p className="mb-5.5 text-center text-sm leading-[21px] text-text-secondary">
                  Your {confirmedAppt.mode} session with {confirmedAppt.counselorName} is confirmed for {confirmedAppt.date} at {confirmedAppt.time}.
                </p>
                <div className="flex w-full flex-col gap-2.5">
                  <Button fullWidth size="lg" onClick={() => onBookingConfirmed(confirmedAppt)}>
                    Open Session Now
                  </Button>
                  <Button variant="secondary" fullWidth size="md" onClick={onViewAppointments}>
                    View My Appointments
                  </Button>
                </div>
              </div>
            ) : (
              <div className="rounded-[22px] border border-[#E7ECE8] bg-white p-5 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
                <h3 className="mb-3 text-[17px] font-semibold text-text-primary">Book a Session</h3>

                <p className="mb-2 mt-3 text-xs font-medium text-text-secondary">1. Select Date</p>
                <div className="flex flex-wrap gap-2">
                  {DATE_OPTIONS.map((d) => (
                    <button
                      key={d}
                      onClick={() => setSelectedDate(d)}
                      className={`rounded-[14px] border-[1.5px] px-3.5 py-2 text-[13px] font-semibold ${
                        selectedDate === d ? "border-primary bg-primary text-white" : "border-[#E5E7EB] bg-white text-text-primary"
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>

                <p className="mb-2 mt-3 text-xs font-medium text-text-secondary">2. Select Time ({selectedDate})</p>
                <div className="flex flex-wrap gap-2">
                  {counselor.availableTimes.map((time) => {
                    const isBooked = bookedSlots.includes(time);
                    const isSelected = selectedTime === time && !isBooked;
                    return (
                      <button
                        key={time}
                        disabled={isBooked}
                        onClick={() => setSelectedTime(time)}
                        className={`min-w-[88px] rounded-[14px] border-[1.5px] px-3.5 py-2.5 text-center text-xs font-semibold ${
                          isSelected
                            ? "border-primary bg-primary text-white"
                            : isBooked
                              ? "border-[#E5E7EB] bg-[#F3F4F6] text-text-muted line-through opacity-60"
                              : "border-[#E5E7EB] bg-white text-text-primary"
                        }`}
                      >
                        {time} {isBooked ? "(Booked)" : ""}
                      </button>
                    );
                  })}
                </div>

                <p className="mb-2 mt-3 text-xs font-medium text-text-secondary">3. Session Format</p>
                <div className="flex flex-wrap gap-2">
                  {MODE_OPTIONS.map((m) => {
                    const active = selectedMode === m.id;
                    return (
                      <button
                        key={m.id}
                        onClick={() => setSelectedMode(m.id)}
                        className={`flex items-center gap-1.5 rounded-[14px] border-[1.5px] px-4 py-2.5 text-[13px] font-semibold ${
                          active ? "border-primary bg-primary text-white" : "border-[#E5E7EB] bg-white text-text-primary"
                        }`}
                      >
                        <m.icon size={14} className={active ? "text-white" : "text-primary"} />
                        {m.label}
                      </button>
                    );
                  })}
                </div>

                <p className="mb-2 mt-3 text-xs font-medium text-text-secondary">4. Note for your counselor (optional)</p>
                <textarea
                  value={bookingNote}
                  onChange={(e) => setBookingNote(e.target.value)}
                  placeholder="Share what's on your mind ahead of the session..."
                  className="min-h-[72px] w-full rounded-2xl border border-[#E2EBE5] bg-[#F7FAF8] p-3 text-[13px] text-text-primary outline-none"
                />

                <Button
                  fullWidth
                  size="lg"
                  loading={isBooking}
                  disabled={bookedSlots.includes(selectedTime)}
                  onClick={handleConfirm}
                  className="mt-4"
                >
                  Confirm Booking • {selectedDate}, {selectedTime}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
