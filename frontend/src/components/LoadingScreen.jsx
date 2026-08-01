import { Stethoscope } from "lucide-react";

export default function LoadingScreen({ label = "Loading…" }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[var(--bg)]">
      <div className="relative">
        <div className="absolute inset-0 blur-xl gradient-bg opacity-30 animate-pulse-soft rounded-full" />
        <div className="relative w-20 h-20 rounded-2xl gradient-bg flex items-center justify-center animate-pulse-soft">
          <Stethoscope className="w-10 h-10 text-white" />
        </div>
      </div>
      <p className="mt-6 text-[var(--text-soft)] text-sm flex items-center gap-2">
        <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "0ms" }} />
        <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "150ms" }} />
        <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-bounce" style={{ animationDelay: "300ms" }} />
        <span className="ml-2">{label}</span>
      </p>
    </div>
  );
}
