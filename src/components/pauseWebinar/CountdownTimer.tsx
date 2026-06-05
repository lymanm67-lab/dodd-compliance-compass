import { useEffect, useState } from "react";

interface CountdownTimerProps {
  targetIso: string;
  className?: string;
}

function diff(target: number) {
  const now = Date.now();
  const ms = Math.max(0, target - now);
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return { d, h, m, s };
}

export function CountdownTimer({ targetIso, className = "" }: CountdownTimerProps) {
  const target = new Date(targetIso).getTime();
  const [t, setT] = useState(() => diff(target));

  useEffect(() => {
    const id = setInterval(() => setT(diff(target)), 1000);
    return () => clearInterval(id);
  }, [target]);

  const cells = [
    { label: "Days", v: t.d },
    { label: "Hours", v: t.h },
    { label: "Min", v: t.m },
    { label: "Sec", v: t.s },
  ];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {cells.map((c) => (
        <div
          key={c.label}
          className="flex flex-col items-center justify-center min-w-[58px] rounded-lg bg-slate-900/80 border border-teal-500/40 px-2 py-2"
        >
          <span className="text-2xl font-extrabold text-teal-300 tabular-nums leading-none">
            {String(c.v).padStart(2, "0")}
          </span>
          <span className="mt-1 text-[10px] uppercase tracking-widest text-slate-400">{c.label}</span>
        </div>
      ))}
    </div>
  );
}
