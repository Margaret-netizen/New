"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Star, Shield } from "lucide-react";
import { useApp } from "@/lib/store";
import { Counselor } from "@/lib/types";
import { Button } from "@/components/Button";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className={`h-6 w-11 rounded-full p-0.5 transition-colors ${checked ? "bg-mint" : "bg-[#D1D5DB]"}`}>
      <span className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  );
}

export function CounselorProfileEarningsView({ myCounselor }: { myCounselor: Counselor }) {
  const { appointments, signOut } = useApp();
  const [autoSummarize, setAutoSummarize] = useState(true);

  const completedCount = useMemo(
    () => appointments.filter((a) => (a.counselorId === myCounselor.id || a.counselorName === myCounselor.name) && a.status === "completed").length,
    [appointments, myCounselor]
  );
  const revenue = 2450 + completedCount * myCounselor.hourlyPrice;

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-4 px-4.5 py-4.5 lg:px-[30px] lg:py-6.5">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.5px] text-primary">Practitioner Profile & Earnings</h1>
        <p className="mt-1 text-sm text-text-secondary">Your credentials, practice revenue, and clinical settings.</p>
      </div>

      <div className="rounded-[22px] border border-card-border bg-white/92 p-5 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
        <div className="mb-4 flex items-center gap-4">
          <Image src={myCounselor.avatarUrl} alt={myCounselor.name} width={74} height={74} className="h-[74px] w-[74px] rounded-full border-[3px] border-mint object-cover" />
          <div>
            <p className="text-xl font-semibold text-text-primary">{myCounselor.name}</p>
            <p className="text-[13px] text-text-secondary">{myCounselor.role}</p>
            <div className="mt-1 flex items-center gap-1.5">
              <Star size={13} className="fill-[#F59E0B] text-[#F59E0B]" />
              <span className="text-[13px] font-medium text-text-emerald">
                {myCounselor.rating} ({myCounselor.reviewsCount} reviews)
              </span>
            </div>
          </div>
        </div>
        <p className="text-[13px] leading-5 text-text-secondary">{myCounselor.bio}</p>
      </div>

      <div className="rounded-[22px] border border-card-border bg-white/92 p-5 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
        <p className="mb-1 text-sm font-medium text-text-secondary">This Month&apos;s Revenue</p>
        <p className="mb-2 text-[32px] font-semibold text-primary">${revenue.toLocaleString()}.00</p>
        <p className="text-[13px] text-text-secondary">{32 + completedCount} Completed Sessions • Next payout: Aug 31</p>
      </div>

      <div className="rounded-[22px] border border-card-border bg-white/92 p-5 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
        <h3 className="mb-2 text-base font-semibold text-text-primary">Clinical AI & Security</h3>
        <div className="flex items-center justify-between border-b border-[#F1F5F2] py-2.5">
          <div>
            <p className="text-sm font-medium text-text-primary">Auto-draft AI Session Summaries</p>
            <p className="text-xs text-text-secondary">Generate editable structured clinical notes after sessions</p>
          </div>
          <Toggle checked={autoSummarize} onChange={setAutoSummarize} />
        </div>
        <div className="my-3 flex items-center gap-1.5">
          <Shield size={13} className="text-text-emerald" />
          <span className="text-xs font-semibold text-text-emerald">End-to-end encrypted portal active</span>
        </div>
        <Button variant="outline" size="md" onClick={signOut}>
          Sign Out
        </Button>
      </div>
    </div>
  );
}
