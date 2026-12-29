"use client";

import Image from "next/image";
import { LogOut, type LucideIcon } from "lucide-react";
import { NkomoLogo } from "./NkomoLogo";

export interface NavItem {
  id: string;
  label: string;
  shortLabel: string;
  icon: LucideIcon;
}

interface DashboardShellProps {
  navItems: NavItem[];
  activeId: string;
  onChange: (id: string) => void;
  footerName: string;
  footerRole: string;
  footerAvatar?: string;
  onSignOut: () => void;
  children: React.ReactNode;
}

export function DashboardShell({
  navItems,
  activeId,
  onChange,
  footerName,
  footerRole,
  footerAvatar,
  onSignOut,
  children,
}: DashboardShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-[245px] flex-col justify-between border-r border-card-border bg-white/85 px-[18px] py-6 lg:flex">
        <div>
          <div className="mb-7 px-1.5">
            <NkomoLogo size="md" />
          </div>
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  onClick={() => onChange(item.id)}
                  className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-left text-[13px] font-semibold transition-colors ${
                    isActive
                      ? "bg-primary text-white shadow-[0_2px_6px_rgba(15,76,58,0.06)]"
                      : "text-text-secondary hover:bg-sage-light/60"
                  }`}
                >
                  <item.icon size={16} />
                  <span className={isActive ? "font-medium" : ""}>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5 border-t border-[#EEF2EE] pt-4">
          {footerAvatar && (
            <Image
              src={footerAvatar}
              alt={footerName}
              width={38}
              height={38}
              className="h-[38px] w-[38px] rounded-full border-2 border-mint-light object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-medium text-text-primary">{footerName}</p>
            <p className="text-[11px] font-semibold text-text-emerald">{footerRole}</p>
          </div>
          <button onClick={onSignOut} className="rounded-xl bg-[#F3F4F6] p-1.5 text-text-secondary">
            <LogOut size={15} />
          </button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="flex items-center justify-between px-4 py-3 shadow-[0_2px_6px_rgba(15,76,58,0.06)] lg:hidden">
        <NkomoLogo size="sm" />
        <button
          onClick={() => onChange("profile")}
          className="flex max-w-[160px] items-center gap-2 rounded-2xl bg-primary-ghost px-2.5 py-1"
        >
          {footerAvatar && (
            <Image
              src={footerAvatar}
              alt={footerName}
              width={26}
              height={26}
              className="h-[26px] w-[26px] rounded-full object-cover"
            />
          )}
          <span className="truncate text-xs font-medium text-primary">{footerName}</span>
        </button>
      </header>

      {/* Main content */}
      <main className="flex-1">{children}</main>

      {/* Mobile bottom tab bar */}
      <nav className="sticky bottom-0 flex rounded-t-[20px] bg-white px-2 pt-2 pb-3 shadow-[0_-4px_20px_rgba(15,76,58,0.12)] lg:hidden">
        {navItems.map((item) => {
          const isActive = item.id === activeId;
          return (
            <button key={item.id} onClick={() => onChange(item.id)} className="flex flex-1 flex-col items-center gap-0.5">
              <span className={`flex h-7 w-10 items-center justify-center rounded-[10px] ${isActive ? "bg-primary-ghost" : ""}`}>
                <item.icon size={18} className={isActive ? "text-primary" : "text-text-muted"} />
              </span>
              <span className={`text-[11px] ${isActive ? "font-semibold text-primary" : "font-medium text-text-muted"}`}>
                {item.shortLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
