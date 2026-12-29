"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, FileText, Trash2, Plus, Lock, CheckCircle } from "lucide-react";
import { useApp } from "@/lib/store";
import { Button } from "./Button";

function EditableSection({
  title,
  items,
  setItems,
  placeholder,
}: {
  title: string;
  items: string[];
  setItems: (items: string[]) => void;
  placeholder: string;
}) {
  const [newItem, setNewItem] = useState("");

  return (
    <div className="rounded-[18px] border border-[#E7ECE8] bg-white p-[18px] shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
      <h3 className="mb-3 text-[15px] font-semibold text-primary">{title}</h3>
      <div className="mb-3 flex flex-col gap-2">
        {items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-2.5 rounded-xl border border-[#EAF0EC] bg-[#F7FAF8] px-3 py-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mint" />
            <input
              value={item}
              onChange={(e) => setItems(items.map((v, i) => (i === idx ? e.target.value : v)))}
              className="flex-1 bg-transparent text-[13px] leading-[19px] text-text-primary outline-none"
            />
            <button onClick={() => setItems(items.filter((_, i) => i !== idx))} className="p-1 text-text-muted">
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <input
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-xl border border-[#DCE5DF] bg-white px-3 py-2 text-[13px] text-text-primary outline-none"
        />
        <button
          onClick={() => {
            if (!newItem.trim()) return;
            setItems([...items, newItem.trim()]);
            setNewItem("");
          }}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}

export function SessionSummaryPanel({ onClose }: { onClose: () => void }) {
  const { summary, updateSummary } = useApp();
  const [concerns, setConcerns] = useState(summary.presentingConcerns);
  const [topics, setTopics] = useState(summary.topicsDiscussed);
  const [goals, setGoals] = useState(summary.goals);
  const [clinicalNotes, setClinicalNotes] = useState(summary.clinicalNotes || "");
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setConcerns(summary.presentingConcerns);
    setTopics(summary.topicsDiscussed);
    setGoals(summary.goals);
    setClinicalNotes(summary.clinicalNotes || "");
  }, [summary]);

  const handleSave = () => {
    setSaving(true);
    updateSummary({
      presentingConcerns: concerns.filter((c) => c.trim().length > 0),
      topicsDiscussed: topics.filter((t) => t.trim().length > 0),
      goals: goals.filter((g) => g.trim().length > 0),
      clinicalNotes: clinicalNotes.trim(),
    });
    setSaving(false);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="flex h-full flex-col bg-[#F8FAF8]">
      <div className="flex items-center justify-between border-b border-[#EEF2EE] bg-white px-4.5 py-3">
        <button onClick={onClose} className="flex items-center gap-1.5 text-[13px] font-medium text-primary">
          <ArrowLeft size={20} />
          Back to Session
        </button>
        <h2 className="text-base font-semibold text-text-primary">Session Summary</h2>
        <span className="w-[90px]" />
      </div>

      <div className="flex-1 overflow-y-auto px-4.5 py-4.5">
        <div className="mx-auto flex w-full max-w-[760px] flex-col gap-4">
          <div className="flex items-center gap-1.5 self-start rounded-[20px] bg-mint-light px-3.5 py-2">
            <FileText size={14} className="text-primary" />
            <span className="text-xs font-medium text-text-emerald">AI-assisted summary • Editable & saved securely</span>
          </div>

          <EditableSection title="Presenting Concerns" items={concerns} setItems={setConcerns} placeholder="Add a presenting concern..." />
          <EditableSection title="Topics Discussed" items={topics} setItems={setTopics} placeholder="Add a topic discussed..." />
          <EditableSection title="Actionable Goals" items={goals} setItems={setGoals} placeholder="Add a therapy goal..." />

          <div className="rounded-[18px] border border-[#E7ECE8] bg-white p-[18px] shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
            <h3 className="mb-3 text-[15px] font-semibold text-primary">Clinical & Reflection Notes</h3>
            <textarea
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              placeholder="Write private follow-up notes or takeaways..."
              className="min-h-[90px] w-full rounded-2xl border border-[#DCE5DF] bg-[#F7FAF8] p-3 text-[13px] text-text-primary outline-none"
            />
          </div>

          <div className="flex items-center justify-center gap-1.5">
            <Lock size={13} className="text-text-secondary" />
            <p className="text-xs text-text-secondary">Only visible to you and your counselor.</p>
          </div>

          {savedToast && (
            <div className="flex items-center justify-center gap-2 rounded-2xl bg-mint-light p-3">
              <CheckCircle size={15} className="text-text-emerald" />
              <p className="text-[13px] font-medium text-text-emerald">Summary saved and synced securely.</p>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[#EEF2EE] bg-white px-5 py-3.5">
        <div className="mx-auto w-full max-w-[760px]">
          <Button fullWidth size="lg" loading={saving} onClick={handleSave}>
            Save Summary
          </Button>
        </div>
      </div>
    </div>
  );
}
