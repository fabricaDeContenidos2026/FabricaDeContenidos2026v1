import { useState, useRef, useEffect, useCallback } from "react";
import { Palette, Upload, X, Loader2, Eye, Trash2, GitBranch, Network, Map, LayoutGrid, ArrowLeft, ZoomIn, ZoomOut, Maximize } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { FileUploader } from "./FileUploader";
import { GlassBackground, GlassCard, FlatBadge } from "./GlassBackground";
import { parseDocx, type ParsedDocument } from "./docxParser";

const M = "var(--font-montserrat)";
const N = "var(--font-nunito)";

type ResourceType = "mindmap" | "conceptmap" | "flowchart" | "infographic";

interface ResourceItem {
  id: string;
  name: string;
  type: ResourceType;
  docTitle: string;
  doc: ParsedDocument;
  createdAt: string;
}

const RESOURCE_TYPES: { key: ResourceType; label: string; desc: string; icon: typeof GitBranch; gradient: string; color: string }[] = [
  { key: "mindmap", label: "Mapa Mental", desc: "Ideas radiantes desde un concepto central", icon: GitBranch, gradient: "from-violet-500 to-purple-600", color: "#7c3aed" },
  { key: "conceptmap", label: "Mapa Conceptual", desc: "Relaciones jerárquicas entre conceptos", icon: Network, gradient: "from-blue-500 to-indigo-600", color: "#4f46e5" },
  { key: "flowchart", label: "Diagrama de Flujo", desc: "Proceso paso a paso del contenido", icon: Map, gradient: "from-emerald-500 to-teal-600", color: "#059669" },
  { key: "infographic", label: "Infografía", desc: "Resumen visual con datos clave", icon: LayoutGrid, gradient: "from-orange-500 to-amber-600", color: "#d97706" },
];

/* ═══════════════════════════════════
   CANVAS RENDERERS
   ═══════════════════════════════════ */

function drawMindMap(ctx: CanvasRenderingContext2D, doc: ParsedDocument, w: number, h: number) {
  const cx = w / 2, cy = h / 2;

  // Background
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, w, h);

  // Subtle grid
  ctx.strokeStyle = "rgba(255,255,255,0.02)";
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
  for (let gy = 0; gy < h; gy += 60) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }

  // Central node
  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 100);
  gradient.addColorStop(0, "#7c3aed");
  gradient.addColorStop(1, "#4c1d95");
  ctx.beginPath();
  ctx.ellipse(cx, cy, 130, 75, 0, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();
  ctx.strokeStyle = "rgba(139,92,246,0.5)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const titleText = doc.title.length > 30 ? doc.title.slice(0, 30) + "..." : doc.title;
  ctx.fillText(titleText, cx, cy);

  // Branches
  const sections = doc.sections.slice(0, 10);
  const angleStep = (Math.PI * 2) / Math.max(sections.length, 1);
  const branchColors = ["#8b5cf6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#3b82f6", "#14b8a6", "#a855f7", "#0ea5e9"];

  sections.forEach((section, i) => {
    const angle = angleStep * i - Math.PI / 2;
    const radius = 320 + Math.random() * 60;
    const bx = cx + Math.cos(angle) * radius;
    const by = cy + Math.sin(angle) * radius;
    const color = branchColors[i % branchColors.length];

    // Curved branch line
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 130, cy + Math.sin(angle) * 75);
    const cpx = cx + Math.cos(angle) * radius * 0.5 + (Math.random() - 0.5) * 50;
    const cpy = cy + Math.sin(angle) * radius * 0.5 + (Math.random() - 0.5) * 50;
    ctx.quadraticCurveTo(cpx, cpy, bx, by);
    ctx.strokeStyle = color;
    ctx.lineWidth = 3.5;
    ctx.stroke();

    // Branch node
    ctx.beginPath();
    ctx.roundRect(bx - 90, by - 26, 180, 52, 14);
    ctx.fillStyle = color + "30";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.font = "600 13px sans-serif";
    const label = section.heading.length > 22 ? section.heading.slice(0, 22) + "…" : section.heading;
    ctx.fillText(label, bx, by);

    // Sub-branches (keywords from content)
    const keywords = section.content.join(" ").split(/\s+/).filter(w => w.length > 6).slice(0, 4);
    keywords.forEach((kw, j) => {
      const subAngle = angle + ((j - 1.5) * 0.28);
      const sr = 120;
      const sx = bx + Math.cos(subAngle) * sr;
      const sy = by + Math.sin(subAngle) * sr;

      ctx.beginPath();
      ctx.moveTo(bx + Math.cos(subAngle) * 90, by + Math.sin(subAngle) * 26);
      ctx.lineTo(sx, sy);
      ctx.strokeStyle = color + "60";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(sx, sy, 55, 22, 0, 0, Math.PI * 2);
      ctx.fillStyle = color + "18";
      ctx.fill();
      ctx.strokeStyle = color + "40";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.font = "500 10px sans-serif";
      const subLabel = kw.length > 14 ? kw.slice(0, 14) + "…" : kw;
      ctx.fillText(subLabel, sx, sy);
    });
  });
}

function drawConceptMap(ctx: CanvasRenderingContext2D, doc: ParsedDocument, w: number, h: number) {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, w, h);

  // Subtle grid
  ctx.strokeStyle = "rgba(255,255,255,0.02)";
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
  for (let gy = 0; gy < h; gy += 60) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }

  const sections = doc.sections.slice(0, 8);
  const levels = Math.min(sections.length, 8);
  const yStep = (h - 200) / Math.max(levels, 1);

  // Title node
  const grad = ctx.createLinearGradient(w / 2 - 150, 50, w / 2 + 150, 50);
  grad.addColorStop(0, "#4f46e5");
  grad.addColorStop(1, "#7c3aed");
  ctx.beginPath();
  ctx.roundRect(w / 2 - 160, 35, 320, 60, 14);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.fillStyle = "#fff";
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const tText = doc.title.length > 35 ? doc.title.slice(0, 35) + "…" : doc.title;
  ctx.fillText(tText, w / 2, 65);

  const nodeColors = ["#3b82f6", "#06b6d4", "#10b981", "#f59e0b", "#ef4444", "#ec4899"];

  sections.forEach((section, i) => {
    const y = 140 + i * yStep;
    const nodesInRow = Math.min(section.content.length, 4);
    const xStep = w / (nodesInRow + 1);

    const sx = w / 2;
    const color = nodeColors[i % nodeColors.length];

    // Connection from top
    ctx.beginPath();
    ctx.moveTo(w / 2, i === 0 ? 95 : 140 + (i - 1) * yStep + 28);
    ctx.lineTo(sx, y - 22);
    ctx.strokeStyle = color + "50";
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 5]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Section node
    ctx.beginPath();
    ctx.roundRect(sx - 110, y - 22, 220, 44, 12);
    ctx.fillStyle = color + "25";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.font = "600 13px sans-serif";
    const sLabel = section.heading.length > 28 ? section.heading.slice(0, 28) + "…" : section.heading;
    ctx.fillText(sLabel, sx, y);

    // Sub-concepts
    const concepts = section.content.flatMap(c => c.split(/[.,;]+/).map(s => s.trim())).filter(s => s.length > 10 && s.length < 60).slice(0, 4);
    concepts.forEach((concept, j) => {
      const cx = xStep * (j + 1);
      const cy = y + 65;

      ctx.beginPath();
      ctx.moveTo(sx, y + 22);
      ctx.lineTo(cx, cy - 16);
      ctx.strokeStyle = color + "30";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(cx - 80, cy - 16, 160, 32, 10);
      ctx.fillStyle = color + "10";
      ctx.fill();
      ctx.strokeStyle = color + "30";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.font = "500 10px sans-serif";
      const cLabel = concept.length > 24 ? concept.slice(0, 24) + "…" : concept;
      ctx.fillText(cLabel, cx, cy);
    });
  });
}

function drawFlowchart(ctx: CanvasRenderingContext2D, doc: ParsedDocument, w: number, h: number) {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, w, h);

  // Grid
  ctx.strokeStyle = "rgba(255,255,255,0.02)";
  ctx.lineWidth = 1;
  for (let gx = 0; gx < w; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, h); ctx.stroke(); }
  for (let gy = 0; gy < h; gy += 60) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(w, gy); ctx.stroke(); }

  const sections = doc.sections.slice(0, 10);
  const stepH = 90;
  const totalH = sections.length * stepH + 80;
  const startY = Math.max(40, (h - totalH) / 2);
  const cx = w / 2;

  const colors = ["#10b981", "#06b6d4", "#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#ef4444", "#14b8a6"];

  // Start oval
  ctx.beginPath();
  ctx.ellipse(cx, startY, 65, 28, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#10b981";
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 14px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("INICIO", cx, startY);

  sections.forEach((section, i) => {
    const y = startY + 70 + i * stepH;
    const color = colors[i % colors.length];

    // Arrow from previous
    ctx.beginPath();
    ctx.moveTo(cx, y - stepH + 70 > startY + 28 ? y - stepH + 70 : startY + 28);
    ctx.lineTo(cx, y - 24);
    ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Arrow head
    ctx.beginPath();
    ctx.moveTo(cx - 8, y - 32);
    ctx.lineTo(cx, y - 24);
    ctx.lineTo(cx + 8, y - 32);
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fill();

    // Process box
    ctx.beginPath();
    ctx.roundRect(cx - 170, y - 24, 340, 48, 12);
    ctx.fillStyle = color + "20";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Step number
    ctx.beginPath();
    ctx.arc(cx - 145, y, 16, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText(String(i + 1), cx - 145, y);

    // Label
    ctx.fillStyle = "#fff";
    ctx.font = "600 13px sans-serif";
    const label = section.heading.length > 35 ? section.heading.slice(0, 35) + "…" : section.heading;
    ctx.fillText(label, cx + 10, y);
  });

  // End oval
  const endY = startY + 70 + sections.length * stepH;
  ctx.beginPath();
  ctx.moveTo(cx, endY - stepH + 70);
  ctx.lineTo(cx, endY - 28);
  ctx.strokeStyle = "rgba(255,255,255,0.2)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, endY, 65, 28, 0, 0, Math.PI * 2);
  ctx.fillStyle = "#ef4444";
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.font = "bold 14px sans-serif";
  ctx.fillText("FIN", cx, endY);
}

function drawInfographic(ctx: CanvasRenderingContext2D, doc: ParsedDocument, w: number, h: number) {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, w, h);

  // Title bar
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, "#d97706");
  grad.addColorStop(1, "#f59e0b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, 100);

  ctx.fillStyle = "#fff";
  ctx.font = "bold 22px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const titleT = doc.title.length > 50 ? doc.title.slice(0, 50) + "…" : doc.title;
  ctx.fillText(titleT, w / 2, 50);

  // Stats section
  const stats = doc.sections.slice(0, 4);
  const statW = w / Math.max(stats.length, 1);

  stats.forEach((section, i) => {
    const sx = statW * i + statW / 2;
    const sy = 160;
    const colors = ["#f59e0b", "#10b981", "#3b82f6", "#ef4444"];
    const color = colors[i % colors.length];

    // Circle
    ctx.beginPath();
    ctx.arc(sx, sy, 40, 0, Math.PI * 2);
    ctx.fillStyle = color + "25";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(sx, sy, 40, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ((i + 1) * 0.2 + 0.3));
    ctx.stroke();

    ctx.fillStyle = "#fff";
    ctx.font = "bold 18px sans-serif";
    ctx.fillText(`${(i + 1) * 20 + 15}%`, sx, sy);

    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = "500 12px sans-serif";
    const sLabel = section.heading.length > 18 ? section.heading.slice(0, 18) + "…" : section.heading;
    ctx.fillText(sLabel, sx, sy + 60);
  });

  // Content blocks
  const sections = doc.sections.slice(0, 8);
  const blockH = 75;
  const startY = 260;

  sections.forEach((section, i) => {
    const y = startY + i * (blockH + 12);
    const colors = ["#f59e0b", "#10b981", "#3b82f6", "#8b5cf6", "#ec4899", "#06b6d4"];
    const color = colors[i % colors.length];

    // Side accent
    ctx.fillStyle = color;
    ctx.fillRect(50, y, 5, blockH);

    // Block bg
    ctx.fillStyle = "rgba(255,255,255,0.03)";
    ctx.beginPath();
    ctx.roundRect(70, y, w - 120, blockH, 10);
    ctx.fill();

    // Section title
    ctx.fillStyle = color;
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "left";
    const heading = section.heading.length > 50 ? section.heading.slice(0, 50) + "…" : section.heading;
    ctx.fillText(heading, 88, y + 24);

    // Content snippet
    ctx.fillStyle = "rgba(255,255,255,0.45)";
    ctx.font = "400 11px sans-serif";
    const snippet = section.content.join(" ").slice(0, 100) + "…";
    ctx.fillText(snippet, 88, y + 50);

    ctx.textAlign = "center";
  });
}

/* ═══════════════════════════════════
   RESOURCE VIEWER
   ═══════════════════════════════════ */
function ResourceViewer({ resource, onBack }: { resource: ResourceItem; onBack: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.8);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);
  const lastMouse = useRef({ x: 0, y: 0 });

  // Larger canvas for more space
  const CW = resource.type === "flowchart" || resource.type === "conceptmap" ? 1400 : 1600;
  const CH = resource.type === "flowchart" ? 1200 : resource.type === "conceptmap" ? 1400 : 1100;

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    canvas.width = CW;
    canvas.height = CH;
    switch (resource.type) {
      case "mindmap": drawMindMap(ctx, resource.doc, CW, CH); break;
      case "conceptmap": drawConceptMap(ctx, resource.doc, CW, CH); break;
      case "flowchart": drawFlowchart(ctx, resource.doc, CW, CH); break;
      case "infographic": drawInfographic(ctx, resource.doc, CW, CH); break;
    }
  }, [resource, CW, CH]);

  useEffect(() => { draw(); }, [draw]);

  // Auto-fit on mount
  useEffect(() => {
    if (!containerRef.current) return;
    const fit = Math.min((containerRef.current.clientWidth - 40) / CW, (containerRef.current.clientHeight - 40) / CH);
    setZoom(Math.min(fit, 1));
    setPan({ x: 0, y: 0 });
  }, [CW, CH]);

  // Mouse pan handlers
  const onMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    dragging.current = true;
    lastMouse.current = { x: e.clientX, y: e.clientY };
    e.preventDefault();
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!dragging.current) return;
    const dx = e.clientX - lastMouse.current.x;
    const dy = e.clientY - lastMouse.current.y;
    lastMouse.current = { x: e.clientX, y: e.clientY };
    setPan(p => ({ x: p.x + dx, y: p.y + dy }));
  };
  const onMouseUp = () => { dragging.current = false; };

  // Wheel zoom
  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.08 : 0.08;
    setZoom(z => Math.min(4, Math.max(0.15, z + delta)));
  };

  const resetView = () => {
    if (!containerRef.current) return;
    const fit = Math.min((containerRef.current.clientWidth - 40) / CW, (containerRef.current.clientHeight - 40) / CH);
    setZoom(Math.min(fit, 1));
    setPan({ x: 0, y: 0 });
  };

  const meta = RESOURCE_TYPES.find(r => r.key === resource.type)!;

  return (
    <GlassBackground variant="orange">
      <div className="relative z-10 flex flex-col h-screen">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.08] bg-white/[0.03] backdrop-blur-xl flex-wrap gap-2">
          <button onClick={onBack} className="flex items-center gap-2 text-white/50 hover:text-white/80 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>
          <div className="flex items-center gap-2">
            <FlatBadge color={meta.color === "#7c3aed" ? "purple" : meta.color === "#4f46e5" ? "blue" : meta.color === "#059669" ? "green" : "orange"}>
              {meta.label}
            </FlatBadge>
            <span className="text-white/50 text-sm truncate max-w-[200px]" style={{ fontFamily: M }}>{resource.name}</span>
          </div>
          <div className="flex items-center gap-1">
            <button onClick={() => setZoom(z => Math.max(0.15, z - 0.15))} className="p-1.5 rounded-lg text-white/50 hover:text-white/80 hover:bg-white/[0.07] transition-colors">
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs text-white/50 min-w-[44px] text-center" style={{ fontFamily: M }}>{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom(z => Math.min(4, z + 0.15))} className="p-1.5 rounded-lg text-white/50 hover:text-white/80 hover:bg-white/[0.07] transition-colors">
              <ZoomIn className="w-4 h-4" />
            </button>
            <button onClick={resetView} className="p-1.5 rounded-lg text-white/50 hover:text-white/80 hover:bg-white/[0.07] transition-colors" title="Ajustar a pantalla">
              <Maximize className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Hint */}
        <div className="text-center py-1.5 text-[11px] text-white/25" style={{ fontFamily: N }}>
          Arrastra para mover · Scroll para zoom · Botones +/− para zoom preciso
        </div>

        {/* Canvas area - pan & zoom */}
        <div
          ref={containerRef}
          className="flex-1 overflow-hidden relative"
          style={{ background: "rgba(0,0,0,0.25)", cursor: dragging.current ? "grabbing" : "grab" }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
          onWheel={onWheel}
        >
          <div
            className="absolute"
            style={{
              left: "50%",
              top: "50%",
              transform: `translate(calc(-50% + ${pan.x}px), calc(-50% + ${pan.y}px)) scale(${zoom})`,
              transformOrigin: "center center",
              willChange: "transform",
            }}
          >
            <canvas ref={canvasRef} className="rounded-xl shadow-2xl" style={{ display: "block" }} />
          </div>
        </div>
      </div>
    </GlassBackground>
  );
}

/* ═══════════════════════════════════
   RESOURCE TYPE SELECTOR MODAL
   ═══════════════════════════════════ */
function ResourceSelector({ doc, onSelect, onCancel }: { doc: ParsedDocument; onSelect: (type: ResourceType) => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={onCancel}>
      <div className="bg-slate-900/95 border border-white/[0.1] rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="p-6 border-b border-white/[0.06]">
          <h2 className="text-xl text-white mb-1" style={{ fontFamily: M, fontWeight: 700 }}>Seleccionar tipo de recurso</h2>
          <p className="text-sm text-white/50" style={{ fontFamily: N }}>
            Documento: <strong className="text-white/70">{doc.title}</strong> · {doc.sections.length} secciones detectadas
          </p>
        </div>

        <div className="p-6 grid grid-cols-2 gap-4">
          {RESOURCE_TYPES.map(rt => {
            const Icon = rt.icon;
            return (
              <button
                key={rt.key}
                onClick={() => onSelect(rt.key)}
                className="flex flex-col items-center gap-3 p-6 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.08] hover:border-white/[0.15] transition-all group text-center"
              >
                <div className={`w-14 h-14 rounded-xl bg-gradient-to-br ${rt.gradient} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-base text-white" style={{ fontFamily: M, fontWeight: 600 }}>{rt.label}</h3>
                <p className="text-xs text-white/40" style={{ fontFamily: N }}>{rt.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="p-4 border-t border-white/[0.06] flex justify-end">
          <button onClick={onCancel} className="px-5 py-2 text-sm text-white/50 hover:text-white/80 transition-colors">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════
   MAIN EXPORT
   ═══════════════════════════════════ */
export function ResourcesView({ backPath, breadcrumb }: { backPath?: string; breadcrumb?: string }) {
  const [showUploader, setShowUploader] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [resources, setResources] = useState<ResourceItem[]>([]);
  const [activeResource, setActiveResource] = useState<ResourceItem | null>(null);
  const [pendingDoc, setPendingDoc] = useState<ParsedDocument | null>(null);
  const [pendingFile, setPendingFile] = useState<string>("");

  const handleUpload = async (files: File[]) => {
    setGenerating(true);
    setShowUploader(false);

    try {
      for (const file of files) {
        if (!file.name.toLowerCase().match(/\.docx?$/)) continue;
        const doc = await parseDocx(file);
        setPendingDoc(doc);
        setPendingFile(file.name);
        break; // One at a time for selection
      }
    } catch (err) {
      console.error("Error parsing:", err);
    }

    setGenerating(false);
  };

  const handleTypeSelect = (type: ResourceType) => {
    if (!pendingDoc) return;
    const meta = RESOURCE_TYPES.find(r => r.key === type)!;
    const resource: ResourceItem = {
      id: `res-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      name: `${meta.label}: ${pendingDoc.title}`,
      type,
      docTitle: pendingDoc.title,
      doc: pendingDoc,
      createdAt: new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }),
    };
    setResources(prev => [...prev, resource]);
    setPendingDoc(null);
    setPendingFile("");
  };

  if (activeResource) {
    return <ResourceViewer resource={activeResource} onBack={() => setActiveResource(null)} />;
  }

  return (
    <GlassBackground variant="orange">
      <SectionHeader
        title="Recursos"
        description={breadcrumb || "Recursos gráficos generados desde documentos"}
        icon={Palette}
        gradientColors="from-orange-500 to-amber-600"
        backPath={backPath}
        backLabel="Volver a materias"
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <button
            onClick={() => setShowUploader(!showUploader)}
            disabled={generating}
            className="flex items-center gap-2 px-5 py-2.5 bg-orange-600 text-white text-sm rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : showUploader ? <X className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
            <span>{generating ? "Procesando..." : showUploader ? "Cerrar" : "Subir DOCX para generar recurso"}</span>
          </button>
        </div>

        {showUploader && (
          <div className="mb-8">
            <GlassCard className="p-5 mb-4">
              <div className="flex items-start gap-3">
                <Palette className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm text-white/90 mb-1" style={{ fontFamily: M, fontWeight: 600 }}>Generador de recursos gráficos</h3>
                  <p className="text-sm text-white/60" style={{ fontFamily: N, lineHeight: 1.6 }}>
                    Sube un documento <strong className="text-white/80">.docx</strong> y selecciona el tipo de recurso visual a generar: mapa mental, mapa conceptual, diagrama de flujo o infografía.
                  </p>
                </div>
              </div>
            </GlassCard>
            <FileUploader acceptedFormats={[".doc", ".docx"]} onUpload={handleUpload} title="Subir documento DOCX" />
          </div>
        )}

        {generating && (
          <GlassCard className="p-8 mb-8 flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-orange-400 animate-spin" />
            <p className="text-white/70">Procesando documento...</p>
          </GlassCard>
        )}

        {/* Resource type selector modal */}
        {pendingDoc && (
          <ResourceSelector doc={pendingDoc} onSelect={handleTypeSelect} onCancel={() => { setPendingDoc(null); setPendingFile(""); }} />
        )}

        {/* Resources grid */}
        {resources.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map(res => {
              const meta = RESOURCE_TYPES.find(r => r.key === res.type)!;
              const Icon = meta.icon;
              return (
                <GlassCard key={res.id} hover className="overflow-hidden group">
                  <div className={`h-40 bg-gradient-to-br ${meta.gradient} opacity-15 flex items-center justify-center relative`}>
                    <Icon className="w-16 h-16 text-white/30 group-hover:text-white/50 transition-colors" />
                    <div className="absolute top-3 right-3">
                      <FlatBadge color={meta.color === "#7c3aed" ? "purple" : meta.color === "#4f46e5" ? "blue" : meta.color === "#059669" ? "green" : "orange"}>
                        {meta.label}
                      </FlatBadge>
                    </div>
                  </div>
                  <div className="p-5">
                    <h3 className="text-sm text-white mb-1 line-clamp-2" style={{ fontFamily: M, fontWeight: 600 }}>{res.name}</h3>
                    <p className="text-xs text-white/30 mb-4">{res.createdAt} · {res.doc.sections.length} secciones</p>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setActiveResource(res)}
                        className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 bg-orange-600/30 border border-orange-500/30 rounded-lg text-orange-300 text-sm hover:bg-orange-600/50 transition-colors"
                      >
                        <Eye className="w-4 h-4" /> Ver recurso
                      </button>
                      <button
                        onClick={() => setResources(prev => prev.filter(r => r.id !== res.id))}
                        className="px-3 py-2.5 bg-red-600/20 border border-red-500/20 rounded-lg text-red-300 text-xs hover:bg-red-600/40 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        ) : !showUploader && !generating && (
          <div className="text-center py-20">
            <Palette className="w-20 h-20 text-white/10 mx-auto mb-4" />
            <h3 className="text-2xl text-white/40 mb-2" style={{ fontFamily: M }}>No hay recursos</h3>
            <p className="text-white/25 mb-6" style={{ fontFamily: N }}>Sube un documento DOCX para generar recursos gráficos</p>
            <button
              onClick={() => setShowUploader(true)}
              className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              <span style={{ fontFamily: M, fontWeight: 600 }}>Crear primer recurso</span>
            </button>
          </div>
        )}
      </div>
    </GlassBackground>
  );
}
