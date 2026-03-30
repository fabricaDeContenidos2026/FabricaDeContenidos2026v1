/**
 * Logo CUN estilizado como componente
 * Utiliza los colores corporativos y efecto glassmorphism
 */

interface LogoCUNProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}

export function LogoCUN({ size = "md", className = "" }: LogoCUNProps) {
  const sizeClasses = {
    sm: "text-2xl h-10 px-4",
    md: "text-4xl h-16 px-6",
    lg: "text-5xl h-20 px-8",
    xl: "text-6xl h-24 px-10",
  };

  return (
    <div
      className={`${sizeClasses[size]} ${className} inline-flex items-center justify-center relative`}
    >
      {/* Fondo glassmorphism con gradiente CUN */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#06793e] via-[#7eba00] to-[#072240] rounded-xl opacity-90 blur-sm"></div>
      <div className="absolute inset-0 bg-gradient-to-br from-[#06793e]/80 via-[#7eba00]/70 to-[#18345c]/80 rounded-xl backdrop-blur-md"></div>
      
      {/* Borde brillante */}
      <div className="absolute inset-0 rounded-xl border-2 border-white/30"></div>
      
      {/* Texto CUN */}
      <span
        className="relative font-bold tracking-wider text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]"
        style={{
          fontFamily: "var(--font-montserrat), sans-serif",
          textShadow: "0 0 20px rgba(126,186,0,0.5), 0 0 40px rgba(6,121,62,0.3)",
        }}
      >
        CUN
      </span>
      
      {/* Shine effect */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent rounded-xl pointer-events-none"></div>
    </div>
  );
}

/**
 * Versión compacta del logo para barras de navegación
 */
export function LogoCUNCompact({ className = "" }: { className?: string }) {
  return (
    <div className={`inline-flex items-center gap-2 ${className}`}>
      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#06793e] to-[#7eba00] flex items-center justify-center border border-white/30 backdrop-blur-sm shadow-lg">
        <span className="text-white font-bold text-lg" style={{ fontFamily: "var(--font-montserrat)" }}>
          C
        </span>
      </div>
      <span className="text-xl font-bold bg-gradient-to-r from-[#06793e] to-[#7eba00] bg-clip-text text-transparent" style={{ fontFamily: "var(--font-montserrat)" }}>
        CUN
      </span>
    </div>
  );
}
