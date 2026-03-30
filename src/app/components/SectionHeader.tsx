import { useNavigate } from "react-router";
import { ArrowLeft, LucideIcon } from "lucide-react";

interface SectionHeaderProps {
  title: string;
  description: string;
  icon: LucideIcon;
  gradientColors: string;
  backPath?: string;
  backLabel?: string;
}

export function SectionHeader({ title, description, icon: Icon, gradientColors, backPath, backLabel }: SectionHeaderProps) {
  const navigate = useNavigate();
  const goBack = () => {
    if (backPath) {
      navigate(backPath);
    } else {
      navigate(-1);
    }
  };

  return (
    <div className="backdrop-blur-xl bg-white/[0.05] border-b border-[#7eba00]/[0.08]">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <button
          onClick={goBack}
          className="inline-flex items-center gap-2 text-white/40 hover:text-[#7eba00] mb-5 transition-colors text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{backLabel || "Volver"}</span>
        </button>

        <div className="flex items-center gap-4">
          <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${gradientColors} backdrop-blur-sm border border-white/10 flex items-center justify-center shadow-lg shadow-[#7eba00]/10`}>
            <Icon className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1
              className="text-3xl text-white"
              style={{ fontFamily: "var(--font-montserrat)" }}
            >
              {title}
            </h1>
            <p className="text-white/50 mt-0.5">{description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}