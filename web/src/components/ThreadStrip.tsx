import Image from "next/image";

export function ThreadStrip<T extends { id: string; name: string; avatarUrl: string }>({
  items,
  activeId,
  onSelect,
}: {
  items: T[];
  activeId: string;
  onSelect: (item: T) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto border-b border-[#EEF2EE] bg-white px-3.5 py-2.5">
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className={`flex shrink-0 items-center gap-2 rounded-[20px] border px-3 py-1.5 ${
              active ? "border-primary bg-primary" : "border-[#E5ECE7] bg-[#F4F7F5]"
            }`}
          >
            <Image src={item.avatarUrl} alt={item.name} width={22} height={22} className="h-[22px] w-[22px] rounded-full object-cover" />
            <span className={`whitespace-nowrap text-xs font-semibold ${active ? "text-white" : "text-text-primary"}`}>{item.name}</span>
          </button>
        );
      })}
    </div>
  );
}
