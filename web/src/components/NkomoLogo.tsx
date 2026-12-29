interface NkomoLogoProps {
  size?: "sm" | "md" | "lg";
  showText?: boolean;
}

const DIMENSIONS: Record<NonNullable<NkomoLogoProps["size"]>, { leaf: number; gap: number; text: string }> = {
  sm: { leaf: 7, gap: 8, text: "text-lg" },
  md: { leaf: 10, gap: 10, text: "text-2xl" },
  lg: { leaf: 14, gap: 14, text: "text-[32px]" },
};

export function NkomoLogo({ size = "md", showText = true }: NkomoLogoProps) {
  const dim = DIMENSIONS[size];

  return (
    <div className="flex items-center" style={{ gap: dim.gap }}>
      <div className="flex flex-col items-center justify-center" style={{ gap: 2 }}>
        <div className="flex" style={{ gap: 2 }}>
          <span
            className="block bg-primary"
            style={{ width: dim.leaf, height: dim.leaf, borderTopLeftRadius: dim.leaf, borderBottomRightRadius: dim.leaf }}
          />
          <span
            className="block bg-mint"
            style={{ width: dim.leaf, height: dim.leaf, borderTopRightRadius: dim.leaf, borderBottomLeftRadius: dim.leaf }}
          />
        </div>
        <div className="flex" style={{ gap: 2 }}>
          <span
            className="block bg-mint"
            style={{ width: dim.leaf, height: dim.leaf, borderBottomLeftRadius: dim.leaf, borderTopRightRadius: dim.leaf }}
          />
          <span
            className="block bg-primary"
            style={{ width: dim.leaf, height: dim.leaf, borderBottomRightRadius: dim.leaf, borderTopLeftRadius: dim.leaf }}
          />
        </div>
      </div>
      {showText && (
        <span className={`font-semibold tracking-[-0.5px] text-primary ${dim.text}`}>Nkomo</span>
      )}
    </div>
  );
}
