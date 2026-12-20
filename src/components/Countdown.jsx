import { useEffect, useState } from "react";

const pad = (n) => String(n).padStart(2, "0");
const BOX = "bg-black/30 px-2 py-0.5 rounded";

// Kept separate so its once-a-second update does not re-render the whole home page.
export default function Countdown() {
  const [seconds, setSeconds] = useState(4 * 3600 + 30 * 60 + 15);

  useEffect(() => {
    const timer = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 8 * 3600)), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="flex items-center gap-1 font-mono text-xs font-bold">
      <span className={BOX}>{pad(Math.floor(seconds / 3600))}h</span>
      <span>:</span>
      <span className={BOX}>{pad(Math.floor(seconds / 60) % 60)}m</span>
      <span>:</span>
      <span className={`${BOX} text-amber-300`}>{pad(seconds % 60)}s</span>
    </div>
  );
}
