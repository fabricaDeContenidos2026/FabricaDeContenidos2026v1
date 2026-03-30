import { useState } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff, Lock, User, LogIn } from "lucide-react";
import { GlassBackground, GlassCard } from "./GlassBackground";
import { LogoCUN } from "./LogoCUN";

const M = "var(--font-montserrat)";
const N = "var(--font-nunito)";

export function LoginView() {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password.trim()) {
      setError("Por favor completa todos los campos");
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 1200));

    // Simulated auth — any credentials work
    localStorage.setItem("cun_user", JSON.stringify({ name: username, loggedIn: true }));
    setLoading(false);
    navigate("/carreras");
  };

  return (
    <GlassBackground variant="cun">
      <div className="min-h-screen flex items-center justify-center px-4 relative z-10">
        <div className="w-full max-w-md">
          {/* Logo / Header */}
          <div className="text-center mb-10">
            <div className="flex justify-center mb-6">
              <LogoCUN size="lg" />
            </div>
            <h1 className="text-3xl text-white mb-2" style={{ fontFamily: M, fontWeight: 700 }}>
              Bienvenido
            </h1>
            <p className="text-white/40" style={{ fontFamily: N }}>
              Sistema de Gestión de Contenidos Educativos
            </p>
          </div>

          {/* Login Card */}
          <GlassCard className="p-8">
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Username */}
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-2" style={{ fontFamily: M }}>
                  Usuario
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-[#7eba00]/20 backdrop-blur-sm border border-[#7eba00]/30 flex items-center justify-center">
                    <User className="w-4 h-4 text-[#7eba00]" />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Ingresa tu usuario"
                    className="w-full pl-16 pr-4 py-3.5 bg-white/[0.06] border border-white/[0.1] rounded-xl text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-[#7eba00]/50 focus:border-[#7eba00]/30 transition-all"
                    style={{ fontFamily: N }}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-xs text-white/40 uppercase tracking-widest mb-2" style={{ fontFamily: M }}>
                  Contraseña
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg bg-[#06793e]/20 backdrop-blur-sm border border-[#06793e]/30 flex items-center justify-center">
                    <Lock className="w-4 h-4 text-[#06793e]" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingresa tu contraseña"
                    className="w-full pl-16 pr-12 py-3.5 bg-white/[0.06] border border-white/[0.1] rounded-xl text-white placeholder:text-white/20 focus:outline-none focus:ring-2 focus:ring-[#7eba00]/50 focus:border-[#7eba00]/30 transition-all"
                    style={{ fontFamily: N }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/25 hover:text-[#7eba00] transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2.5 text-red-300 text-sm" style={{ fontFamily: N }}>
                  {error}
                </div>
              )}

              {/* Remember + Forgot */}
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <div className="w-4 h-4 rounded bg-white/[0.08] border border-white/[0.15] flex items-center justify-center">
                    <div className="w-2 h-2 rounded-sm bg-[#7eba00] opacity-0" />
                  </div>
                  <span className="text-xs text-white/40" style={{ fontFamily: N }}>Recordarme</span>
                </label>
                <button type="button" className="text-xs text-[#7eba00]/70 hover:text-[#7eba00] transition-colors" style={{ fontFamily: N }}>
                  ¿Olvidaste tu contraseña?
                </button>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-[#7eba00] to-[#06793e] text-white rounded-xl hover:from-[#8fd000] hover:to-[#07944a] transition-all disabled:opacity-50 shadow-lg shadow-[#7eba00]/20"
                style={{ fontFamily: M, fontWeight: 600 }}
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <LogIn className="w-4.5 h-4.5" />
                    Iniciar Sesión
                  </>
                )}
              </button>
            </form>

            {/* Footer */}
            <div className="mt-6 pt-5 border-t border-white/[0.06] text-center">
              <p className="text-xs text-white/25" style={{ fontFamily: N }}>
                Corporación Unificada Nacional de Educación Superior
              </p>
            </div>
          </GlassCard>

          <p className="text-center text-xs text-white/15 mt-6" style={{ fontFamily: N }}>
            Plataforma académica · Versión 2.0 · 2026
          </p>
        </div>
      </div>
    </GlassBackground>
  );
}