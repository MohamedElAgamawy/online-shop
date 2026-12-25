import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

/** State that is still there after a reload. It stays in this browser. */
export function useStored<T>(key: string, first: T) {
  const [value, set] = useState<T>(() => { try { const s = localStorage.getItem(key); return s ? (JSON.parse(s) as T) : first; } catch { return first; } });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private window: it just isn't kept. */ } }, [key, value]);
  return [value, set] as const;
}
/** A native dialog: Escape, focus and the backdrop come with the browser. */
export function Sheet({ title, onClose, children, className = "" }: { title: string; onClose: () => void; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => { const d = ref.current!; if (!d.open) d.showModal(); return () => d.close(); }, []);
  return (
    <dialog ref={ref} className={`sheet ${className}`} aria-label={title} onCancel={e => { e.preventDefault(); onClose(); }} onClick={e => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet-in"><header><h2>{title}</h2><button type="button" className="icon" aria-label="Close" onClick={onClose}><Icon name="close" /></button></header>{children}</div>
    </dialog>
  );
}
const PATHS = {
  close: "M6 6l12 12M18 6L6 18", search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM16.5 16.5L21 21", mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3",
  scan: "M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M4 12h16", bag: "M5 8h14l1 12H4zM9 8V6a3 3 0 0 1 6 0v2", pin: "M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.800 7 11 7 11zM12 7.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z",
  back: "M15 5l-7 7 7 7", swap: "M7 4v16M7 4L3.500 7.500M7 4l3.500 3.500M17 20V4M17 20l-3.500-3.500M17 20l3.500-3.500", plus: "M12 5v14M5 12h14", minus: "M5 12h14", check: "M5 13l4.500 4.500L19 7", bin: "M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13", list: "M4 6h16M4 12h16M4 18h10",
  print: "M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z", user: "M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20c1-4 4-5.500 8-5.500s7 1.500 8 5.500",
} as const;
export const Icon = ({ name }: { name: keyof typeof PATHS }) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={PATHS[name]} /></svg>;
export const AllProjects = () => <a className="all" href="https://mohamedelagamawy.github.io/"><Icon name="back" />All projects</a>;
export const money = (n: number) => `EGP ${n.toLocaleString("en-US")}`;
