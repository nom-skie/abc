import { useEffect, useId, useRef, useState } from "react";
import { X } from "lucide-react";
import Input from "./Input";

const MAX_SHOWN = 50;

const textOf = (o) => (o.hint ? `${o.label} · ${o.hint}` : o.label);

export default function SearchSelect({
  value,
  onChange,
  options,
  placeholder = "Search...",
  required = false,
  emptyMessage = "No matches found",
  ariaLabel,
}) {
  const listId = useId();
  const listRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const selected = options.find((o) => String(o.value) === String(value));

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = options.filter((o) => {
    const text = textOf(o).toLowerCase();
    return words.every((w) => text.includes(w));
  });
  const shown = matches.slice(0, MAX_SHOWN);

  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView?.({ block: "nearest" });
  }, [active, open]);

  const openList = () => {
    setOpen(true);
    setQuery("");
    const index = options.findIndex((o) => String(o.value) === String(value));
    setActive(index >= 0 && index < MAX_SHOWN ? index : 0);
  };

  const choose = (option) => {
    onChange(String(option.value));
    setOpen(false);
    setQuery("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) return openList();
      setActive((i) => Math.min(i + 1, shown.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && open) {
      e.preventDefault();
      if (shown[active]) choose(shown[active]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setQuery("");
    }
  };

  return (
    <div className="relative">
      <Input
        role="combobox"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        className="pr-10"
        value={open ? query : selected ? textOf(selected) : ""}
        placeholder={open && selected ? textOf(selected) : placeholder}
        onFocus={openList}
        onClick={() => !open && openList()}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          setOpen(false);
          setQuery("");
        }}
      />

      {selected && (
        <button
          type="button"
          aria-label="Clear selection"
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => {
            e.preventDefault();
            onChange("");
            setQuery("");
          }}
          className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
        >
          <X size={18} />
        </button>
      )}

      <input
        tabIndex={-1}
        aria-hidden="true"
        required={required}
        value={value ?? ""}
        onChange={() => {}}
        className="pointer-events-none absolute bottom-0 left-0 h-px w-full opacity-0"
      />

      {open && (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          className="absolute z-20 mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white p-1 shadow-lg"
        >
          {shown.length === 0 ? (
            <p className="px-3 py-2 text-sm text-slate-400">{emptyMessage}</p>
          ) : (
            shown.map((o, i) => (
              <div
                key={o.value}
                role="option"
                aria-selected={String(o.value) === String(value)}
                onMouseDown={(e) => e.preventDefault()} 
                onClick={(e) => {
                  e.preventDefault();
                  choose(o);
                }}
                onMouseEnter={() => setActive(i)}
                className={`cursor-pointer rounded-lg px-3 py-2 ${i === active ? "bg-blue-50" : ""}`}
              >
                <p className="text-sm font-semibold text-slate-800">
                  {o.label}
                </p>
                {o.hint && <p className="text-xs text-slate-500">{o.hint}</p>}
              </div>
            ))
          )}
          {matches.length > MAX_SHOWN && (
            <p className="px-3 py-2 text-xs text-slate-400">
              Showing the first {MAX_SHOWN} of {matches.length}. Keep typing to
              narrow the list.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
