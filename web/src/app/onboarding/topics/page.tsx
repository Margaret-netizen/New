"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  Check,
  Heart,
  Zap,
  Feather as FeatherIcon,
  CloudRain,
  Briefcase,
  Users,
  Smile,
  BookOpen,
  Star,
  MessageCircle,
  CheckCircle,
  type LucideIcon,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { SUPPORT_TOPICS } from "@/lib/mockData";
import { Button } from "@/components/Button";

const ICONS: Record<string, LucideIcon> = {
  heart: Heart,
  zap: Zap,
  feather: FeatherIcon,
  cloud: CloudRain,
  briefcase: Briefcase,
  users: Users,
  smile: Smile,
  "book-open": BookOpen,
  star: Star,
  "message-circle": MessageCircle,
};

export default function SupportTopicsPage() {
  const router = useRouter();
  const { selectedTopicIds, setSelectedTopicIds, user } = useApp();
  const [selected, setSelected] = useState<string[]>(selectedTopicIds);

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));
  };

  const handleNext = () => {
    setSelectedTopicIds(selected);
    router.push("/onboarding/mode");
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAF8]">
      <div className="border-b border-[#EEF2EE] bg-white">
        <div className="mx-auto flex w-full max-w-[760px] items-center justify-between px-4 py-3">
          <button
            onClick={() => router.push(user ? "/dashboard" : "/")}
            className="rounded-2xl p-1.5 text-primary"
          >
            <ChevronLeft size={24} />
          </button>
          <span className="text-xs font-medium text-text-secondary">Step 1 of 3</span>
          <span className="w-9" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-32 pt-6">
        <div className="mx-auto w-full max-w-[720px]">
          <h1 className="mb-1.5 text-2xl font-semibold tracking-[-0.4px] text-text-primary">
            What would you like support with?
          </h1>
          <p className="mb-5.5 text-sm leading-5 text-text-secondary">
            Choose all that apply (you can always change this later)
          </p>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            {SUPPORT_TOPICS.map((topic) => {
              const isSelected = selected.includes(topic.id);
              const Icon = ICONS[topic.iconName] || CheckCircle;
              return (
                <button
                  key={topic.id}
                  onClick={() => toggle(topic.id)}
                  className={`flex items-center justify-between rounded-2xl border-[1.5px] px-3.5 py-3.5 text-left transition-colors ${
                    isSelected ? "border-primary bg-[#F3F9F5]" : "border-[#E8EDE9] bg-white"
                  }`}
                >
                  <div className="flex flex-1 items-center gap-3">
                    <span
                      className={`flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full ${
                        isSelected ? "bg-sage-light" : "bg-[#F1F5F2]"
                      }`}
                    >
                      <Icon size={16} className={isSelected ? "text-primary" : "text-text-secondary"} />
                    </span>
                    <span className={`text-sm font-medium ${isSelected ? "text-primary" : "text-text-primary"}`}>
                      {topic.label}
                    </span>
                  </div>
                  <span
                    className={`flex h-[22px] w-[22px] shrink-0 items-center justify-center rounded-md border-[1.5px] ${
                      isSelected ? "border-primary bg-primary" : "border-[#D1D5DB]"
                    }`}
                  >
                    {isSelected && <Check size={13} className="text-white" />}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="border-t border-[#EEF2EE] bg-white px-5 py-3.5">
        <div className="mx-auto w-full max-w-[720px]">
          <Button fullWidth size="lg" disabled={selected.length === 0} onClick={handleNext}>
            {selected.length > 0 ? `Next (${selected.length} selected)` : "Next"}
          </Button>
        </div>
      </div>
    </div>
  );
}
