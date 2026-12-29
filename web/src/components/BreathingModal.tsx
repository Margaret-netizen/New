"use client";

import { useEffect, useState } from "react";
import { X, Wind } from "lucide-react";

export function BreathingModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [phase, setPhase] = useState<"Inhale" | "Hold (In)" | "Exhale" | "Hold (Out)">("Inhale");
  const [timer, setTimer] = useState(4);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (!open) return;

    let currentPhase: typeof phase = "Inhale";
    let count = 4;
    setScale(1.4);

    const interval = setInterval(() => {
      count -= 1;
      if (count <= 0) {
        count = 4;
        if (currentPhase === "Inhale") currentPhase = "Hold (In)";
        else if (currentPhase === "Hold (In)") currentPhase = "Exhale";
        else if (currentPhase === "Exhale") currentPhase = "Hold (Out)";
        else currentPhase = "Inhale";
        setPhase(currentPhase);
        setScale(currentPhase === "Inhale" || currentPhase === "Hold (In)" ? 1.4 : 1);
      }
      setTimer(count);
    }, 1000);

    return () => clearInterval(interval);
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(7,40,31,0.65)] p-5" onClick={onClose}>
      <div
        className="relative flex w-full max-w-[400px] flex-col items-center rounded-[32px] border border-primary/10 bg-white p-7 shadow-[0_20px_40px_rgba(15,76,58,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute right-5 top-5 rounded-2xl bg-[#F0F4F1] p-2 text-text-secondary">
          <X size={18} />
        </button>

        <div className="mb-3 flex items-center gap-1.5 rounded-2xl bg-mint-light px-3 py-1.5">
          <Wind size={14} className="text-mint" />
          <span className="text-xs font-medium text-text-emerald">3-Min Reset</span>
        </div>

        <h2 className="mb-1.5 text-center text-[22px] font-semibold text-primary">Box Breathing Exercise</h2>
        <p className="mb-7 max-w-[300px] text-center text-[13px] leading-[19px] text-text-secondary">
          Inhale calm, release tension. Follow the circle rhythm to balance your mind.
        </p>

        <div className="relative mb-7 flex h-[220px] w-[220px] items-center justify-center">
          <div
            className="absolute h-[190px] w-[190px] rounded-full bg-mint/15 transition-transform duration-[4000ms] ease-in-out"
            style={{ transform: `scale(${scale})` }}
          />
          <div
            className="flex h-40 w-40 items-center justify-center rounded-full border-2 border-mint bg-sage-light shadow-[0_6px_16px_rgba(15,76,58,0.1)] transition-transform duration-[4000ms] ease-in-out"
            style={{ transform: `scale(${scale})` }}
          >
            <div className="flex h-[114px] w-[114px] flex-col items-center justify-center rounded-full bg-primary shadow-[0_4px_10px_rgba(0,0,0,0.2)]">
              <span className="mb-0.5 text-[15px] font-medium text-white">{phase}</span>
              <span className="text-sm font-semibold text-[#6EE7B7]">{timer}s</span>
            </div>
          </div>
        </div>

        <button onClick={onClose} className="w-full rounded-control bg-primary py-3.5 text-[15px] font-medium text-white shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
          I feel calmer
        </button>
      </div>
    </div>
  );
}
