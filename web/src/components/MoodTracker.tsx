"use client";

import { useState } from "react";
import { Check } from "lucide-react";
import { useApp } from "@/lib/store";
import { MoodLevel } from "@/lib/types";

interface MoodOption {
  level: MoodLevel;
  emoji: string;
  label: string;
  color: string;
}

const MOODS: MoodOption[] = [
  { level: "sad", emoji: "😢", label: "Overwhelmed", color: "#EF4444" },
  { level: "down", emoji: "🙁", label: "Down", color: "#F97316" },
  { level: "neutral", emoji: "😐", label: "Neutral", color: "#FBBF24" },
  { level: "good", emoji: "🙂", label: "Good", color: "#34D399" },
  { level: "joyful", emoji: "😄", label: "Joyful", color: "#10B981" },
];

export function MoodTracker() {
  const { moods, logMood } = useApp();
  const [selectedMood, setSelectedMood] = useState<MoodLevel>("good");
  const [note, setNote] = useState("");
  const [loggedMessage, setLoggedMessage] = useState<string | null>(null);

  const handleLog = () => {
    const option = MOODS.find((m) => m.level === selectedMood);
    if (!option) return;
    const msg = logMood(option.level, option.emoji, option.label, note.trim() || undefined);
    setLoggedMessage(msg);
    setNote("");
    setTimeout(() => setLoggedMessage(null), 4000);
  };

  return (
    <div className="rounded-3xl border border-card-border bg-white/90 p-[22px] shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
      <div className="mb-3.5 flex items-start justify-between">
        <div>
          <h3 className="text-[17px] font-semibold text-text-primary">How are you feeling today?</h3>
          <p className="text-[13px] text-text-secondary">Track your emotional rhythm over time.</p>
        </div>
        {moods.length > 0 && (
          <span className="whitespace-nowrap rounded-xl bg-mint-light px-2.5 py-1 text-[11px] font-medium text-text-emerald">
            {moods.length} logged
          </span>
        )}
      </div>

      <div className="mb-3.5 flex gap-1.5">
        {MOODS.map((item) => {
          const isSelected = selectedMood === item.level;
          return (
            <button
              key={item.level}
              onClick={() => setSelectedMood(item.level)}
              style={isSelected ? { borderColor: item.color, boxShadow: `0 4px 8px ${item.color}33` } : undefined}
              className={`flex flex-1 flex-col items-center rounded-2xl border-2 py-2.5 ${
                isSelected ? "scale-[1.05] bg-white" : "border-transparent bg-[#F4F8F5]"
              }`}
            >
              <span className="mb-1 text-2xl">{item.emoji}</span>
              <span className={`text-[10px] ${isSelected ? "font-medium text-text-primary" : "font-semibold text-text-secondary"}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Optional reflection (e.g. calmer after walk)..."
          className="min-w-[180px] flex-1 rounded-control border border-[#E1EAE4] bg-[#F7FAF8] px-3.5 py-2 text-[13px] text-text-primary outline-none"
        />
        <button onClick={handleLog} className="rounded-control bg-primary px-5 py-2.5 text-[13px] font-medium text-white">
          Log mood
        </button>
      </div>

      {loggedMessage && (
        <div className="mt-3 flex items-center gap-1.5 rounded-2xl border border-card-border bg-mint-light px-3.5 py-2.5">
          <Check size={13} className="text-text-emerald" />
          <span className="text-xs font-medium text-text-emerald">{loggedMessage}</span>
        </div>
      )}

      {moods.length > 0 && (
        <div className="mt-3.5 border-t border-[#EEF3EF] pt-3">
          <p className="mb-2 text-[11px] font-medium text-text-muted">Recent check-ins</p>
          <div className="flex flex-wrap gap-2">
            {moods.slice(0, 4).map((entry, idx) => (
              <div key={entry.id || idx} className="flex items-center gap-1.5 rounded-xl border border-[#E5EDE8] bg-[#F5F9F6] px-2.5 py-1.5">
                <span className="text-base">{entry.emoji}</span>
                <div>
                  <p className="text-[11px] font-medium text-text-primary">{entry.label}</p>
                  <p className="text-[10px] text-text-muted">{entry.date}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
