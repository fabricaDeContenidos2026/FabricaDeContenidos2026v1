import { useState, useMemo } from "react";
import { BookMarked, Plus, Search, FileText, X, Eye, Trash2 } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { FileUploader } from "./FileUploader";
import { GlassBackground, GlassCard, FlatBadge } from "./GlassBackground";

interface GlossaryTerm {
  id: string;
  term: string;
  definition: string;
  letter: string;
  type: "text" | "pdf";
  pdfUrl?: string;
  pdfName?: string;
}

export function GlossaryView({ backPath, breadcrumb }: { backPath?: string; breadcrumb?: string }) {
  const [showUploader, setShowUploader] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [viewingPdf, setViewingPdf] = useState<{ url: string; name: string } | null>(null);

  const [terms, setTerms] = useState<GlossaryTerm[]>([
    { id: "1", term: "Algoritmo", definition: "Conjunto ordenado y finito de operaciones que permite hallar la solución a un problema.", letter: "A", type: "text" },
    { id: "2", term: "Átomo", definition: "Unidad más pequeña de un elemento químico que mantiene su identidad o sus propiedades.", letter: "A", type: "text" },
    { id: "3", term: "Bacteria", definition: "Microorganismo unicelular procariota que puede existir como organismo independiente o ser parásito.", letter: "B", type: "text" },
    { id: "4", term: "Célula", definition: "Unidad morfológica y funcional de todo ser vivo. Es el elemento más simple dotado de vida propia.", letter: "C", type: "text" },
    { id: "5", term: "Ecuación", definition: "Igualdad matemática entre dos expresiones algebraicas que contiene una o más variables.", letter: "E", type: "text" },
    { id: "6", term: "Fotosíntesis", definition: "Proceso químico que ocurre en las plantas mediante el cual se sintetizan sustancias orgánicas a partir de CO₂, agua y luz solar.", letter: "F", type: "text" },
  ]);

  const handleUpload = async (files: File[]) => {
    const newTerms: GlossaryTerm[] = files
      .filter((f) => f.name.toLowerCase().endsWith(".pdf"))
      .map((file) => {
        const cleanName = file.name.replace(/\.pdf$/i, "").replace(/[_-]/g, " ");
        const letter = cleanName.charAt(0).toUpperCase();
        return {
          id: `pdf-${Date.now()}-${Math.random()}`,
          term: cleanName,
          definition: `Glosario en PDF — ${file.name} (${(file.size / (1024 * 1024)).toFixed(1)} MB). Haz clic en el botón para visualizar el documento.`,
          letter,
          type: "pdf" as const,
          pdfUrl: URL.createObjectURL(file),
          pdfName: file.name,
        };
      });

    setTerms((prev) => [...prev, ...newTerms]);
    setShowUploader(false);
  };

  const handleDelete = (id: string) => {
    setTerms((prev) => prev.filter((t) => t.id !== id));
  };

  const filteredTerms = useMemo(() => {
    let filtered = terms;
    if (searchQuery) {
      filtered = filtered.filter(
        (t) =>
          t.term.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.definition.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    if (selectedLetter) {
      filtered = filtered.filter((t) => t.letter === selectedLetter);
    }
    return filtered.sort((a, b) => a.term.localeCompare(b.term));
  }, [terms, searchQuery, selectedLetter]);

  const availableLetters = useMemo(
    () => Array.from(new Set(terms.map((t) => t.letter))).sort(),
    [terms]
  );

  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  return (
    <GlassBackground variant="green">
      <SectionHeader title="Glosario" description={breadcrumb || "Términos y definiciones"} icon={BookMarked} gradientColors="from-emerald-500 to-teal-600" backPath={backPath} backLabel="Volver a materias" />

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        {/* Toolbar */}
        <div className="mb-8">
          <button
            onClick={() => setShowUploader(!showUploader)}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Subir PDF del Glosario</span>
          </button>
        </div>

        {showUploader && (
          <div className="mb-8">
            <FileUploader acceptedFormats={[".pdf"]} onUpload={handleUpload} multiple={true} title="Subir PDF para añadir al glosario" />
          </div>
        )}

        {/* Search */}
        <GlassCard className="p-5 mb-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 w-5 h-5" />
            <input
              type="text"
              placeholder="Buscar términos o definiciones..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white/[0.06] border border-white/[0.1] rounded-xl text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/30 transition-all"
            />
          </div>
        </GlassCard>

        {/* Alphabet */}
        <GlassCard className="p-5 mb-6">
          <p className="text-[0.65rem] uppercase tracking-widest text-white/30 mb-3" style={{ fontFamily: "var(--font-montserrat)" }}>Filtrar por letra</p>
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setSelectedLetter(null)}
              className={`w-9 h-9 rounded-lg text-xs transition-colors ${!selectedLetter ? "bg-emerald-600 text-white" : "bg-white/[0.06] text-white/50 hover:bg-white/[0.12]"}`}
            >
              ∗
            </button>
            {alphabet.map((letter) => {
              const available = availableLetters.includes(letter);
              const selected = selectedLetter === letter;
              return (
                <button
                  key={letter}
                  onClick={() => available && setSelectedLetter(selected ? null : letter)}
                  disabled={!available}
                  className={`w-9 h-9 rounded-lg text-xs transition-colors ${
                    selected ? "bg-emerald-600 text-white" : available ? "bg-white/[0.06] text-white/60 hover:bg-white/[0.12]" : "bg-white/[0.02] text-white/15 cursor-not-allowed"
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        </GlassCard>

        {/* Terms */}
        <div className="space-y-3">
          {filteredTerms.length > 0 ? (
            filteredTerms.map((term) => (
              <GlassCard key={term.id} className="p-5 hover:bg-white/[0.1] transition-colors">
                <div className="flex items-start gap-4">
                  <div className={`flex-shrink-0 w-11 h-11 rounded-xl flex items-center justify-center ${
                    term.type === "pdf" ? "bg-emerald-500/20 border border-emerald-500/30" : "bg-gradient-to-br from-emerald-500 to-teal-600"
                  }`}>
                    {term.type === "pdf" ? (
                      <FileText className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <span className="text-lg text-white">{term.letter}</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-base text-white" style={{ fontFamily: "var(--font-montserrat)" }}>{term.term}</h3>
                      {term.type === "pdf" && <FlatBadge color="green">PDF</FlatBadge>}
                    </div>
                    <p className="text-sm text-white/50 leading-relaxed">{term.definition}</p>

                    {term.type === "pdf" && term.pdfUrl && (
                      <div className="flex items-center gap-2 mt-3">
                        <button
                          onClick={() => setViewingPdf({ url: term.pdfUrl!, name: term.pdfName! })}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600/30 border border-emerald-500/30 rounded-lg text-emerald-300 text-xs hover:bg-emerald-600/50 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" /> Ver PDF
                        </button>
                        <button
                          onClick={() => handleDelete(term.id)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600/20 border border-red-500/20 rounded-lg text-red-300 text-xs hover:bg-red-600/40 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Eliminar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </GlassCard>
            ))
          ) : (
            <div className="text-center py-16">
              <BookMarked className="w-16 h-16 text-white/10 mx-auto mb-4" />
              <h3 className="text-xl text-white/40 mb-2">No se encontraron términos</h3>
              <p className="text-white/25">{searchQuery || selectedLetter ? "Intenta con otra búsqueda" : "Sube un PDF para comenzar"}</p>
            </div>
          )}
        </div>
      </div>

      {/* PDF Viewer Modal */}
      {viewingPdf && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setViewingPdf(null)}>
          <div className="bg-slate-900 border border-white/[0.1] rounded-2xl max-w-5xl w-full h-[90vh] overflow-hidden flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-white/[0.08] flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-emerald-500/20 border border-emerald-500/30 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-emerald-400" />
                </div>
                <h3 className="text-white" style={{ fontFamily: "var(--font-montserrat)" }}>{viewingPdf.name}</h3>
              </div>
              <button onClick={() => setViewingPdf(null)} className="w-9 h-9 bg-white/[0.06] hover:bg-white/[0.12] rounded-lg flex items-center justify-center transition-colors">
                <X className="w-4 h-4 text-white/60" />
              </button>
            </div>
            <div className="flex-1 bg-slate-800">
              <iframe src={viewingPdf.url} className="w-full h-full border-0" title={viewingPdf.name} />
            </div>
          </div>
        </div>
      )}
    </GlassBackground>
  );
}