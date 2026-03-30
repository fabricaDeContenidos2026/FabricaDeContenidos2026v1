
/**
 * Shared glassmorphism background with animated gradient blobs and noise texture.
 * Wrap any page content with this component.
 */
export function GlassBackground({
  children,
  variant = "cun",
}: {
  children: React.ReactNode;
  variant?: "cun" | "green" | "blue" | "neutral";
}) {
  const gradients: Record<string, string[]> = {
    cun: ["#7eba00", "#06793e", "#18345c"],
    green: ["#7eba00", "#06793e", "#14b8a6"],
    blue: ["#072240", "#18345c", "#06b6d4"],
    neutral: ["#18345c", "#06793e", "#7eba00"],
  };

  // FIX: Si 'variant' no coincide con nada, usamos 'cun' por defecto para evitar que colors sea undefined
  const colors = gradients[variant] || gradients["cun"];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated gradient background */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-[#072240]" />

        {/* Blobs - Usamos ?. por seguridad extra */}
        <div
          className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full opacity-30 blur-[120px] animate-pulse"
          style={{ background: colors?.[0], animationDuration: "8s" }}
        />
        <div
          className="absolute top-1/3 right-0 w-[400px] h-[400px] rounded-full opacity-20 blur-[100px] animate-pulse"
          style={{ background: colors?.[1], animationDuration: "12s" }}
        />
        <div
          className="absolute -bottom-20 left-1/3 w-[450px] h-[450px] rounded-full opacity-25 blur-[110px] animate-pulse"
          style={{ background: colors?.[2], animationDuration: "10s" }}
        />

        {/* Noise texture overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' opacity='1'/%3E%3C/svg%3E")`,
          }}
        />

        {/* Subtle grid */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(126,186,0,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(126,186,0,.1) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
      </div>

      {children}
    </div>
  );
}

/** Reusable glass card */
export function GlassCard({
  children,
  className = "",
  hover = false,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}) {
  return (
    <div
      onClick={onClick}
      className={`
        backdrop-blur-xl bg-white/[0.07] border border-[#7eba00]/[0.15] rounded-2xl
        shadow-[0_8px_32px_rgba(7,34,64,0.4)]
        ${hover ? "cursor-pointer hover:bg-white/[0.12] hover:border-[#7eba00]/[0.3] hover:shadow-[0_8px_40px_rgba(126,186,0,0.2)] hover:-translate-y-1 transition-all duration-300" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
}

/** Flat badge / chip */
export function FlatBadge({
  children,
  color = "white",
}: {
  children: React.ReactNode;
  color?: "white" | "blue" | "green" | "purple" | "orange" | "red";
}) {
  const colors: Record<string, string> = {
    white: "bg-white/10 text-white/80",
    blue: "bg-[#18345c]/30 text-[#18345c] border border-[#18345c]/20",
    green: "bg-[#7eba00]/30 text-[#7eba00] border border-[#7eba00]/20",
    purple: "bg-purple-500/20 text-purple-300 border border-purple-500/20",
    orange: "bg-orange-500/20 text-orange-300 border border-orange-500/20",
    red: "bg-red-500/20 text-red-300 border border-red-500/20",
  };
  return (
    <span className={`inline-flex items-center backdrop-blur-sm px-2.5 py-0.5 rounded-full text-xs ${colors[color] || colors.white}`}>
      {children}
    </span>
  );
}

/** Glass Icon Container - for highlighted glassmorphism icons */
export function GlassIcon({
  children,
  variant = "primary",
  size = "md",
  className = "",
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "accent" | "neutral";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const variants = {
    primary: "bg-[#7eba00]/20 backdrop-blur-sm border border-[#7eba00]/30 shadow-lg shadow-[#7eba00]/10",
    secondary: "bg-[#18345c]/20 backdrop-blur-sm border border-[#18345c]/30 shadow-lg shadow-[#18345c]/10",
    accent: "bg-[#06793e]/20 backdrop-blur-sm border border-[#06793e]/30 shadow-lg shadow-[#06793e]/10",
    neutral: "bg-white/10 backdrop-blur-sm border border-white/20 shadow-lg shadow-white/5",
  };

  const sizes = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-12 h-12",
  };

  // Usamos un fallback para el variant también
  const selectedVariant = variants[variant] || variants.primary;
  const selectedSize = sizes[size] || sizes.md;

  return (
    <div className={`${selectedSize} rounded-lg ${selectedVariant} flex items-center justify-center ${className}`}>
      {children}
    </div>
  );
}