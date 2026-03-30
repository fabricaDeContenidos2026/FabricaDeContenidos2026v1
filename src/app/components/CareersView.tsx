import { useNavigate } from "react-router";
import { GraduationCap, LogOut, ChevronRight, Users, Clock, BookOpen } from "lucide-react";
import { GlassBackground, GlassCard, FlatBadge } from "./GlassBackground";
import { LogoCUNCompact } from "./LogoCUN";

const M = "var(--font-montserrat)";
const N = "var(--font-nunito)";

export interface Career {
  id: string;
  name: string;
  shortName: string;
  description: string;
  semesters: number;
  image: string;
  gradient: string;
  glow: string;
  students: number;
  type: string;
}

export const CAREERS: Career[] = [
  {
    id: "ing-industrial",
    name: "Ingeniería Industrial",
    shortName: "IIN",
    description: "Formación integral en optimización de procesos, gestión de calidad y sistemas productivos con enfoque en innovación tecnológica.",
    semesters: 10,
    image: "https://images.unsplash.com/photo-1738918922725-d70c666ddccb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxpbmR1c3RyaWFsJTIwZW5naW5lZXJpbmclMjBmYWN0b3J5JTIwbWFjaGluZXJ5fGVufDF8fHx8MTc3NDM4NzM3N3ww&ixlib=rb-4.1.0&q=80&w=1080",
    gradient: "from-[#18345c] to-[#072240]",
    glow: "shadow-[#18345c]/10",
    students: 1240,
    type: "Pregrado",
  },
  {
    id: "diseno-grafico",
    name: "Diseño Gráfico",
    shortName: "DGR",
    description: "Programa creativo enfocado en comunicación visual, branding, diseño editorial y medios digitales interactivos.",
    semesters: 8,
    image: "https://images.unsplash.com/photo-1717078279011-b0e9ae2a3a71?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmFwaGljJTIwZGVzaWduJTIwY3JlYXRpdmUlMjBzdHVkaW8lMjBjb2xvcmZ1bHxlbnwxfHx8fDE3NzQzODczNzh8MA&ixlib=rb-4.1.0&q=80&w=1080",
    gradient: "from-[#7eba00] to-[#06793e]",
    glow: "shadow-[#7eba00]/10",
    students: 890,
    type: "Pregrado",
  },
  {
    id: "esp-paz-desarrollo",
    name: "Especialización en Paz y Desarrollo",
    shortName: "EPD",
    description: "Programa de posgrado orientado a la construcción de paz, resolución de conflictos y desarrollo comunitario sostenible.",
    semesters: 3,
    image: "https://images.unsplash.com/photo-1703783419681-e3247591ba18?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwZWFjZSUyMGRldmVsb3BtZW50JTIwY29tbXVuaXR5JTIwaGFuZHN8ZW58MXx8fHwxNzc0Mzg3Mzc4fDA&ixlib=rb-4.1.0&q=80&w=1080",
    gradient: "from-[#06793e] to-[#7eba00]",
    glow: "shadow-[#06793e]/10",
    students: 320,
    type: "Especialización",
  },
  {
    id: "diplomados-linea",
    name: "Diplomados en Línea",
    shortName: "DPL",
    description: "Formación virtual flexible con certificación institucional en áreas de gestión, tecnología y habilidades blandas.",
    semesters: 2,
    image: "https://images.unsplash.com/photo-1758612214917-81d7956c09de?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxvbmxpbmUlMjBsZWFybmluZyUyMGxhcHRvcCUyMGVkdWNhdGlvbnxlbnwxfHx8fDE3NzQzODczNzl8MA&ixlib=rb-4.1.0&q=80&w=1080",
    gradient: "from-[#7eba00] to-[#18345c]",
    glow: "shadow-[#7eba00]/10",
    students: 2100,
    type: "Diplomado",
  },
  {
    id: "medios-audiovisuales",
    name: "Medios Audiovisuales",
    shortName: "MAV",
    description: "Producción audiovisual, cinematografía, edición y postproducción con herramientas de última generación.",
    semesters: 8,
    image: "https://images.unsplash.com/photo-1631387019069-2ff599943f9a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaWxtJTIwcHJvZHVjdGlvbiUyMGNhbWVyYSUyMGF1ZGlvdmlzdWFsfGVufDF8fHx8MTc3NDM4NzM3OXww&ixlib=rb-4.1.0&q=80&w=1080",
    gradient: "from-[#072240] to-[#18345c]",
    glow: "shadow-[#072240]/10",
    students: 670,
    type: "Pregrado",
  },
];

export function CareersView() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("cun_user") || '{"name":"Estudiante"}');

  const handleLogout = () => {
    localStorage.removeItem("cun_user");
    navigate("/");
  };

  return (
    <GlassBackground variant="cun">
      {/* Top bar */}
      <div className="backdrop-blur-xl bg-white/[0.04] border-b border-[#7eba00]/[0.08]">
        <div className="container mx-auto px-4 py-4 max-w-7xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogoCUNCompact />
            <div>
              <p className="text-sm text-white" style={{ fontFamily: M, fontWeight: 600 }}>Plataforma Académica</p>
              <p className="text-xs text-white/30" style={{ fontFamily: N }}>Hola, {user.name}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 px-4 py-2 bg-white/[0.06] border border-white/[0.1] rounded-lg text-white/50 hover:text-white/80 hover:bg-white/[0.1] text-sm transition-colors">
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">Cerrar sesión</span>
          </button>
        </div>
      </div>

      <div className="container mx-auto px-4 py-10 max-w-7xl relative z-10">
        {/* Header */}
        <div className="mb-12">
          <p className="text-xs uppercase tracking-[0.3em] text-white/30 mb-3" style={{ fontFamily: M }}>Selecciona tu programa</p>
          <h1 className="text-3xl md:text-4xl text-white mb-2" style={{ fontFamily: M, fontWeight: 700 }}>
            Programas <span className="bg-gradient-to-r from-[#7eba00] via-[#06793e] to-[#18345c] bg-clip-text text-transparent">Académicos</span>
          </h1>
          <p className="text-white/40 max-w-lg" style={{ fontFamily: N }}>
            Explora los contenidos educativos organizados por carrera, semestre y materia.
          </p>
        </div>

        {/* Career grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {CAREERS.map((career) => (
            <GlassCard
              key={career.id}
              hover
              onClick={() => navigate(`/carreras/${career.id}`)}
              className={`overflow-hidden group ${career.glow}`}
            >
              {/* Image */}
              <div className="relative h-44 overflow-hidden">
                <img src={career.image} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className={`absolute inset-0 bg-gradient-to-t from-[#072240]/90 via-[#072240]/40 to-transparent`} />
                {/* Badge */}
                <div className="absolute top-3 left-3">
                  <FlatBadge color="white">{career.type}</FlatBadge>
                </div>
                {/* Short name */}
                <div className={`absolute top-3 right-3 w-10 h-10 rounded-lg bg-gradient-to-br ${career.gradient} backdrop-blur-sm border border-white/10 flex items-center justify-center shadow-lg`}>
                  <span className="text-[0.55rem] text-white" style={{ fontFamily: M, fontWeight: 700 }}>{career.shortName}</span>
                </div>
                {/* Title overlay */}
                <div className="absolute bottom-0 inset-x-0 p-4">
                  <h2 className="text-lg text-white leading-tight" style={{ fontFamily: M, fontWeight: 700 }}>{career.name}</h2>
                </div>
              </div>

              {/* Body */}
              <div className="p-4">
                <p className="text-xs text-white/40 leading-relaxed mb-4 line-clamp-2" style={{ fontFamily: N }}>{career.description}</p>

                {/* Stats */}
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1.5 text-white/30">
                    <Clock className="w-3.5 h-3.5" />
                    <span className="text-xs">{career.semesters} semestres</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-white/30">
                    <Users className="w-3.5 h-3.5" />
                    <span className="text-xs">{career.students.toLocaleString()} est.</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-white/30">
                    <BookOpen className="w-3.5 h-3.5" />
                    <span className="text-xs">Materias</span>
                  </div>
                </div>

                {/* CTA */}
                <div className="flex items-center justify-between">
                  <div className={`h-1 w-10 rounded-full bg-gradient-to-r ${career.gradient} opacity-50`} />
                  <div className="flex items-center gap-1 text-xs text-white/40 group-hover:text-[#7eba00] transition-colors">
                    <span>Explorar</span>
                    <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </GlassBackground>
  );
}