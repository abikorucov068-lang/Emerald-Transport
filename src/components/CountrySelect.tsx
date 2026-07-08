import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { countries } from '../countries.ts';

interface CountrySelectProps {
  value: string;                 // ISO alpha-2
  onChange: (iso: string) => void;
  searchPlaceholder?: string;
}

// Кастомный выпадающий список стран.
// Закрытая строка показывает только флаг + код; в списке — флаг + код + название.
export default function CountrySelect({ value, onChange, searchPlaceholder }: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Ленивая загрузка CSS с флагами (~464 КБ) — только когда компонент смонтирован,
  // а не в критическом пути первого рендера страницы.
  useEffect(() => {
    import('flag-icons/css/flag-icons.min.css');
  }, []);

  const selected = countries.find((c) => c.iso === value) ?? countries[0];

  const filtered = query.trim()
    ? countries.filter((c) => {
        const q = query.trim().toLowerCase();
        return c.name.toLowerCase().includes(q) || c.dial.includes(q) || c.iso.toLowerCase().includes(q);
      })
    : countries;

  // Закрытие по клику вне компонента
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Фокус на поиск при открытии
  useEffect(() => {
    if (open) {
      setQuery('');
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const pick = (iso: string) => {
    onChange(iso);
    setOpen(false);
  };

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-2 w-[112px] bg-soft-gray border border-dark-green/10 rounded-xl px-3 py-3 text-sm focus:border-emerald-default focus:ring-1 focus:ring-emerald-default outline-none transition-all cursor-pointer hover:border-dark-green/20"
      >
        <span className={`fi fi-${selected.iso.toLowerCase()} rounded-[2px] shrink-0`} />
        <span className="font-medium text-dark-green">{selected.dial}</span>
        <ChevronDown className={`w-4 h-4 text-dark-green/40 ml-auto transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-30 mt-2 w-[280px] max-w-[80vw] bg-white border border-dark-green/10 rounded-2xl shadow-[0_16px_50px_rgba(11,31,23,0.18)] overflow-hidden animate-fade-up">
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-dark-green/5">
            <Search className="w-4 h-4 text-dark-green/40 shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={searchPlaceholder ?? 'Search…'}
              className="w-full bg-transparent text-sm outline-none placeholder:text-dark-green/40"
            />
          </div>

          <ul role="listbox" className="max-h-64 overflow-y-auto py-1">
            {filtered.map((c) => (
              <li key={c.iso}>
                <button
                  type="button"
                  onClick={() => pick(c.iso)}
                  className={`flex items-center gap-3 w-full text-left px-3 py-2 text-sm transition-colors ${
                    c.iso === value ? 'bg-mint-white text-emerald-hover font-semibold' : 'text-dark-green hover:bg-mint-white'
                  }`}
                >
                  <span className={`fi fi-${c.iso.toLowerCase()} rounded-[2px] shrink-0`} />
                  <span className="text-dark-green/60 w-14 shrink-0">{c.dial}</span>
                  <span className="truncate">{c.name}</span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-3 py-4 text-center text-sm text-dark-green/40">—</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
