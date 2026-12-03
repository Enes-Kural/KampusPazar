'use client';
import { useEffect, useRef, useState } from 'react';

type Item = { id: number; name: string; code?: string; unit_name?: string };

export default function Autocomplete({
  kind,
  name,
  placeholder,
  unit,
  dept,
  onPick,
  required,
}: {
  kind: 'unit' | 'dept' | 'course' | 'instructor';
  name: string;
  placeholder: string;
  unit?: number | null;
  dept?: number | null;
  onPick?: (id: number | null) => void;
  required?: boolean;
}) {
  const [text, setText] = useState('');
  const [items, setItems] = useState<Item[]>([]);
  const [id, setId] = useState<number | ''>('');
  const [open, setOpen] = useState(false);
  const cache = useRef(new Map<string, Item[]>());

  // Üst filtre (unit/dept) değiştiğinde alt seçimi sıfırla
  useEffect(() => {
    if ((kind === 'dept' && unit !== undefined) || (kind === 'course' && (dept !== undefined || unit !== undefined))) {
      setId('');
      setText('');
      setItems([]);
      onPick?.(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unit, dept]);

  useEffect(() => {
    if (!open || id) return;
    const key = `${kind}|${unit ?? ''}|${dept ?? ''}|${text}`;
    const hit = cache.current.get(key);
    if (hit) {
      setItems(hit);
      return;
    }
    const t = setTimeout(async () => {
      const p = new URLSearchParams({ kind, q: text });
      if (unit) p.set('unit', String(unit));
      if (dept) p.set('dept', String(dept));
      const r = await fetch(`/api/catalog?${p}`)
        .then((x) => x.json())
        .catch(() => ({ items: [] }));
      cache.current.set(key, r.items ?? []);
      setItems(r.items ?? []);
    }, 200);
    return () => clearTimeout(t);
  }, [text, kind, unit, dept, open, id]);

  return (
    <div className="relative">
      <input type="hidden" name={name} value={id} required={required} />
      <div className="relative">
        <input
          value={text}
          placeholder={placeholder}
          autoComplete="off"
          onChange={(e) => {
            setText(e.target.value);
            setId('');
            setOpen(true);
            onPick?.(null);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 160)}
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 pr-8 text-sm outline-none focus:border-slate-900"
        />
        {text && (
          <button
            type="button"
            onClick={() => {
              setText('');
              setId('');
              onPick?.(null);
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-700"
            aria-label="Temizle"
          >
            ✕
          </button>
        )}
      </div>

      {open && items.length > 0 && (
        <ul className="absolute z-20 mt-1 max-h-60 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white text-sm shadow-lg">
          {items.map((it) => (
            <li key={it.id}>
              <button
                type="button"
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-left hover:bg-slate-50"
                onMouseDown={(e) => {
                  e.preventDefault();
                  setId(it.id);
                  setText(it.code ? `${it.code} — ${it.name}` : it.name);
                  setOpen(false);
                  onPick?.(it.id);
                }}
              >
                <span className="font-medium text-slate-800">
                  {it.code ? `${it.code} — ${it.name}` : it.name}
                </span>
                {it.unit_name && (
                  <span className="ml-2 shrink-0 text-[11px] text-slate-400">{it.unit_name}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
