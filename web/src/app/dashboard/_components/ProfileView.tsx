"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Edit2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { SUPPORT_TOPICS } from "@/lib/mockData";
import { Badge } from "@/components/Badge";
import { Button } from "@/components/Button";

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      className={`h-6 w-11 rounded-full p-0.5 transition-colors ${checked ? "bg-mint" : "bg-[#D1D5DB]"}`}
    >
      <span className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  );
}

export function ProfileView({ onEditPreferences }: { onEditPreferences: () => void }) {
  const {
    user,
    selectedTopicIds,
    preferences,
    preferredMode,
    notificationsEnabled,
    setNotificationsEnabled,
    remindersEnabled,
    setRemindersEnabled,
    updateUserProfile,
    signOut,
  } = useApp();

  const clientName = user?.name || "Adeola Osei";
  const [profileName, setProfileName] = useState(clientName);
  const [profileEmail, setProfileEmail] = useState(user?.email || "adeola.osei@example.com");
  const [profileSaved, setProfileSaved] = useState(false);

  const selectedTopicLabels = SUPPORT_TOPICS.filter((t) => selectedTopicIds.includes(t.id)).map((t) => t.label);

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-5.5 px-4.5 py-4.5 lg:px-[30px] lg:py-6.5">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.5px] text-primary">Profile & Settings</h1>
        <p className="mt-1 text-sm text-text-secondary">Manage your personal details, matching preferences, and privacy controls.</p>
      </div>

      <div className="rounded-[22px] border border-card-border bg-white/92 p-5.5 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
        <div className="mb-4.5 flex items-center gap-4">
          {user?.avatarUrl && (
            <Image src={user.avatarUrl} alt={clientName} width={68} height={68} className="h-[68px] w-[68px] rounded-full border-[3px] border-mint object-cover" />
          )}
          <div>
            <p className="text-xl font-semibold text-text-primary">{clientName}</p>
            <p className="text-[13px] text-text-secondary">{user?.email}</p>
            <p className="mt-0.5 text-xs font-medium text-text-emerald">{user?.plan || "Premium Care Plan"}</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3.5">
          <label className="min-w-[220px] flex-1">
            <span className="mb-1.5 block text-xs font-medium text-text-secondary">Full Name</span>
            <input
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
              className="w-full rounded-control border border-[#DCE6DF] bg-[#F6F9F7] px-3.5 py-2.5 text-sm text-text-primary outline-none"
            />
          </label>
          <label className="min-w-[220px] flex-1">
            <span className="mb-1.5 block text-xs font-medium text-text-secondary">Email Address</span>
            <input
              value={profileEmail}
              onChange={(e) => setProfileEmail(e.target.value)}
              className="w-full rounded-control border border-[#DCE6DF] bg-[#F6F9F7] px-3.5 py-2.5 text-sm text-text-primary outline-none"
            />
          </label>
        </div>

        <div className="mt-3.5 flex items-center gap-3">
          <Button
            size="sm"
            onClick={() => {
              updateUserProfile({ name: profileName.trim() || clientName, email: profileEmail.trim() });
              setProfileSaved(true);
              setTimeout(() => setProfileSaved(false), 2500);
            }}
          >
            Save Changes
          </Button>
          {profileSaved && (
            <span className="flex items-center gap-1.5 text-xs font-medium text-text-emerald">
              <Check size={13} />
              Profile updated
            </span>
          )}
        </div>
      </div>

      <div className="rounded-[22px] border border-card-border bg-white/92 p-5.5 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[17px] font-semibold text-text-primary">Your Care & Match Preferences</h2>
          <button onClick={onEditPreferences} className="flex items-center gap-1.5 rounded-[14px] bg-primary-ghost px-3 py-2 text-xs font-medium text-primary">
            <Edit2 size={12} />
            Update Quiz
          </button>
        </div>

        <p className="mb-2 text-xs font-medium text-text-muted">Selected topics</p>
        <div className="mb-3.5 flex flex-wrap gap-2">
          {selectedTopicLabels.map((lbl) => (
            <Badge key={lbl} label={lbl} variant="sage" size="sm" />
          ))}
        </div>

        <div className="flex flex-col gap-1.5">
          <p className="text-[13px] text-text-secondary">• Preferred format: {preferredMode.toUpperCase()}</p>
          <p className="text-[13px] text-text-secondary">• Language: {preferences.language}</p>
          <p className="text-[13px] text-text-secondary">• Faith preference: {preferences.faith}</p>
          <p className="text-[13px] text-text-secondary">• Budget: {preferences.budget}</p>
        </div>
      </div>

      <div className="rounded-[22px] border border-card-border bg-white/92 p-5.5 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
        <h2 className="mb-2 text-[17px] font-semibold text-text-primary">Notifications & Privacy</h2>
        <div className="flex items-center justify-between border-b border-[#F2F5F3] py-2.5">
          <div>
            <p className="text-sm font-medium text-text-primary">Appointment Reminders</p>
            <p className="mt-0.5 text-xs text-text-secondary">Receive alerts 15 minutes before sessions</p>
          </div>
          <Toggle checked={notificationsEnabled} onChange={setNotificationsEnabled} />
        </div>
        <div className="flex items-center justify-between py-2.5">
          <div>
            <p className="text-sm font-medium text-text-primary">Daily Mood & Breathing Prompts</p>
            <p className="mt-0.5 text-xs text-text-secondary">Gentle daily check-in reminders</p>
          </div>
          <Toggle checked={remindersEnabled} onChange={setRemindersEnabled} />
        </div>
      </div>

      <div className="rounded-[22px] border border-card-border bg-white/92 p-5.5 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
        <h2 className="mb-2 text-[17px] font-semibold text-text-primary">Help & Crisis Support</h2>
        <p className="mb-2 text-[13px] font-medium text-[#EF4444]">If you are in immediate crisis, please call emergency services or 988.</p>
        <p className="mb-4 text-[13px] text-text-secondary">Support Team: support@nkomohealth.com • Available 24/7</p>
        <Button variant="outline" size="md" onClick={signOut}>
          Sign Out
        </Button>
      </div>
    </div>
  );
}
