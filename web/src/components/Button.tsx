import { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

type Variant = "primary" | "secondary" | "outline";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  loading?: boolean;
}

const VARIANT_CLASSES: Record<Variant, string> = {
  primary: "bg-primary text-white hover:bg-primary-dark disabled:bg-text-muted/40",
  secondary: "bg-primary-ghost text-primary hover:bg-sage-light",
  outline: "bg-transparent text-primary border border-primary/30 hover:bg-primary-ghost",
};

const SIZE_CLASSES: Record<Size, string> = {
  sm: "text-[13px] py-2 px-4",
  md: "text-[15px] py-3 px-5",
  lg: "text-[16px] py-4 px-7",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth,
  loading,
  disabled,
  className = "",
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      disabled={disabled || loading}
      className={[
        "rounded-control font-medium transition-colors duration-150 inline-flex items-center justify-center gap-2 disabled:cursor-not-allowed",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? "w-full" : "",
        className,
      ].join(" ")}
      {...rest}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}
