import { useState } from "react";
import { FolderOpen, Plus, FileText, Eye, Trash2, X, Grid3X3, List } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { FileUploader } from "./FileUploader";
import { GlassBackground, GlassCard, FlatBadge } from "./GlassBackground";

interface PDFDocument {
  id: string;
  name: string;
  uploadDate: string;
  size: string;
  url: string | null;
}

export function DocumentsView({ backPath, breadcrumb }: { backPath?: string; breadcrumb?: string }) {
  const [showUploader, setShowUploader] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState<PDFDocument | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [documents, setDocuments] = useState<PDFDocument[]>([
    { id: "1", name: "Programa de la Materia 2026.pdf", uploadDate: "20/03/2026", size: "2.4 MB", url: null },
    { id: "2", name: "Bibliografía Obligatoria.pdf", uploadDate: "18/03/2026", size: "1.8 MB", url: null },
    { id: "3", name: "Guía de Trabajos Prácticos.pdf", uploadDate: "15/03/2026", size: "3.2 MB", url: null },
    { id: "4", name: "Material Complementario.pdf", uploadDate: "12/03/2026", size: "5.1 MB", url: null },
  ]);

  const handleUpload = async (files: File[]) => {
    const newDocs: PDFDocument[] = files.map((file) => ({
      id: `${Date.now()}-${Math.random()}`,
      name: file.name,
      uploadDate: new Date().toLocaleDateString("es-ES"),
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      url: URL.createObjectURL(file),
    }));
    setDocuments((prev) => [...prev, ...newDocs]);
    setShowUploader(false);
  };

  const handleDelete = (id: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== id));
    if (selectedDoc?.id === id) setSelectedDoc(null);
  };

  return (
    <GlassBackground variant="orange">
      <SectionHeader title="Documentos" description={breadcrumb || "Almacenamiento y visualización de PDFs"} icon={FolderOpen} gradientColors="from-orange-500 to-amber-600" backPath={backPath} backLabel="Volver a materias" />

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        {/* Toolbar */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
          <button onClick={() => setShowUploader(!showUploader)} className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors">
            <Plus className="w-4 h-4" />
            <span>Subir documentos</span>
          </button>

          <div className="flex gap-1.5">
            <button onClick={() => setViewMode("grid")} className={`p-2.5 rounded-lg transition-colors border ${viewMode === "grid" ? "bg-white/20 text-white border-white/20" : "bg-white/[0.05] text-white/40 border-white/[0.08] hover:text-white/70"}`}>
              <Grid3X3 className="w-4 h-4" />
            </button>
            <button onClick={() => setViewMode("list")} className={`p-2.5 rounded-lg transition-colors border ${viewMode === "list" ? "bg-white/20 text-white border-white/20" : "bg-white/[0.05] text-white/40 border-white/[0.08] hover:text-white/70"}`}>
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>

        {showUploader && (
          <div className="mb-8">
            <FileUploader acceptedFormats={[".pdf"]} onUpload={handleUpload} multiple={true} title="Subir documentos PDF" />
          </div>
        )}

        {/* Grid */}
        {viewMode === "grid" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {documents.map((doc) => (
              <GlassCard key={doc.id} hover onClick={() => setSelectedDoc(doc)} className="overflow-hidden">
                <div className="h-40 bg-gradient-to-br from-orange-500/10 to-amber-500/10 flex items-center justify-center relative">
                  <FileText className="w-14 h-14 text-orange-400/40" />
                  {doc.url && (
                    <div className="absolute top-3 right-3">
                      <FlatBadge color="green">Listo</FlatBadge>
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-sm text-white mb-2 line-clamp-2">{doc.name}</h3>
                  <div className="flex items-center justify-between text-xs text-white/30">
                    <span>{doc.size}</span>
                    <span>{doc.uploadDate}</span>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        )}

        {/* List */}
        {viewMode === "list" && (
          <GlassCard className="overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.08]">
                  <th className="px-5 py-3.5 text-left text-xs text-white/40 uppercase tracking-wider" style={{ fontFamily: "var(--font-montserrat)" }}>Nombre</th>
                  <th className="px-5 py-3.5 text-left text-xs text-white/40 uppercase tracking-wider hidden sm:table-cell">Tamaño</th>
                  <th className="px-5 py-3.5 text-left text-xs text-white/40 uppercase tracking-wider hidden sm:table-cell">Fecha</th>
                  <th className="px-5 py-3.5 text-right text-xs text-white/40 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc.id} className="border-b border-white/[0.04] hover:bg-white/[0.04] transition-colors cursor-pointer" onClick={() => setSelectedDoc(doc)}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-orange-500/20 border border-orange-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                          <FileText className="w-4 h-4 text-orange-400" />
                        </div>
                        <span className="text-sm text-white">{doc.name}</span>
                        {doc.url && <FlatBadge color="green">PDF</FlatBadge>}
                      </div>
                    </td>
                    <td className="px-5 py-4 text-sm text-white/40 hidden sm:table-cell">{doc.size}</td>
                    <td className="px-5 py-4 text-sm text-white/40 hidden sm:table-cell">{doc.uploadDate}</td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button onClick={(e) => { e.stopPropagation(); setSelectedDoc(doc); }} className="p-2 text-white/30 hover:text-orange-400 hover:bg-orange-500/10 rounded-lg transition-colors">
                          <Eye className="w-4 h-4" />
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); handleDelete(doc.id); }} className="p-2 text-white/30 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </GlassCard>
        )}

        {documents.length === 0 && !showUploader && (
          <div className="text-center py-20">
            <FolderOpen className="w-20 h-20 text-white/10 mx-auto mb-4" />
            <h3 className="text-2xl text-white/40 mb-2">No hay documentos</h3>
            <p className="text-white/25">Sube archivos PDF para comenzar tu biblioteca</p>
          </div>
        )}
      </div>

      {/* PDF Viewer Modal */}
      {selectedDoc && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setSelectedDoc(null)}>
          <div className="bg-slate-900 border border-white/[0.1] rounded-2xl max-w-5xl w-full h-[90vh] overflow-hidden flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-white/[0.08] flex-shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-500/20 border border-orange-500/30 rounded-lg flex items-center justify-center">
                  <FileText className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <h3 className="text-white" style={{ fontFamily: "var(--font-montserrat)" }}>{selectedDoc.name}</h3>
                  <p className="text-xs text-white/40">{selectedDoc.size} · {selectedDoc.uploadDate}</p>
                </div>
              </div>
              <button onClick={() => setSelectedDoc(null)} className="w-9 h-9 bg-white/[0.06] hover:bg-white/[0.12] rounded-lg flex items-center justify-center transition-colors">
                <X className="w-4 h-4 text-white/60" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 bg-slate-800">
              {selectedDoc.url ? (
                <iframe src={selectedDoc.url} className="w-full h-full border-0" title={selectedDoc.name} />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-white/20 gap-4 p-8">
                  <FileText className="w-20 h-20" />
                  <p className="text-lg text-white/40">Vista previa no disponible</p>
                  <p className="text-sm text-white/25 text-center">Este es un documento de ejemplo. Sube un PDF real para visualizarlo aquí.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </GlassBackground>
  );
}