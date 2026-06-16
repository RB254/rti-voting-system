import logoImg from "@/assets/rti-logo.png";

interface LogoProps {
  className?: string;
  showWordmark?: boolean;
  variant?: "light" | "dark";
}

export function Logo({ className = "", showWordmark = true, variant = "dark" }: LogoProps) {
  const text = variant === "light" ? "text-white" : "text-maroon";
  const sub = variant === "light" ? "text-white/70" : "text-charcoal/60";
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <div className="bg-white rounded-md p-1 shadow-sm shrink-0 flex items-center justify-center">
        <img src={logoImg} alt="RTI Logo" className="h-8 w-auto object-contain" />
      </div>
      {showWordmark && (
        <div className="leading-tight min-w-0">
          <div className={`font-display font-bold text-sm ${text} truncate`}>Kenya Railways</div>
          <div className={`text-[10px] uppercase tracking-widest ${sub}`}>Student Vote</div>
        </div>
      )}
    </div>
  );
}
