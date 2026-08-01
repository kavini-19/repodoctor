import { useEffect, useState } from "react";
import { scoreColor, scoreLabel } from "../services/utils";

export default function HealthGauge({ score = 0, size = 200 }) {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    const target = Math.max(0, Math.min(100, score));
    let raf;
    const start = performance.now();
    const dur = 1200;
    const from = 0;
    const animate = (now) => {
      const t = Math.min(1, (now - start) / dur);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayScore(Math.round(from + (target - from) * eased));
      if (t < 1) raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const radius = (size - 24) / 2;
  const circumference = Math.PI * radius; // Half-circle
  const offset = circumference * (1 - displayScore / 100);
  const stroke = 12;

  return (
    <div
      className="relative flex flex-col items-center"
      style={{ width: size, height: size / 2 + 50 }}
    >
      <svg
        width={size}
        height={size / 2 + 12}
        viewBox={`0 0 ${size} ${size / 2 + 12}`}
        className="overflow-visible"
      >
        <defs>
          <linearGradient id="gauge-grad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="40%" stopColor="#f97316" />
            <stop offset="70%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        <path
          d={`M ${stroke / 2 + 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2 - 2} ${size / 2}`}
          fill="none"
          stroke="var(--bg-soft)"
          strokeWidth={stroke}
          strokeLinecap="round"
        />
        <path
          d={`M ${stroke / 2 + 2} ${size / 2} A ${radius} ${radius} 0 0 1 ${size - stroke / 2 - 2} ${size / 2}`}
          fill="none"
          stroke="url(#gauge-grad)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 0.2s linear" }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center">
        <div className={`text-5xl font-bold ${scoreColor(displayScore)}`}>
          {displayScore}
          <span className="text-2xl text-[var(--text-muted)] font-normal">/100</span>
        </div>
        <div className={`text-sm font-medium ${scoreColor(displayScore)}`}>
          {scoreLabel(displayScore)}
        </div>
      </div>
    </div>
  );
}
