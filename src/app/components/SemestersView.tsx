import { useNavigate, useParams } from "react-router";
import { ArrowLeft, BookOpen, ChevronRight, GraduationCap, FolderOpen } from "lucide-react";
import { GlassBackground, GlassCard, FlatBadge } from "./GlassBackground";
import { CAREERS } from "./CareersView";

const M = "var(--font-montserrat)";
const N = "var(--font-nunito)";

/* ── Subject data per career per semester ── */
interface Subject {
  id: string;
  name: string;
  code: string;
  credits: number;
}

type SubjectBank = Record<string, Subject[][]>;

const SUBJECT_BANK: SubjectBank = {
  "ing-industrial": [
    [{ id: "ii-1-1", name: "Cálculo Diferencial", code: "MAT101", credits: 4 }, { id: "ii-1-2", name: "Física Mecánica", code: "FIS101", credits: 3 }, { id: "ii-1-3", name: "Introducción a la Ingeniería", code: "ING101", credits: 2 }, { id: "ii-1-4", name: "Química General", code: "QUI101", credits: 3 }, { id: "ii-1-5", name: "Comunicación Oral y Escrita", code: "HUM101", credits: 2 }],
    [{ id: "ii-2-1", name: "Cálculo Integral", code: "MAT201", credits: 4 }, { id: "ii-2-2", name: "Física de Ondas", code: "FIS201", credits: 3 }, { id: "ii-2-3", name: "Programación", code: "SIS201", credits: 3 }, { id: "ii-2-4", name: "Algebra Lineal", code: "MAT202", credits: 3 }, { id: "ii-2-5", name: "Estadística Descriptiva", code: "EST201", credits: 3 }],
    [{ id: "ii-3-1", name: "Ecuaciones Diferenciales", code: "MAT301", credits: 4 }, { id: "ii-3-2", name: "Termodinámica", code: "FIS301", credits: 3 }, { id: "ii-3-3", name: "Procesos Industriales", code: "ING301", credits: 3 }, { id: "ii-3-4", name: "Estadística Inferencial", code: "EST301", credits: 3 }],
    [{ id: "ii-4-1", name: "Investigación de Operaciones I", code: "ING401", credits: 4 }, { id: "ii-4-2", name: "Diseño de Experimentos", code: "EST401", credits: 3 }, { id: "ii-4-3", name: "Gestión de Calidad", code: "ING402", credits: 3 }, { id: "ii-4-4", name: "Contabilidad", code: "ADM401", credits: 2 }],
    [{ id: "ii-5-1", name: "Investigación de Operaciones II", code: "ING501", credits: 4 }, { id: "ii-5-2", name: "Ergonomía", code: "ING502", credits: 3 }, { id: "ii-5-3", name: "Simulación", code: "SIS501", credits: 3 }, { id: "ii-5-4", name: "Gestión Ambiental", code: "ING503", credits: 3 }],
    [{ id: "ii-6-1", name: "Logística y Cadena de Suministro", code: "ING601", credits: 4 }, { id: "ii-6-2", name: "Ingeniería Económica", code: "ADM601", credits: 3 }, { id: "ii-6-3", name: "Control de Producción", code: "ING602", credits: 3 }],
    [{ id: "ii-7-1", name: "Gestión de Proyectos", code: "ING701", credits: 4 }, { id: "ii-7-2", name: "Seguridad Industrial", code: "ING702", credits: 3 }, { id: "ii-7-3", name: "Formulación de Proyectos", code: "ING703", credits: 3 }],
    [{ id: "ii-8-1", name: "Lean Manufacturing", code: "ING801", credits: 3 }, { id: "ii-8-2", name: "Automatización", code: "SIS801", credits: 3 }, { id: "ii-8-3", name: "Ética Profesional", code: "HUM801", credits: 2 }],
    [{ id: "ii-9-1", name: "Práctica Empresarial", code: "ING901", credits: 6 }, { id: "ii-9-2", name: "Seminario de Investigación", code: "INV901", credits: 3 }],
    [{ id: "ii-10-1", name: "Trabajo de Grado", code: "ING1001", credits: 6 }, { id: "ii-10-2", name: "Emprendimiento", code: "ADM1001", credits: 3 }],
  ],
  "diseno-grafico": [
    [{ id: "dg-1-1", name: "Fundamentos del Diseño", code: "DIS101", credits: 4 }, { id: "dg-1-2", name: "Dibujo Artístico", code: "DIS102", credits: 3 }, { id: "dg-1-3", name: "Teoría del Color", code: "DIS103", credits: 3 }, { id: "dg-1-4", name: "Historia del Arte", code: "HUM101", credits: 2 }],
    [{ id: "dg-2-1", name: "Tipografía", code: "DIS201", credits: 3 }, { id: "dg-2-2", name: "Ilustración Digital", code: "DIS202", credits: 4 }, { id: "dg-2-3", name: "Fotografía", code: "DIS203", credits: 3 }, { id: "dg-2-4", name: "Semiótica", code: "COM201", credits: 2 }],
    [{ id: "dg-3-1", name: "Diseño Editorial", code: "DIS301", credits: 4 }, { id: "dg-3-2", name: "Identidad Corporativa", code: "DIS302", credits: 3 }, { id: "dg-3-3", name: "Diseño Web", code: "DIS303", credits: 3 }],
    [{ id: "dg-4-1", name: "Diseño de Empaques", code: "DIS401", credits: 3 }, { id: "dg-4-2", name: "Motion Graphics", code: "DIS402", credits: 4 }, { id: "dg-4-3", name: "UX/UI Design", code: "DIS403", credits: 3 }],
    [{ id: "dg-5-1", name: "Publicidad y Mercadeo", code: "COM501", credits: 3 }, { id: "dg-5-2", name: "Producción Audiovisual", code: "DIS501", credits: 4 }, { id: "dg-5-3", name: "Diseño 3D", code: "DIS502", credits: 3 }],
    [{ id: "dg-6-1", name: "Portafolio Profesional", code: "DIS601", credits: 3 }, { id: "dg-6-2", name: "Dirección de Arte", code: "DIS602", credits: 4 }, { id: "dg-6-3", name: "Investigación en Diseño", code: "INV601", credits: 3 }],
    [{ id: "dg-7-1", name: "Práctica Profesional", code: "DIS701", credits: 6 }, { id: "dg-7-2", name: "Gestión del Diseño", code: "ADM701", credits: 3 }],
    [{ id: "dg-8-1", name: "Proyecto de Grado", code: "DIS801", credits: 6 }, { id: "dg-8-2", name: "Emprendimiento Creativo", code: "ADM801", credits: 3 }],
  ],
  "esp-paz-desarrollo": [
    [{ id: "ep-1-1", name: "Fundamentos de Paz y Conflicto", code: "PAZ101", credits: 4 }, { id: "ep-1-2", name: "Derechos Humanos", code: "PAZ102", credits: 3 }, { id: "ep-1-3", name: "Metodología de Investigación", code: "INV101", credits: 3 }, { id: "ep-1-4", name: "Justicia Transicional", code: "PAZ103", credits: 3 }],
    [{ id: "ep-2-1", name: "Desarrollo Comunitario", code: "PAZ201", credits: 4 }, { id: "ep-2-2", name: "Mediación y Negociación", code: "PAZ202", credits: 3 }, { id: "ep-2-3", name: "Políticas Públicas", code: "PAZ203", credits: 3 }],
    [{ id: "ep-3-1", name: "Proyecto Aplicado", code: "PAZ301", credits: 6 }, { id: "ep-3-2", name: "Memoria y Reconciliación", code: "PAZ302", credits: 3 }],
  ],
  "diplomados-linea": [
    [{ id: "dl-1-1", name: "Gestión de Proyectos Digitales", code: "DIP101", credits: 3 }, { id: "dl-1-2", name: "Marketing Digital", code: "DIP102", credits: 3 }, { id: "dl-1-3", name: "Herramientas Ofimáticas Avanzadas", code: "DIP103", credits: 2 }, { id: "dl-1-4", name: "Liderazgo y Comunicación", code: "DIP104", credits: 2 }],
    [{ id: "dl-2-1", name: "Analítica de Datos", code: "DIP201", credits: 3 }, { id: "dl-2-2", name: "Comercio Electrónico", code: "DIP202", credits: 3 }, { id: "dl-2-3", name: "Proyecto Integrador", code: "DIP203", credits: 4 }],
  ],
  "medios-audiovisuales": [
    [{ id: "ma-1-1", name: "Lenguaje Audiovisual", code: "AVI101", credits: 4 }, { id: "ma-1-2", name: "Historia del Cine", code: "AVI102", credits: 3 }, { id: "ma-1-3", name: "Guionismo I", code: "AVI103", credits: 3 }, { id: "ma-1-4", name: "Fotografía Cinematográfica", code: "AVI104", credits: 3 }],
    [{ id: "ma-2-1", name: "Producción de TV", code: "AVI201", credits: 4 }, { id: "ma-2-2", name: "Edición Digital", code: "AVI202", credits: 3 }, { id: "ma-2-3", name: "Sonido y Audio", code: "AVI203", credits: 3 }],
    [{ id: "ma-3-1", name: "Dirección de Fotografía", code: "AVI301", credits: 4 }, { id: "ma-3-2", name: "Guionismo II", code: "AVI302", credits: 3 }, { id: "ma-3-3", name: "Postproducción", code: "AVI303", credits: 3 }],
    [{ id: "ma-4-1", name: "Documental", code: "AVI401", credits: 4 }, { id: "ma-4-2", name: "Animación 2D/3D", code: "AVI402", credits: 3 }, { id: "ma-4-3", name: "Producción Musical", code: "AVI403", credits: 3 }],
    [{ id: "ma-5-1", name: "Dirección de Cine", code: "AVI501", credits: 4 }, { id: "ma-5-2", name: "Efectos Visuales (VFX)", code: "AVI502", credits: 3 }, { id: "ma-5-3", name: "Transmedia", code: "AVI503", credits: 3 }],
    [{ id: "ma-6-1", name: "Producción Ejecutiva", code: "AVI601", credits: 3 }, { id: "ma-6-2", name: "Distribución y Festivales", code: "AVI602", credits: 3 }, { id: "ma-6-3", name: "Investigación Audiovisual", code: "INV601", credits: 3 }],
    [{ id: "ma-7-1", name: "Práctica Profesional", code: "AVI701", credits: 6 }, { id: "ma-7-2", name: "Portafolio Audiovisual", code: "AVI702", credits: 3 }],
    [{ id: "ma-8-1", name: "Proyecto de Grado", code: "AVI801", credits: 6 }, { id: "ma-8-2", name: "Emprendimiento Audiovisual", code: "ADM801", credits: 3 }],
  ],
};

export { SUBJECT_BANK };
export type { Subject };

export function SemestersView() {
  const navigate = useNavigate();
  const { careerId } = useParams();
  const career = CAREERS.find((c) => c.id === careerId);

  if (!career) {
    return (
      <GlassBackground variant="neutral">
        <div className="min-h-screen flex items-center justify-center">
          <GlassCard className="p-10 text-center">
            <p className="text-white/60 text-lg">Carrera no encontrada</p>
            <button onClick={() => navigate("/carreras")} className="mt-4 text-blue-400 text-sm hover:underline">Volver</button>
          </GlassCard>
        </div>
      </GlassBackground>
    );
  }

  const semesters = SUBJECT_BANK[career.id] || [];

  return (
    <GlassBackground variant="cun">
      {/* Header */}
      <div className="backdrop-blur-xl bg-white/[0.04] border-b border-[#7eba00]/[0.08]">
        <div className="container mx-auto px-4 py-5 max-w-7xl">
          <button onClick={() => navigate("/carreras")} className="flex items-center gap-2 text-white/40 hover:text-[#7eba00] text-sm mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a carreras</span>
          </button>
          <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${career.gradient} backdrop-blur-sm border border-white/10 flex items-center justify-center shadow-lg`}>
              <span className="text-xs text-white" style={{ fontFamily: M, fontWeight: 700 }}>{career.shortName}</span>
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl text-white" style={{ fontFamily: M, fontWeight: 700 }}>{career.name}</h1>
              <p className="text-white/40 text-sm mt-0.5" style={{ fontFamily: N }}>{career.semesters} semestres · {career.type}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {semesters.map((subjects, i) => (
            <GlassCard key={i} hover onClick={() => navigate(`/carreras/${careerId}/semestre/${i + 1}`)} className="p-5 group">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${career.gradient} backdrop-blur-sm border border-white/10 flex items-center justify-center shadow-lg`}>
                    <span className="text-lg text-white" style={{ fontFamily: M, fontWeight: 700 }}>{i + 1}</span>
                  </div>
                  <div>
                    <h3 className="text-base text-white" style={{ fontFamily: M, fontWeight: 600 }}>Semestre {i + 1}</h3>
                    <p className="text-xs text-white/30" style={{ fontFamily: N }}>{subjects.length} materias</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-[#7eba00] group-hover:translate-x-0.5 transition-all" />
              </div>

              {/* Mini subject list */}
              <div className="space-y-1.5">
                {subjects.slice(0, 4).map((s) => (
                  <div key={s.id} className="flex items-center gap-2 text-xs text-white/40">
                    <BookOpen className="w-3 h-3 flex-shrink-0" />
                    <span className="truncate">{s.name}</span>
                    <span className="ml-auto text-white/20 flex-shrink-0">{s.credits}cr</span>
                  </div>
                ))}
                {subjects.length > 4 && (
                  <p className="text-[0.65rem] text-white/20 pl-5">+{subjects.length - 4} más</p>
                )}
              </div>

              <div className={`mt-4 h-0.5 rounded-full bg-gradient-to-r ${career.gradient} opacity-20`} />
            </GlassCard>
          ))}
        </div>
      </div>
    </GlassBackground>
  );
}