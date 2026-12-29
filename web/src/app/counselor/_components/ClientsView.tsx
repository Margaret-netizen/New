"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Search } from "lucide-react";
import { useApp } from "@/lib/store";
import { SessionMode } from "@/lib/types";

type Filter = "all" | "active" | "past";

export function ClientsView({
  onOpenNotes,
  onOpenChat,
}: {
  onOpenNotes: (clientName: string) => void;
  onOpenChat: (clientName: string, mode: SessionMode) => void;
}) {
  const { clients } = useApp();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return clients.filter((c) => {
      if (filter !== "all" && c.status !== filter) return false;
      if (!q) return true;
      return c.name.toLowerCase().includes(q) || (c.topicInterest || "").toLowerCase().includes(q);
    });
  }, [clients, filter, search]);

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-4 px-4.5 py-4.5 lg:px-[30px] lg:py-6.5">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.5px] text-primary">My Client Roster</h1>
        <p className="mt-1 text-sm text-text-secondary">Search active and past clients, review notes, or open a live session.</p>
      </div>

      <div className="flex items-center gap-2.5 rounded-2xl border border-primary/10 bg-white px-3.5 py-2.5">
        <Search size={16} className="text-text-muted" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search clients by name or focus area..."
          className="flex-1 bg-transparent text-sm text-text-primary outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {(["all", "active", "past"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setFilter(tab)}
            className={`rounded-2xl border px-4 py-2 text-xs font-semibold ${
              filter === tab ? "border-primary bg-primary text-white" : "border-[#E2E9E4] bg-white text-text-secondary"
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      <div className="rounded-[22px] border border-card-border bg-white/92 p-5 shadow-[0_6px_16px_rgba(15,76,58,0.1)]">
        {filtered.map((client) => (
          <div key={client.id} className="mb-2.5 flex flex-wrap items-center gap-3 rounded-2xl border border-[#E7EFE9] bg-[#F7FAF8] p-3.5 last:mb-0">
            <Image src={client.avatarUrl} alt={client.name} width={48} height={48} className="h-12 w-12 rounded-full object-cover" />
            <div className="flex-1">
              <p className="text-[15px] font-medium text-text-primary">{client.name}</p>
              <p className="mt-0.5 text-xs text-text-secondary">Focus: {client.topicInterest || "General Counseling"}</p>
              <p className="mt-0.5 text-xs font-semibold text-text-emerald">
                {client.nextSession ? `Next: ${client.nextSession}` : `Last: ${client.lastSession}`} • {client.mode.toUpperCase()}
              </p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => onOpenNotes(client.name)} className="rounded-2xl bg-primary-ghost px-3.5 py-2 text-xs font-medium text-primary">
                Notes
              </button>
              <button onClick={() => onOpenChat(client.name, client.mode)} className="rounded-2xl bg-primary px-3.5 py-2 text-xs font-medium text-white">
                Open Chat
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
