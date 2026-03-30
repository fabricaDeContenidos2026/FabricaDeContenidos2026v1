import { useNavigate, useParams } from "react-router";
import { ArrowLeft, BookOpen, FileText, BookMarked, FolderOpen, ChevronRight } from "lucide-react";
import { GlassBackground, GlassCard, FlatBadge } from "./GlassBackground";
import { CAREERS } from "./CareersView";
import { SUBJECT_BANK } from "./SemestersView";

const M = "var(--font-montserrat)";
const N = "var(--font-nunito)";

export function SubjectsView() {
  const navigate = useNavigate();
  const { careerId, semesterId } = useParams();
  const career = CAREERS.find((c) => c.id === careerId);
  const semIdx = parseInt(semesterId || "1", 10) - 1;
  const subjects = SUBJECT_BANK[careerId || ""]?.[semIdx] || [];

  if (!career) {
    return (
      <GlassBackground variant="neutral">
        <div className="min-h-screen flex items-center justify-center">
          <GlassCard className="p-10 text-center">
            <p className="text-white/60 text-lg">No encontrado</p>
            <button onClick={() => navigate("/carreras")} className="mt-4 text-blue-400 text-sm hover:underline">Volver</button>
          </GlassCard>
        </div>
      </GlassBackground>
    );
  }

  const contentSections = [
    { key: "revista", label: "Revista", icon: BookOpen, desc: "Maquetación editorial", gradient: "from-[#18345c] to-[#072240]" },
    { key: "fichas", label: "Fichas Didácticas", icon: FileText, desc: "Tarjetas educativas", gradient: "from-[#7eba00] to-[#06793e]" },
    { key: "glosario", label: "Trivias", icon: BookMarked, desc: "Parciales temáticos", gradient: "from-[#06793e] to-[#7eba00]" },
    { key: "documentos", label: "Recursos", icon: FolderOpen, desc: "Recursos gráficos", gradient: "from-[#7eba00] to-[#18345c]" },
  ];

  return (
    <GlassBackground variant="cun">
      {/* Header */}
      <div className="backdrop-blur-xl bg-white/[0.04] border-b border-[#7eba00]/[0.08]">
        <div className="container mx-auto px-4 py-5 max-w-7xl">
          <button onClick={() => navigate(`/carreras/${careerId}`)} className="flex items-center gap-2 text-white/40 hover:text-[#7eba00] text-sm mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a semestres</span>
          </button>
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${career.gradient} backdrop-blur-sm border border-white/10 flex items-center justify-center shadow-lg`}>
              <span className="text-lg text-white" style={{ fontFamily: M, fontWeight: 700 }}>{semIdx + 1}</span>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl text-white" style={{ fontFamily: M, fontWeight: 700 }}>Semestre {semIdx + 1}</h1>
              <p className="text-white/40 text-sm mt-0.5" style={{ fontFamily: N }}>{career.name} · {subjects.length} materias</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        {/* Subject cards */}
        <div className="space-y-5">
          {subjects.map((subject) => (
            <GlassCard key={subject.id} className="overflow-hidden">
              {/* Subject header */}
              <div className="p-5 pb-3">
                <div className="flex items-start justify-between mb-1">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${career.gradient} backdrop-blur-sm border border-white/10 flex items-center justify-center flex-shrink-0 shadow-md`}>
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 className="text-lg text-white" style={{ fontFamily: M, fontWeight: 600 }}>{subject.name}</h2>
                      <div className="flex items-center gap-2 mt-0.5">
                        <FlatBadge color="blue">{subject.code}</FlatBadge>
                        <span className="text-xs text-white/25">{subject.credits} créditos</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Content sections grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/[0.04] border-t border-white/[0.06]">
                {contentSections.map((section) => {
                  const Icon = section.icon;
                  return (
                    <button
                      key={section.key}
                      onClick={() => navigate(`/carreras/${careerId}/semestre/${semesterId}/materia/${subject.id}/${section.key}`)}
                      className="flex flex-col items-center gap-2 py-5 px-3 hover:bg-white/[0.06] transition-colors group"
                    >
                      <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${section.gradient} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-xs text-white/60 group-hover:text-white/90 transition-colors text-center" style={{ fontFamily: M }}>{section.label}</span>
                      <span className="text-[0.6rem] text-white/25 hidden sm:block">{section.desc}</span>
                    </button>
                  );
                })}
              </div>
            </GlassCard>
          ))}
        </div>

        {subjects.length === 0 && (
          <div className="text-center py-20">
            <BookOpen className="w-16 h-16 text-white/10 mx-auto mb-4" />
            <h3 className="text-xl text-white/40">No hay materias registradas</h3>
          </div>
        )}
      </div>
    </GlassBackground>
  );
}