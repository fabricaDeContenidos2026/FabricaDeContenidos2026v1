import { useState } from "react";
import { FileText, Upload, X, RotateCcw, Sparkles, BookOpen } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { FileUploader } from "./FileUploader";
import { GlassBackground, GlassCard, FlatBadge } from "./GlassBackground";
import { parseDocx, generateFlashcards, type Flashcard } from "./docxParser";

const M = "var(--font-montserrat)";
const N = "var(--font-nunito)";

/* ── CUN Color Palette ── */
const CARD_COLORS = [
  { gradient: "from-[#7eba00] to-[#06793e]", solid: "#7eba00", badge: "green", glow: "rgba(126,186,0,0.3)" },
  { gradient: "from-[#18345c] to-[#072240]", solid: "#18345c", badge: "blue", glow: "rgba(24,52,92,0.3)" },
  { gradient: "from-[#06793e] to-[#7eba00]", solid: "#06793e", badge: "green", glow: "rgba(6,121,62,0.3)" },
  { gradient: "from-[#072240] to-[#18345c]", solid: "#072240", badge: "blue", glow: "rgba(7,34,64,0.3)" },
  { gradient: "from-[#8a8c8b] to-[#072240]", solid: "#8a8c8b", badge: "gray", glow: "rgba(138,140,139,0.3)" },
];

/* ── Flip Card Component ── */
function FlipCard({ flashcard, colorIndex }: { flashcard: Flashcard; colorIndex: number }) {
  const [flipped, setFlipped] = useState(false);
  const color = CARD_COLORS[colorIndex % CARD_COLORS.length];
  const cardNumber = parseInt(flashcard.id.replace("fc-", "")) + 1;

  return (
    <div
      className="cursor-pointer select-none"
      style={{ perspective: 1200 }}
      onClick={() => setFlipped(!flipped)}
    >
      <div
        className="relative w-full aspect-[3/4]"
        style={{
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          transitionDuration: "700ms",
          transitionTimingFunction: "cubic-bezier(0.4, 0, 0.2, 1)",
          transitionProperty: "transform",
        }}
      >
        {/* ═══ FRONT (Question) ═══ */}
        <div
          className="absolute inset-0 rounded-2xl overflow-hidden backdrop-blur-xl border border-white/20"
          style={{
            backfaceVisibility: "hidden",
            background: `linear-gradient(135deg, rgba(255,255,255,0.08), rgba(255,255,255,0.03))`,
            boxShadow: `0 8px 40px ${color.glow}, 0 2px 8px rgba(0,0,0,0.2)`,
          }}
        >
          <div className="w-full h-full p-6 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div
                className="backdrop-blur-xl border border-white/20 rounded-full flex items-center justify-center"
                style={{
                  width: 36,
                  height: 36,
                  background: `linear-gradient(135deg, ${color.solid}40, ${color.solid}20)`,
                }}
              >
                <span className="text-xs text-white" style={{ fontFamily: M, fontWeight: 700 }}>{cardNumber}</span>
              </div>
              <div
                className="px-3 py-1 rounded-full backdrop-blur-xl border border-white/20 text-xs text-white/70"
                style={{ background: "rgba(0,0,0,0.3)", fontFamily: N }}
              >
                {flashcard.topic}
              </div>
            </div>

            {/* Question Content */}
            <div className="flex-1 flex flex-col items-center justify-center">
              <div
                className="w-16 h-16 rounded-2xl backdrop-blur-xl border border-white/20 flex items-center justify-center mb-4"
                style={{ background: `linear-gradient(135deg, ${color.solid}25, ${color.solid}10)` }}
              >
                <BookOpen className="w-8 h-8 text-white/80" />
              </div>
              <div className="text-center space-y-3">
                <p className="text-sm text-white/90 whitespace-pre-wrap leading-relaxed" style={{ fontFamily: N }}>
                  {flashcard.front}
                </p>
              </div>
            </div>

            {/* Footer hint */}
            <div className="mt-auto pt-4 border-t border-white/10">
              <div className="flex items-center justify-center gap-2 text-white/40 text-xs">
                <RotateCcw className="w-3.5 h-3.5" />
                <span style={{ fontFamily: N }}>Toca para ver la respuesta</span>
              </div>
            </div>
          </div>
        </div>

        {/* ═══ BACK (Answer) ═══ */}
        <div
          className="absolute inset-0 rounded-2xl overflow-hidden backdrop-blur-xl border border-white/20"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
            background: `linear-gradient(135deg, ${color.solid}20, ${color.solid}10)`,
            boxShadow: `0 8px 40px ${color.glow}, 0 2px 8px rgba(0,0,0,0.2)`,
          }}
        >
          <div className="w-full h-full p-6 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div
                className="backdrop-blur-xl border border-white/20 rounded-full flex items-center justify-center"
                style={{
                  width: 36,
                  height: 36,
                  background: `linear-gradient(135deg, ${color.solid}60, ${color.solid}40)`,
                }}
              >
                <span className="text-xs text-white" style={{ fontFamily: M, fontWeight: 700 }}>{cardNumber}</span>
              </div>
              <div
                className="px-3 py-1 rounded-full backdrop-blur-xl border border-white/20 text-xs"
                style={{ background: `${color.solid}30`, color: "#fff", fontFamily: N, fontWeight: 600 }}
              >
                Respuesta
              </div>
            </div>

            {/* Answer Content */}
            <div className="flex-1 flex flex-col items-center justify-center">
              <div
                className="w-16 h-16 rounded-2xl backdrop-blur-xl border flex items-center justify-center mb-4"
                style={{ background: `${color.solid}40`, borderColor: `${color.solid}60` }}
              >
                <Sparkles className="w-8 h-8" style={{ color: "#fff" }} />
              </div>
              <div className="text-center space-y-3">
                <p className="text-base text-white whitespace-pre-wrap leading-relaxed" style={{ fontFamily: M, fontWeight: 600 }}>
                  {flashcard.back}
                </p>
              </div>
            </div>

            {/* Footer hint */}
            <div className="mt-auto pt-4 border-t" style={{ borderColor: `${color.solid}30` }}>
              <div className="flex items-center justify-center gap-2 text-white/50 text-xs">
                <RotateCcw className="w-3.5 h-3.5" />
                <span style={{ fontFamily: N }}>Toca para ver la pregunta</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ── Main View ── */
export function DidacticCardsView({ backPath, breadcrumb }: { backPath?: string; breadcrumb?: string }) {
  const [showUploader, setShowUploader] = useState(false);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [cardCount, setCardCount] = useState(15);
  const [documentName, setDocumentName] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);

  const handleUpload = async (files: File[]) => {
    if (files.length === 0) return;
    const file = files[0];
    
    setIsGenerating(true);
    try {
      const doc = await parseDocx(file);
      const cards = generateFlashcards(doc, cardCount);
      setFlashcards(cards);
      setDocumentName(doc.title);
      setShowUploader(false);
    } catch (error) {
      console.error("Error generating flashcards:", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <GlassBackground variant="cun">
      <SectionHeader
        title="Fichas Didácticas"
        description={breadcrumb || "Tarjetas educativas generadas automáticamente desde documentos"}
        icon={FileText}
        gradientColors="from-purple-500 to-fuchsia-600"
        backPath={backPath}
        backLabel="Volver a materias"
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <button
            onClick={() => setShowUploader(!showUploader)}
            className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white text-sm rounded-lg hover:from-purple-700 hover:to-fuchsia-700 transition-all shadow-lg hover:shadow-purple-500/30"
            style={{ fontFamily: M, fontWeight: 600 }}
          >
            {showUploader ? <X className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
            <span>{showUploader ? "Cerrar" : "Generar fichas"}</span>
          </button>

          {flashcards.length > 0 && (
            <div className="flex items-center gap-2 ml-auto">
              <FlatBadge color="purple">{flashcards.length} fichas generadas</FlatBadge>
              {documentName && (
                <FlatBadge color="blue">{documentName}</FlatBadge>
              )}
            </div>
          )}
        </div>

        {/* Upload and Configuration Section */}
        {showUploader && (
          <div className="mb-8 space-y-4">
            <GlassCard className="p-6">
              <div className="flex items-start gap-4 mb-5">
                <div
                  className="w-12 h-12 rounded-xl backdrop-blur-xl border border-white/20 flex items-center justify-center flex-shrink-0"
                  style={{ background: "linear-gradient(135deg, rgba(168,85,247,0.2), rgba(192,132,252,0.1))" }}
                >
                  <Sparkles className="w-6 h-6 text-purple-300" />
                </div>
                <div className="flex-1">
                  <h3 className="text-base text-white/90 mb-2" style={{ fontFamily: M, fontWeight: 600 }}>
                    Generación automática de fichas didácticas
                  </h3>
                  <p className="text-sm text-white/60 leading-relaxed" style={{ fontFamily: N }}>
                    Sube un documento DOCX y el sistema generará automáticamente fichas de estudio con preguntas y respuestas basadas en el contenido. Cada ficha contiene una pregunta o frase a completar en el frente y su respuesta en el reverso.
                  </p>
                </div>
              </div>

              {/* Card Count Selector */}
              <div className="mb-5 p-4 rounded-xl backdrop-blur-xl border border-white/10" style={{ background: "rgba(255,255,255,0.03)" }}>
                <label className="block text-sm text-white/80 mb-3" style={{ fontFamily: M, fontWeight: 600 }}>
                  Cantidad de fichas a generar
                </label>
                <div className="flex items-center gap-4">
                  <input
                    type="range"
                    min="5"
                    max="30"
                    step="1"
                    value={cardCount}
                    onChange={(e) => setCardCount(parseInt(e.target.value))}
                    className="flex-1 h-2 bg-white/10 rounded-lg appearance-none cursor-pointer"
                    style={{
                      accentColor: "#a855f7"
                    }}
                  />
                  <div
                    className="px-4 py-2 rounded-lg backdrop-blur-xl border border-white/20 min-w-[70px] text-center"
                    style={{ background: "linear-gradient(135deg, rgba(168,85,247,0.25), rgba(168,85,247,0.15))" }}
                  >
                    <span className="text-lg text-white" style={{ fontFamily: M, fontWeight: 700 }}>
                      {cardCount}
                    </span>
                  </div>
                </div>
                <div className="flex justify-between mt-2 text-xs text-white/40" style={{ fontFamily: N }}>
                  <span>Mínimo: 5</span>
                  <span>Máximo: 30</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                <div
                  className="p-3 rounded-lg border border-white/10"
                  style={{ background: "rgba(126,186,0,0.08)" }}
                >
                  <p className="text-xs text-white/50 mb-1" style={{ fontFamily: N }}>Tipo de contenido</p>
                  <p className="text-sm text-white/90" style={{ fontFamily: M, fontWeight: 600 }}>Preguntas + Respuestas</p>
                </div>
                <div
                  className="p-3 rounded-lg border border-white/10"
                  style={{ background: "rgba(24,52,92,0.08)" }}
                >
                  <p className="text-xs text-white/50 mb-1" style={{ fontFamily: N }}>Formato</p>
                  <p className="text-sm text-white/90" style={{ fontFamily: M, fontWeight: 600 }}>Fichas interactivas</p>
                </div>
                <div
                  className="p-3 rounded-lg border border-white/10"
                  style={{ background: "rgba(168,85,247,0.08)" }}
                >
                  <p className="text-xs text-white/50 mb-1" style={{ fontFamily: N }}>Fuente</p>
                  <p className="text-sm text-white/90" style={{ fontFamily: M, fontWeight: 600 }}>Documento DOCX</p>
                </div>
              </div>
            </GlassCard>

            <FileUploader
              acceptedFormats={[".docx"]}
              onUpload={handleUpload}
              multiple={false}
              title="Subir documento DOCX para generar fichas"
            />

            {isGenerating && (
              <GlassCard className="p-5">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
                  <p className="text-sm text-white/70" style={{ fontFamily: N }}>
                    Generando {cardCount} fichas didácticas del documento...
                  </p>
                </div>
              </GlassCard>
            )}
          </div>
        )}

        {/* Flashcards Grid */}
        {flashcards.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
              {flashcards.map((flashcard, i) => (
                <FlipCard key={flashcard.id} flashcard={flashcard} colorIndex={i} />
              ))}
            </div>

            {/* Info footer */}
            <GlassCard className="p-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl backdrop-blur-xl border border-white/20 flex items-center justify-center"
                    style={{ background: "linear-gradient(135deg, rgba(168,85,247,0.2), rgba(168,85,247,0.1))" }}
                  >
                    <BookOpen className="w-5 h-5 text-purple-300" />
                  </div>
                  <div>
                    <p className="text-xs text-white/50" style={{ fontFamily: N }}>Fichas generadas</p>
                    <p className="text-sm text-white/90" style={{ fontFamily: M, fontWeight: 600 }}>
                      {flashcards.length} fichas de estudio
                    </p>
                  </div>
                </div>
                <div className="flex-1 text-xs text-white/60 leading-relaxed sm:ml-auto sm:text-right" style={{ fontFamily: N }}>
                  💡 Toca cada ficha para voltearla y ver la respuesta. Las fichas se generan automáticamente extrayendo conceptos clave del documento.
                </div>
              </div>
            </GlassCard>
          </>
        ) : (
          /* Empty state */
          <div className="text-center py-16">
            <GlassCard className="max-w-md mx-auto p-8">
              <div
                className="w-20 h-20 mx-auto mb-5 rounded-2xl backdrop-blur-xl border border-white/20 flex items-center justify-center"
                style={{ background: "linear-gradient(135deg, rgba(168,85,247,0.2), rgba(168,85,247,0.1))" }}
              >
                <FileText className="w-10 h-10 text-purple-300" />
              </div>
              <h3 className="text-lg text-white/90 mb-3" style={{ fontFamily: M, fontWeight: 600 }}>
                No hay fichas generadas
              </h3>
              <p className="text-sm text-white/60 mb-6 leading-relaxed" style={{ fontFamily: N }}>
                Sube un documento DOCX para generar automáticamente fichas didácticas con preguntas y respuestas basadas en el contenido del documento.
              </p>
              <button
                onClick={() => setShowUploader(true)}
                className="px-6 py-2.5 bg-gradient-to-br from-purple-600 to-fuchsia-600 text-white text-sm rounded-lg hover:from-purple-700 hover:to-fuchsia-700 transition-all shadow-lg hover:shadow-purple-500/30"
                style={{ fontFamily: M, fontWeight: 600 }}
              >
                Comenzar
              </button>
            </GlassCard>
          </div>
        )}
      </div>
    </GlassBackground>
  );
}