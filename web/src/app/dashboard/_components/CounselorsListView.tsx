"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Search, X, SlidersHorizontal, ArrowRight, Heart, Star, Users } from "lucide-react";
import { useApp } from "@/lib/store";
import { Counselor } from "@/lib/types";
import { SUPPORT_TOPICS } from "@/lib/mockData";
import { Badge } from "@/components/Badge";

type FilterChip = "all" | "online" | "faith" | "favorites";

export function CounselorsListView({
  onSelectCounselor,
  onEditPreferences,
}: {
  onSelectCounselor: (counselor: Counselor) => void;
  onEditPreferences: () => void;
}) {
  const { counselors, favoriteCounselorIds, toggleFavoriteCounselor, selectedTopicIds, preferences } = useApp();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterChip>("all");

  const selectedTopicLabels = useMemo(
    () => SUPPORT_TOPICS.filter((t) => selectedTopicIds.includes(t.id)).map((t) => t.label.toLowerCase()),
    [selectedTopicIds]
  );

  const scored = useMemo(() => {
    return counselors
      .map((counselor) => {
        let score = 0;
        counselor.specialties.forEach((spec) => {
          const s = spec.toLowerCase();
          if (selectedTopicLabels.some((lbl) => lbl.includes(s) || s.includes(lbl.split(" ")[0]))) score += 3;
        });
        if (
          preferences.language !== "English + others" &&
          preferences.language !== "English only" &&
          counselor.languages.some((l) => l.toLowerCase().includes(preferences.language.toLowerCase()))
        ) {
          score += 2;
        }
        if (preferences.faith === "Faith-friendly" && counselor.faithFriendly) score += 2;
        if (preferences.budget === "Under $40" && counselor.hourlyPrice <= 40) score += 1;
        if (counselor.isOnline) score += 1;
        return { counselor, score };
      })
      .sort((a, b) => b.score - a.score);
  }, [counselors, selectedTopicLabels, preferences]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scored.filter(({ counselor }) => {
      if (activeFilter === "online" && !counselor.isOnline) return false;
      if (activeFilter === "faith" && !counselor.faithFriendly) return false;
      if (activeFilter === "favorites" && !favoriteCounselorIds.includes(counselor.id)) return false;
      if (!q) return true;
      return (
        counselor.name.toLowerCase().includes(q) ||
        counselor.role.toLowerCase().includes(q) ||
        counselor.specialties.some((s) => s.toLowerCase().includes(q)) ||
        counselor.languages.some((l) => l.toLowerCase().includes(q))
      );
    });
  }, [scored, searchQuery, activeFilter, favoriteCounselorIds]);

  const filterChips: { id: FilterChip; label: string }[] = [
    { id: "all", label: "All Counselors" },
    { id: "online", label: "Online Now" },
    { id: "faith", label: "Faith-Friendly" },
    { id: "favorites", label: `Favorites (${favoriteCounselorIds.length})` },
  ];

  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-5 px-4.5 py-4.5 lg:px-[30px] lg:py-6.5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="mb-1 text-2xl font-semibold tracking-[-0.4px] text-primary">Find Your Counselor</h1>
          <p className="text-[13px] text-text-secondary">
            Matched to your goals ({selectedTopicIds.length} focus areas • {preferences.language})
          </p>
        </div>
        <button
          onClick={onEditPreferences}
          className="flex items-center gap-1.5 rounded-2xl border border-primary/15 bg-primary-ghost px-3.5 py-2 text-xs font-medium text-primary"
        >
          <SlidersHorizontal size={14} />
          Match Preferences
        </button>
      </div>

      <div className="flex flex-col gap-3">
        <div className="flex items-center gap-2.5 rounded-2xl border border-primary/10 bg-white px-3.5 py-2.5 shadow-[0_1px_4px_rgba(15,76,58,0.04)]">
          <Search size={16} className="text-text-muted" />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, specialty (e.g. Anxiety), or language..."
            className="flex-1 bg-transparent text-sm text-text-primary outline-none"
          />
          {searchQuery.length > 0 && (
            <button onClick={() => setSearchQuery("")}>
              <X size={16} className="text-text-muted" />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {filterChips.map((chip) => {
            const active = activeFilter === chip.id;
            return (
              <button
                key={chip.id}
                onClick={() => setActiveFilter(chip.id)}
                className={`whitespace-nowrap rounded-2xl border px-3.5 py-1.5 text-xs font-semibold ${
                  active ? "border-primary bg-primary text-white" : "border-[#E3EAE5] bg-white text-text-secondary"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[20px] border border-[#E7ECE8] bg-white p-9">
          <Users size={28} className="text-text-muted" />
          <p className="text-base font-medium text-text-primary">No counselors match your filter</p>
          <p className="text-center text-[13px] text-text-secondary">Try clearing your search or switching back to All Counselors.</p>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveFilter("all");
            }}
            className="mt-2 rounded-2xl bg-primary px-4 py-2 text-xs font-medium text-white"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-2">
          {filtered.map(({ counselor, score }, idx) => {
            const isFav = favoriteCounselorIds.includes(counselor.id);
            const isTopMatch = idx === 0 && score >= 3;
            return (
              <button
                key={counselor.id}
                onClick={() => onSelectCounselor(counselor)}
                className="flex flex-col justify-between rounded-[20px] border border-card-border bg-white p-4.5 text-left shadow-[0_1px_4px_rgba(15,76,58,0.04)]"
              >
                <div className="mb-3 flex gap-3">
                  <div className="relative shrink-0">
                    <Image src={counselor.avatarUrl} alt={counselor.name} width={60} height={60} className="h-[60px] w-[60px] rounded-full bg-[#E5E7EB] object-cover" />
                    {counselor.isOnline && <span className="absolute bottom-0.5 right-0.5 h-3 w-3 rounded-full border-2 border-white bg-mint" />}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-base font-medium text-text-primary">{counselor.name}</span>
                        {isTopMatch && <Badge label="Best Match" variant="online" size="sm" />}
                      </div>
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavoriteCounselor(counselor.id);
                        }}
                        className="p-1"
                      >
                        <Heart size={20} className={isFav ? "fill-[#E11D48] text-[#E11D48]" : "text-[#9CA3AF]"} />
                      </span>
                    </div>
                    <p className="my-0.5 text-xs text-text-secondary">{counselor.role}</p>
                    <div className="flex flex-wrap items-center gap-1">
                      <Star size={13} className="fill-[#F59E0B] text-[#F59E0B]" />
                      <span className="text-xs font-medium text-text-primary">{counselor.rating}</span>
                      <span className="text-[11px] text-text-muted">({counselor.reviewsCount} reviews)</span>
                      <span className="ml-0.5 text-[11px] text-text-secondary">• {counselor.languages.join(", ")}</span>
                    </div>
                  </div>
                </div>

                <div className="mb-3.5 flex flex-wrap gap-1.5">
                  {counselor.specialties.map((spec) => (
                    <Badge key={spec} label={spec} variant="neutral" size="sm" />
                  ))}
                  {counselor.faithFriendly && <Badge label="Faith-friendly" variant="sage" size="sm" />}
                </div>

                <div className="flex items-center justify-between border-t border-[#F0F4F1] pt-3">
                  <span className="text-[13px] font-medium text-primary">{counselor.rate}</span>
                  <span className="flex items-center gap-1 rounded-xl bg-primary-ghost px-3 py-1.5 text-xs font-medium text-primary">
                    View profile & book
                    <ArrowRight size={13} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
