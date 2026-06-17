import { useEffect, useRef, useState } from "react";

export interface SelectOption {
  value: string;
  label: string;
  hint?: string;
}

/** Dropdown custom (remplace le <select> natif) stylé aux couleurs Decathlon. */
export function Select({
  value,
  onChange,
  options,
  placeholder = "Choisir…",
  disabled = false,
  filled = false,
}: {
  value: string;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  disabled?: boolean;
  filled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 rounded-xl px-4 outline-none transition-all active:scale-[0.99] disabled:opacity-50"
        style={{
          background: "white",
          border: `2px solid ${open || filled ? "#3643BA" : "#E0E0E0"}`,
          minHeight: 52,
          fontSize: 16,
        }}
      >
        <span style={{ color: selected ? "#101010" : "#9CA3AF", fontWeight: selected ? 500 : 400 }} className="truncate">
          {selected ? selected.label : placeholder}
        </span>
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          style={{ color: "#6B7280", transform: open ? "rotate(180deg)" : "none", transition: "transform .2s", flexShrink: 0 }}
        >
          <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-2 z-50 rounded-xl overflow-hidden animate-dropdown"
          style={{ background: "white", border: "2px solid #E0E0E0", boxShadow: "0 12px 32px rgba(13,13,26,0.16)" }}
        >
          <div className="max-h-60 overflow-y-auto py-1">
            {options.length === 0 && (
              <div style={{ padding: "12px 16px", fontSize: 14, color: "#9CA3AF" }}>Aucune option</div>
            )}
            {options.map((opt) => {
              const active = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className="w-full flex items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-[#F4F5F7]"
                  style={{ background: active ? "#E8EBF8" : undefined }}
                >
                  <span style={{ fontSize: 15, fontWeight: active ? 700 : 500, color: active ? "#3643BA" : "#101010" }} className="truncate">
                    {opt.label}
                  </span>
                  <span className="flex items-center gap-2 flex-shrink-0">
                    {opt.hint && (
                      <span
                        className="rounded-full px-2 py-0.5"
                        style={{ fontSize: 11, fontWeight: 700, color: "#3643BA", background: "#E8EBF8" }}
                      >
                        {opt.hint}
                      </span>
                    )}
                    {active && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ color: "#3643BA" }}>
                        <path d="M20 6L9 17l-5-5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
