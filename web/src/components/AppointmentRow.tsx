import Image from "next/image";
import { Video, Phone, MessageSquare, ChevronRight, Check, CheckCircle, X } from "lucide-react";
import { Appointment } from "@/lib/types";
import { Badge } from "./Badge";

const MODE_ICON = { video: Video, audio: Phone, chat: MessageSquare } as const;

const BADGE_BY_STATUS: Record<Appointment["status"], { label: string; variant: "online" | "amber" | "green" | "neutral" }> = {
  confirmed: { label: "Confirmed", variant: "online" },
  pending: { label: "Pending", variant: "amber" },
  completed: { label: "Completed", variant: "green" },
  cancelled: { label: "Cancelled", variant: "neutral" },
};

export function AppointmentRow({
  appointment,
  onPressAction,
  onConfirm,
  onComplete,
  onCancel,
}: {
  appointment: Appointment;
  onPressAction?: () => void;
  onConfirm?: () => void;
  onComplete?: () => void;
  onCancel?: () => void;
}) {
  const ModeIcon = MODE_ICON[appointment.mode];
  const badge = BADGE_BY_STATUS[appointment.status];

  return (
    <div className="mb-2.5 flex flex-col gap-2.5 rounded-2xl border border-[#E8EEE9] bg-white px-3.5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-[74px]">
          <p className="text-[13px] font-medium text-primary">{appointment.time}</p>
          <p className="mt-0.5 text-[11px] text-text-muted">{appointment.date}</p>
        </div>

        <div className="flex min-w-[160px] flex-1 items-center">
          {appointment.clientAvatar ? (
            <Image src={appointment.clientAvatar} alt={appointment.clientName} width={38} height={38} className="mr-2.5 h-[38px] w-[38px] rounded-full object-cover" />
          ) : (
            <span className="mr-2.5 flex h-[38px] w-[38px] items-center justify-center rounded-full bg-sage-light text-sm font-medium text-primary">
              {appointment.clientName.charAt(0)}
            </span>
          )}
          <div className="flex-1">
            <p className="text-sm font-medium text-text-primary">{appointment.clientName}</p>
            <div className="mt-0.5 flex items-center gap-1">
              <ModeIcon size={13} className="text-primary" />
              <span className="text-[11px] text-text-secondary">
                {appointment.mode.charAt(0).toUpperCase() + appointment.mode.slice(1)} • {appointment.duration}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge label={badge.label} variant={badge.variant} />
          {onPressAction && appointment.status !== "cancelled" && (
            <button onClick={onPressAction} className="flex items-center gap-0.5 rounded-xl bg-primary-ghost px-2.5 py-1.5 text-[11px] font-medium text-primary">
              Open
              <ChevronRight size={14} />
            </button>
          )}
        </div>
      </div>

      {(onConfirm || onComplete || onCancel) && (
        <div className="flex flex-wrap gap-2 border-t border-[#F1F5F2] pt-2">
          {onConfirm && appointment.status === "pending" && (
            <button onClick={onConfirm} className="flex items-center gap-1.5 rounded-[10px] bg-primary px-2.5 py-1.5 text-[11px] font-medium text-white">
              <Check size={12} />
              Confirm
            </button>
          )}
          {onComplete && (appointment.status === "confirmed" || appointment.status === "pending") && (
            <button onClick={onComplete} className="flex items-center gap-1.5 rounded-[10px] bg-primary-ghost px-2.5 py-1.5 text-[11px] font-medium text-primary">
              <CheckCircle size={12} />
              Mark Completed
            </button>
          )}
          {onCancel && appointment.status !== "cancelled" && appointment.status !== "completed" && (
            <button onClick={onCancel} className="flex items-center gap-1 rounded-[10px] bg-[#FEF2F2] px-2.5 py-1.5 text-[11px] font-medium text-[#EF4444]">
              <X size={12} />
              Cancel
            </button>
          )}
        </div>
      )}
    </div>
  );
}
