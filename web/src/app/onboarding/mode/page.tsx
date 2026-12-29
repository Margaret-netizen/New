"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, Check, MessageSquare, Phone, Video, Shield, type LucideIcon } from "lucide-react";
import { useApp } from "@/lib/store";
import { SessionMode } from "@/lib/types";
import { Button } from "@/components/Button";

const MODES: { id: SessionMode; title: string; description: string; icon: LucideIcon }[] = [
  { id: "chat", title: "Chat", description: "Private text messaging at your own pace", icon: MessageSquare },
  { id: "audio", title: "Audio", description: "Voice call session from anywhere", icon: Phone },
  { id: "video", title: "Video", description: "Face-to-face counseling over an encrypted link", icon: Video },
];

export default function SessionTypePage() {
  const router = useRouter();
  const { preferredMode, setPreferredMode } = useApp();
  const [selected, setSelected] = useState<SessionMode>(preferredMode);

  const handleNext = () => {
    setPreferredMode(selected);
    router.push("/onboarding/preferences");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAF8]">
      <div className="border-b border-[#EEF2EE] bg-white">
        <div className="mx-auto flex w-full max-w-[760px] items-center justify-between px-4 py-3">
          <button onClick={() => router.push("/onboarding/topics")} className="rounded-2xl p-1.5 text-primary">
            <ChevronLeft size={24} />
          </button>
          <span className="text-xs font-medium text-text-secondary">Step 2 of 3</span>
          <span className="w-9" />
        </div>
      </div>

      <div className="flex-1 px-5.5 pb-32 pt-7">
        <div className="mx-auto w-full max-w-[680px]">
          <h1 className="mb-1.5 text-2xl font-semibold tracking-[-0.4px] text-text-primary">How would you like to talk?</h1>
          <p className="mb-6 text-sm text-text-secondary">Choose your preferred session type.</p>

          <div className="flex flex-col gap-3.5">
            {MODES.map((mode) => {
              const isSelected = selected === mode.id;
              return (
                <button
                  key={mode.id}
                  onClick={() => setSelected(mode.id)}
                  className={`flex items-center justify-between rounded-[18px] border-[1.5px] p-4.5 text-left transition-colors ${
                    isSelected ? "border-primary bg-[#F3F9F5]" : "border-[#E8EDE9] bg-white"
                  }`}
                >
                  <div className="flex flex-1 items-center gap-3.5 pr-3">
                    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${isSelected ? "bg-sage-light" : "bg-[#F3F4F6]"}`}>
                      <mode.icon size={20} className={isSelected ? "text-primary" : "text-text-secondary"} />
                    </span>
                    <div>
                      <p className={`mb-0.5 text-base font-semibold ${isSelected ? "font-medium text-primary" : "text-text-primary"}`}>
                        {mode.title}
                      </p>
                      <p className="text-[13px] text-text-secondary">{mode.description}</p>
                    </div>
                  </div>
                  <span
                    className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                      isSelected ? "border-primary bg-primary" : "border-[#D1D5DB]"
                    }`}
                  >
                    {isSelected && <Check size={12} className="text-white" />}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-7 flex items-center gap-2.5 rounded-2xl border border-[#D8EDE0] bg-[#F5FBF7] p-3.5">
            <Shield size={16} className="shrink-0 text-primary" />
            <p className="text-xs leading-[18px] text-primary">
              All session types are end-to-end encrypted and completely private.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-[#EEF2EE] bg-white px-5 py-3.5">
        <div className="mx-auto w-full max-w-[680px]">
          <Button fullWidth size="lg" onClick={handleNext}>
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
