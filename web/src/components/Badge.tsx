type Variant = "green" | "amber" | "neutral" | "sage" | "online";
type Size = "sm" | "md";

const VARIANT_CLASSES: Record<Variant, { bg: string; text: string; dot?: string }> = {
  online: { bg: "bg-[#ECFDF5]", text: "text-[#065F46]", dot: "bg-mint" },
  green: { bg: "bg-[#EAF5EC]", text: "text-primary" },
  amber: { bg: "bg-[#FEF3C7]", text: "text-[#B45309]" },
  neutral: { bg: "bg-[#F3F4F6]", text: "text-[#4B5563]" },
  sage: { bg: "bg-sage-light", text: "text-primary" },
};

export function Badge({
  label,
  variant = "sage",
  size = "sm",
}: {
  label: string;
  variant?: Variant;
  size?: Size;
}) {
  const v = VARIANT_CLASSES[variant];
  const isSmall = size === "sm";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-xl font-semibold ${v.bg} ${v.text} ${
        isSmall ? "px-2 py-0.5 text-[11px]" : "px-3 py-1 text-xs"
      }`}
    >
      {v.dot && <span className={`h-1.5 w-1.5 rounded-full ${v.dot}`} />}
      {label}
    </span>
  );
}
