"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ChevronLeft,
  Phone,
  Video,
  FileText,
  RotateCcw,
  Shield,
  Mic,
  MicOff,
  VideoOff,
  PhoneOff,
  PlusCircle,
  Smile,
  Wind,
  ArrowUp,
} from "lucide-react";
import { useApp } from "@/lib/store";
import { Counselor, SessionMode } from "@/lib/types";

interface ChatPanelProps {
  counselor: Counselor;
  clientName: string;
  clientAvatar?: string;
  initialMode: SessionMode;
  viewerRole: "client" | "counselor";
  onOpenSummary: () => void;
  onBack?: () => void;
}

export function ChatPanel({
  counselor,
  clientName,
  clientAvatar,
  initialMode,
  viewerRole,
  onOpenSummary,
  onBack,
}: ChatPanelProps) {
  const { moods, chatMessages, sendChatMessage, resetChat } = useApp();
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [sessionMode, setSessionMode] = useState<SessionMode>(initialMode);
  const [callActive, setCallActive] = useState(initialMode !== "chat");
  const [isMuted, setIsMuted] = useState(false);
  const [cameraOn, setCameraOn] = useState(initialMode === "video");
  const [callSeconds, setCallSeconds] = useState(0);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const prevMessageCount = useRef(chatMessages.length);

  useEffect(() => {
    setSessionMode(initialMode);
    setCallActive(initialMode !== "chat");
    setCameraOn(initialMode === "video");
  }, [initialMode]);

  useEffect(() => {
    if (!callActive) {
      setCallSeconds(0);
      return;
    }
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [callActive]);

  useEffect(() => {
    if (chatMessages.length !== prevMessageCount.current) {
      scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
      prevMessageCount.current = chatMessages.length;
    }
  }, [chatMessages]);

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const secs = (totalSeconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  const peerName = viewerRole === "client" ? counselor.name : clientName;
  const peerAvatar = viewerRole === "client" ? counselor.avatarUrl : clientAvatar || counselor.avatarUrl;
  const myName = viewerRole === "client" ? clientName : counselor.name;

  const send = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setInputText("");
    setShowAttachMenu(false);
    sendChatMessage(trimmed, viewerRole, myName, counselor.name);
    if (viewerRole === "client") {
      setIsTyping(true);
      setTimeout(() => setIsTyping(false), 1300);
    }
  };

  const handleShareMood = () => {
    const latest = moods[0];
    if (latest) {
      send(`[Mood Check-in] Today I'm feeling ${latest.emoji} ${latest.label}${latest.note ? ` — "${latest.note}"` : ""}.`);
    } else {
      send("[Mood Check-in] Checking in for our session today.");
    }
  };

  return (
    <div className="flex h-full flex-col bg-[#F8FAF8]">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-[#EEF2EE] bg-white px-4 py-3">
        <div className="flex items-center gap-2.5">
          {onBack && (
            <button onClick={onBack} className="p-1 text-primary">
              <ChevronLeft size={22} />
            </button>
          )}
          <Image src={peerAvatar} alt={peerName} width={40} height={40} className="h-10 w-10 rounded-full object-cover" />
          <div>
            <p className="text-[15px] font-medium text-text-primary">{peerName}</p>
            <div className="mt-0.5 flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-mint" />
              <span className="text-[11px] text-text-secondary">
                {viewerRole === "client" ? "Licensed Counselor • Encrypted" : "Client Session • Encrypted"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setSessionMode("audio");
              setCallActive(true);
              setCameraOn(false);
            }}
            className={`flex h-[34px] w-[34px] items-center justify-center rounded-full ${
              callActive && !cameraOn ? "bg-primary text-white" : "bg-primary-ghost text-primary"
            }`}
          >
            <Phone size={15} />
          </button>
          <button
            onClick={() => {
              setSessionMode("video");
              setCallActive(true);
              setCameraOn(true);
            }}
            className={`flex h-[34px] w-[34px] items-center justify-center rounded-full ${
              callActive && cameraOn ? "bg-primary text-white" : "bg-primary-ghost text-primary"
            }`}
          >
            <Video size={15} />
          </button>
          <button onClick={onOpenSummary} className="flex items-center gap-1.5 rounded-2xl bg-sage-light px-3 py-1.5 text-xs font-medium text-primary">
            <FileText size={14} />
            Summary
          </button>
          <button onClick={resetChat} className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F3F4F6] text-text-secondary">
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      {callActive && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-primary-dark px-4.5 py-3.5">
          <div className="flex items-center gap-3">
            <Image src={peerAvatar} alt={peerName} width={42} height={42} className="h-[42px] w-[42px] rounded-full border-2 border-mint object-cover" />
            <div>
              <p className="text-[13px] font-medium text-white">
                {sessionMode === "video" ? "Encrypted Video Session" : "Encrypted Audio Call"} • {formatTimer(callSeconds)}
              </p>
              <p className="mt-0.5 text-[11px] text-[#A7F3D0]">
                Connected with {peerName} {cameraOn ? "• Camera On" : "• Voice Only"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsMuted(!isMuted)}
              className={`flex h-[34px] w-[34px] items-center justify-center rounded-full ${isMuted ? "bg-[#F59E0B]" : "bg-white/20"}`}
            >
              {isMuted ? <MicOff size={15} className="text-white" /> : <Mic size={15} className="text-white" />}
            </button>
            {sessionMode === "video" && (
              <button
                onClick={() => setCameraOn(!cameraOn)}
                className={`flex h-[34px] w-[34px] items-center justify-center rounded-full ${!cameraOn ? "bg-[#F59E0B]" : "bg-white/20"}`}
              >
                {cameraOn ? <Video size={15} className="text-white" /> : <VideoOff size={15} className="text-white" />}
              </button>
            )}
            <button
              onClick={() => {
                setCallActive(false);
                setSessionMode("chat");
              }}
              className="flex items-center gap-1.5 rounded-2xl bg-[#EF4444] px-3 py-1.5 text-xs font-medium text-white"
            >
              <PhoneOff size={15} />
              End
            </button>
          </div>
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4.5">
        <div className="mx-auto flex max-w-[680px] flex-col gap-3">
          {chatMessages.map((msg) => {
            if (msg.sender === "system") {
              return (
                <div key={msg.id} className="mx-auto flex max-w-[680px] items-center gap-1.5 rounded-2xl bg-[#EAF3ED] p-3">
                  <Shield size={13} className="shrink-0 text-primary" />
                  <p className="text-xs leading-[17px] text-primary">{msg.text}</p>
                </div>
              );
            }
            const isOwn = msg.sender === viewerRole;
            return (
              <div key={msg.id} className={`flex items-end gap-2 ${isOwn ? "justify-end" : "justify-start"}`}>
                {!isOwn && <Image src={peerAvatar} alt={peerName} width={30} height={30} className="h-[30px] w-[30px] rounded-full object-cover" />}
                <div
                  className={`max-w-[76%] rounded-2xl px-3.5 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${
                    isOwn ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm border border-[#E8EEE9] bg-white text-text-primary"
                  }`}
                >
                  <p className="text-sm leading-5">{msg.text}</p>
                  <p className={`mt-1 text-right text-[10px] ${isOwn ? "text-[#A7F3D0]" : "text-[#9CA3AF]"}`}>{msg.timestamp}</p>
                </div>
              </div>
            );
          })}

          {isTyping && (
            <div className="flex items-end gap-2">
              <Image src={counselor.avatarUrl} alt={counselor.name} width={30} height={30} className="h-[30px] w-[30px] rounded-full object-cover" />
              <div className="rounded-2xl rounded-bl-sm border border-[#E8EEE9] bg-white px-3.5 py-2">
                <p className="text-xs italic text-text-secondary">{counselor.name} is typing...</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showAttachMenu && (
        <div className="flex flex-wrap gap-2 border-t border-[#E4ECE6] bg-[#F3F7F4] px-4 py-2.5">
          <button onClick={handleShareMood} className="flex items-center gap-1.5 rounded-2xl border border-primary/15 bg-white px-3 py-1.5 text-xs font-semibold text-primary">
            <Smile size={14} />
            Share Latest Mood Check-in
          </button>
          <button
            onClick={() => send("I just completed a 3-minute breathing reset and want to talk through what came up.")}
            className="flex items-center gap-1.5 rounded-2xl border border-primary/15 bg-white px-3 py-1.5 text-xs font-semibold text-primary"
          >
            <Wind size={14} />
            Share Breathing Reflection
          </button>
        </div>
      )}

      <div className="flex items-center gap-2.5 border-t border-[#EEF2EE] bg-white px-4 py-3">
        <button onClick={() => setShowAttachMenu(!showAttachMenu)} className="p-1">
          <PlusCircle size={22} className={showAttachMenu ? "text-primary" : "text-[#9CA3AF]"} />
        </button>
        <input
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(inputText);
            }
          }}
          placeholder={`Message ${peerName}...`}
          className="flex-1 rounded-[20px] bg-[#F3F4F6] px-4 py-2.5 text-sm text-text-primary outline-none"
        />
        <button
          onClick={() => send(inputText)}
          disabled={!inputText.trim()}
          className={`flex h-[38px] w-[38px] items-center justify-center rounded-full ${
            inputText.trim() ? "bg-primary text-white" : "bg-[#E5E7EB] text-[#9CA3AF]"
          }`}
        >
          <ArrowUp size={18} />
        </button>
      </div>
    </div>
  );
}
