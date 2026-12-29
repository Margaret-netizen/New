"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, X, Check, User, Globe, Heart, DollarSign, Clock, CheckCircle, type LucideIcon } from "lucide-react";
import { useApp } from "@/lib/store";
import { UserPreferences } from "@/lib/types";
import { Button } from "@/components/Button";

type PrefKey = keyof UserPreferences;

const OPTIONS_MAP: Record<PrefKey, { title: string; options: string[] }> = {
  gender: { title: "Counselor Gender", options: ["No preference", "Female", "Male", "Non-binary"] },
  language: { title: "Language", options: ["English + others", "English only", "Twi", "Spanish", "Ga", "Akan"] },
  faith: { title: "Faith Preference", options: ["No preference", "Faith-friendly", "Secular / Non-religious"] },
  budget: { title: "Budget (per session)", options: ["Under $40", "$25 - $45", "$30 - $60", "$40 - $70", "Any budget"] },
  availability: {
    title: "Availability",
    options: ["Any time", "Mornings (8am - 12pm)", "Afternoons (12pm - 5pm)", "Evenings (5pm - 9pm)"],
  },
};

const ROWS: { key: PrefKey; label: string; icon: LucideIcon }[] = [
  { key: "gender", label: "Counselor gender", icon: User },
  { key: "language", label: "Language", icon: Globe },
  { key: "faith", label: "Faith preference", icon: Heart },
  { key: "budget", label: "Budget (per session)", icon: DollarSign },
  { key: "availability", label: "Availability", icon: Clock },
];

export default function PreferencesPage() {
  const router = useRouter();
  const { preferences, completeOnboarding } = useApp();
  const [prefs, setPrefs] = useState<UserPreferences>(preferences);
  const [activeKey, setActiveKey] = useState<PrefKey | null>(null);

  const handleNext = () => {
    completeOnboarding(prefs);
    router.push("/dashboard");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAF8]">
      <div className="border-b border-[#EEF2EE] bg-white">
        <div className="mx-auto flex w-full max-w-[760px] items-center justify-between px-4 py-3">
          <button onClick={() => router.push("/onboarding/mode")} className="rounded-2xl p-1.5 text-primary">
            <ChevronLeft size={24} />
          </button>
          <span className="text-xs font-medium text-text-secondary">Step 3 of 3</span>
          <span className="w-9" />
        </div>
      </div>

      <div className="flex-1 px-5.5 pb-32 pt-7">
        <div className="mx-auto w-full max-w-[680px]">
          <h1 className="mb-1.5 text-2xl font-semibold tracking-[-0.4px] text-text-primary">Your preferences</h1>
          <p className="mb-6 text-sm text-text-secondary">Help us find the right counselor for you.</p>

          <div className="flex flex-col gap-3">
            {ROWS.map((row) => (
              <button
                key={row.key}
                onClick={() => setActiveKey(row.key)}
                className="flex items-center justify-between rounded-2xl border-[1.5px] border-[#E8EDE9] bg-white px-4 py-[15px] text-left"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-sage-light">
                    <row.icon size={16} className="text-primary" />
                  </span>
                  <span className="text-sm font-semibold text-text-primary">{row.label}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-semibold text-primary">{prefs[row.key]}</span>
                  <ChevronRight size={18} className="text-[#9CA3AF]" />
                </div>
              </button>
            ))}
          </div>

          <div className="mt-7 flex items-center gap-2.5 rounded-2xl border border-[#DBECE1] bg-[#F5FAF7] p-3.5">
            <CheckCircle size={16} className="shrink-0 text-primary" />
            <p className="text-xs font-medium leading-[18px] text-primary">
              We match you with verified African and diaspora counselors aligned with your language, budget, and care
              preferences.
            </p>
          </div>
        </div>
      </div>

      {activeKey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-5" onClick={() => setActiveKey(null)}>
          <div className="w-full max-w-[440px] rounded-3xl bg-white p-6" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-medium text-text-primary">{OPTIONS_MAP[activeKey].title}</h2>
              <button onClick={() => setActiveKey(null)} className="text-text-secondary">
                <X size={22} />
              </button>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {OPTIONS_MAP[activeKey].options.map((opt) => {
                const isSelected = prefs[activeKey] === opt;
                return (
                  <button
                    key={opt}
                    onClick={() => {
                      setPrefs({ ...prefs, [activeKey]: opt });
                      setActiveKey(null);
                    }}
                    className={`flex w-full items-center justify-between border-b border-[#F3F4F6] py-3.5 text-left last:border-b-0 ${
                      isSelected ? "rounded-xl bg-[#F4FAF6] px-2.5" : ""
                    }`}
                  >
                    <span className={`text-[15px] ${isSelected ? "font-medium text-primary" : "text-text-primary"}`}>{opt}</span>
                    {isSelected && <Check size={18} className="text-primary" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      <div className="border-t border-[#EEF2EE] bg-white px-5 py-3.5">
        <div className="mx-auto w-full max-w-[680px]">
          <Button fullWidth size="lg" onClick={handleNext}>
            Enter Nkomo Workspace
          </Button>
        </div>
      </div>
    </div>
  );
}
