import { useState, useRef, useCallback, useEffect } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Plus, ArrowLeft, Eye, Trash2, Loader2, X, ZoomIn, ZoomOut, Maximize, Minus } from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { FileUploader } from "./FileUploader";
import { GlassBackground, GlassCard, FlatBadge } from "./GlassBackground";
import { parseDocx, type ParsedDocument } from "./docxParser";

/* ════════════════════════════════════════
   IMAGE BANK
   ════════════════════════════════════════ */
const IMG = {
  city: "https://images.unsplash.com/photo-1761921558642-0a287d43606c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1cmJhbiUyMGNpdHlzY2FwZSUyMGFlcmlhbCUyMG5pZ2h0JTIwbGlnaHRzfGVufDF8fHx8MTc3NDM4MjkzNXww&ixlib=rb-4.1.0&q=80&w=1080",
  library: "https://images.unsplash.com/photo-1765969934461-2f945e5aacb8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZXNlYXJjaCUyMGxpYnJhcnklMjBib29rcyUyMGFjYWRlbWljJTIwc3R1ZHl8ZW58MXx8fHwxNzc0MzgyOTM2fDA&ixlib=rb-4.1.0&q=80&w=1080",
  creative: "https://images.unsplash.com/photo-1562251198-9f3ebd496dc4?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjcmVhdGl2ZSUyMHdvcmtzcGFjZSUyMGJyYWluc3Rvcm0lMjBpZGVhc3xlbnwxfHx8fDE3NzQzODI5MzZ8MA&ixlib=rb-4.1.0&q=80&w=1080",
  team: "https://images.unsplash.com/photo-1761250246894-ee2314939662?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx0ZWFtd29yayUyMGNvbGxhYm9yYXRpb24lMjBwcm9mZXNzaW9uYWwlMjBtZWV0aW5nfGVufDF8fHx8MTc3NDM4MjkzNnww&ixlib=rb-4.1.0&q=80&w=1080",
  eyes: "https://images.unsplash.com/photo-1761845687464-0df22001a80c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjbG9zZXVwJTIwZXllcyUyMHJlZCUyMGdsYXNzZXMlMjBkYXRhJTIwb3ZlcmxheXxlbnwxfHx8fDE3NzQzODIyODR8MA&ixlib=rb-4.1.0&q=80&w=1080",
  woman: "https://images.unsplash.com/photo-1736939661350-dec5c2bd5cd1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjB3b21hbiUyMGhvbGRpbmclMjBmb2xkZXIlMjBvZmZpY2V8ZW58MXx8fHwxNzc0MzgyMjg1fDA&ixlib=rb-4.1.0&q=80&w=1080",
  man: "https://images.unsplash.com/photo-1758876020200-1e19cddaf656?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtYW4lMjB3cml0aW5nJTIwZGVzayUyMHByb2Zlc3Npb25hbCUyMHdvcmtzcGFjZXxlbnwxfHx8fDE3NzQzODIyODV8MA&ixlib=rb-4.1.0&q=80&w=1080",
  graduation: "https://images.unsplash.com/photo-1652285374663-d06ce650028a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmFkdWF0aW9uJTIwYWNhZGVtaWMlMjBjZXJlbW9ueSUyMGVkdWNhdGlvbnxlbnwxfHx8fDE3NzQzODI5NDF8MA&ixlib=rb-4.1.0&q=80&w=1080",
  interior: "https://images.unsplash.com/photo-1666618207644-4de0226a3f85?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb2Rlcm4lMjBhcmNoaXRlY3R1cmUlMjBpbnRlcmlvciUyMGRlc2lnbiUyMG1pbmltYWxpc3R8ZW58MXx8fHwxNzc0Mzg4OTEwfDA&ixlib=rb-4.1.0&q=80&w=1080",
  aerial: "https://images.unsplash.com/photo-1542382257-80dedb725088?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx1cmJhbiUyMHBsYW5uaW5nJTIwYWVyaWFsJTIwY2l0eSUyMG1hcHxlbnwxfHx8fDE3NzQzODg5MTR8MA&ixlib=rb-4.1.0&q=80&w=1080",
  construction: "https://images.unsplash.com/photo-1686987537277-516791dabf61?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb25zdHJ1Y3Rpb24lMjB3b3JrZXJzJTIwYnVpbGRpbmclMjBzaXRlJTIwaG91c2luZ3xlbnwxfHx8fDE3NzQzODg5MTl8MA&ixlib=rb-4.1.0&q=80&w=1080",
  rooftop: "https://images.unsplash.com/photo-1761150358380-2f3714c34c6f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXN0YWluYWJsZSUyMGdyZWVuJTIwcm9vZnRvcCUyMGdhcmRlbiUyMGVjb2xvZ3l8ZW58MXx8fHwxNzc0Mzg4OTIzfDA&ixlib=rb-4.1.0&q=80&w=1080",
  lab: "https://images.unsplash.com/photo-1766297248160-87aca6fa59ef?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY2llbnRpZmljJTIwcmVzZWFyY2glMjBsYWJvcmF0b3J5JTIwZGF0YSUyMGFuYWx5c2lzfGVufDF8fHx8MTc3NDM4ODkyN3ww&ixlib=rb-4.1.0&q=80&w=1080",
  community: "https://images.unsplash.com/photo-1771616555265-d760fc3c3278?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjb21tdW5pdHklMjBuZWlnaGJvcmhvb2QlMjBwZW9wbGUlMjB3YWxraW5nJTIwc3RyZWV0fGVufDF8fHx8MTc3NDM4ODkzMXww&ixlib=rb-4.1.0&q=80&w=1080",
  charts: "https://images.unsplash.com/photo-1666537072206-6a7a01ecb7d9?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaGFydHMlMjBncmFwaHMlMjBzdGF0aXN0aWNzJTIwaW5mb2dyYXBoaWMlMjBwYXBlcnxlbnwxfHx8fDE3NzQzODg5MzV8MA&ixlib=rb-4.1.0&q=80&w=1080",
  medellin: "https://images.unsplash.com/photo-1663169871268-d2ca5f3fc5e1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxsYXRpbiUyMGFtZXJpY2FuJTIwY29sb3JmdWwlMjBidWlsZGluZ3MlMjBtZWRlbGxpbnxlbnwxfHx8fDE3NzQzODg5NDB8MA&ixlib=rb-4.1.0&q=80&w=1080",
  green: "https://images.unsplash.com/photo-1649518811431-48cb38252f79?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzdXN0YWluYWJsZSUyMGFyY2hpdGVjdHVyZSUyMGdyZWVuJTIwYnVpbGRpbmd8ZW58MXx8fHwxNzc0MzgyOTM1fDA&ixlib=rb-4.1.0&q=80&w=1080",
  blueprint: "https://images.unsplash.com/photo-1721244653757-b76cc4679dfb?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxibHVlcHJpbnQlMjBhcmNoaXRlY3R1cmFsJTIwcGxhbiUyMGRlc2lnbnxlbnwxfHx8fDE3NzQzODI5NDF8MA&ixlib=rb-4.1.0&q=80&w=1080",
};

/* ════════════════════════════════════════
   THEMES
   ════════════════════════════════════════ */
interface MagTheme {
  id: string; primary: string; primarySolid: string; pageBg: string; coverGrad: string; name: string;
  accentLight: string; accentDark: string;
}
const MAG_THEMES: MagTheme[] = [
  { id: "cun-blue", primary: "from-[#18345c] to-[#072240]", primarySolid: "#18345c", pageBg: "#f0f4ff", coverGrad: "from-[#072240] via-[#18345c] to-[#06793e]", name: "CUN Azul", accentLight: "#eef2ff", accentDark: "#072240" },
  { id: "cun-green", primary: "from-[#7eba00] to-[#06793e]", primarySolid: "#06793e", pageBg: "#ecfdf5", coverGrad: "from-[#072240] via-[#06793e] to-[#7eba00]", name: "CUN Verde", accentLight: "#ecfdf5", accentDark: "#06793e" },
  { id: "emerald", primary: "from-emerald-600 to-teal-700", primarySolid: "#059669", pageBg: "#ecfdf5", coverGrad: "from-slate-900 via-emerald-950 to-teal-950", name: "Esmeralda", accentLight: "#ecfdf5", accentDark: "#064e3b" },
  { id: "amber", primary: "from-amber-600 to-orange-700", primarySolid: "#d97706", pageBg: "#fffbeb", coverGrad: "from-slate-900 via-amber-950 to-orange-950", name: "Ámbar", accentLight: "#fffbeb", accentDark: "#78350f" },
  { id: "violet", primary: "from-violet-600 to-purple-700", primarySolid: "#7c3aed", pageBg: "#f5f3ff", coverGrad: "from-slate-900 via-violet-950 to-purple-950", name: "Violeta", accentLight: "#f5f3ff", accentDark: "#4c1d95" },
];

interface Magazine {
  id: string; title: string; subtitle: string; author: string; date: string;
  theme: MagTheme; coverImage: string; backImage: string; pageImages: Record<string, string>;
  docContent?: ParsedDocument;
}

/* ════════════════════════════════════════
   A4 PAGE (794×1123px real size)
   Font sizes in cqw → scale with container
   ════════════════════════════════════════ */
const PW = 794;
const PH = 1123;
const F = "var(--font-montserrat)";
const B = "var(--font-nunito)";

/* Helper: CUN Logo estilizado inline para revista */
function CUNLogoInline({ style = {} }: { style?: React.CSSProperties }) {
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", ...style }}>
      {/* Fondo con gradiente */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #06793e 0%, #7eba00 50%, #072240 100%)", borderRadius: "12px", opacity: 0.9 }} />
      {/* Texto CUN */}
      <span style={{ position: "relative", fontFamily: F, fontWeight: 700, fontSize: "1em", color: "white", letterSpacing: "0.1em", textShadow: "0 2px 8px rgba(0,0,0,0.3)" }}>
        CUN
      </span>
    </div>
  );
}

/* All pages receive this base wrapper – actual A4 pixels, content scales via container queries */
function Page({ num, children, bg, className = "", showLogo = true }: { num: number; children: React.ReactNode; bg?: string; className?: string; showLogo?: boolean }) {
  return (
    <div
      className={`relative overflow-hidden shrink-0 ${className}`}
      style={{ width: PW, height: PH, background: bg || "#fff", containerType: "inline-size" }}
    >
      {children}
      {/* CUN Logo - Top right corner (except cover page) */}
      {showLogo && num > 1 && (
        <div style={{ position: "absolute", top: "3%", right: "3%", width: "4.5cqw", height: "4.5cqw", fontSize: "1.8cqw", zIndex: 10 }}>
          <CUNLogoInline />
        </div>
      )}
      <span
        className="absolute mix-blend-difference select-none"
        style={{ bottom: 14, right: 20, fontSize: 9, color: "rgba(255,255,255,0.35)", fontFamily: F }}
      >
        {num}
      </span>
    </div>
  );
}

/* Shorthand style factories using cqw (container-query width) */
const heading = (cqw: number, color: string, extra?: React.CSSProperties): React.CSSProperties => ({
  fontFamily: F, fontWeight: 700, fontSize: `${cqw}cqw`, lineHeight: 1.25, color, ...extra,
});
const body = (extra?: React.CSSProperties): React.CSSProperties => ({
  fontFamily: B, fontSize: "1.85cqw", lineHeight: 1.75, color: "#374151", textAlign: "justify", textIndent: "2.5cqw", ...extra,
});
const caption = (color?: string): React.CSSProperties => ({
  fontFamily: F, fontSize: "1.3cqw", fontWeight: 600, color: color || "#94a3b8",
  textTransform: "uppercase", letterSpacing: "0.15em",
});
const pad = { padding: "7% 7.5%" };

/* Helper: extract content from doc sections by index range (supports negative indices).
   Automatically truncates text to prevent page overflow. */
function getDocText(doc?: ParsedDocument, fromSection?: number, toSection?: number, fallback?: string[], maxCharsPerP = 340, maxP = 6): string[] {
  if (!doc || !doc.sections.length) return fallback || [];
  const len = doc.sections.length;
  const from = fromSection !== undefined ? (fromSection < 0 ? Math.max(0, len + fromSection) : fromSection) : 0;
  const to = toSection !== undefined ? toSection : len;
  const texts = doc.sections.slice(from, to).flatMap(s => s.content);
  const result = texts.length > 0 ? texts : fallback || [];
  return result.slice(0, maxP).map(t =>
    t.length > maxCharsPerP ? t.slice(0, maxCharsPerP).replace(/\s+\S*$/, "") + "…" : t
  );
}

function getDocHeading(doc?: ParsedDocument, sectionIdx?: number, fallback?: string): string {
  if (!doc || !doc.sections.length) return fallback || "";
  const idx = sectionIdx || 0;
  return doc.sections[idx]?.heading || fallback || "";
}

/* ════════════════════════════════════════
   17 EDITORIAL PAGES
   ════════════════════════════════════════ */
/* P1 PORTADA */
function P1({ mag }: { mag: Magazine }) {
  return (
    <Page num={1} bg="#0f172a" showLogo={false}>
      <img src={mag.coverImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-25" />
      <div className={`absolute inset-0 bg-gradient-to-b ${mag.theme.coverGrad} opacity-80`} />
      <div className="absolute inset-0 flex flex-col items-center justify-end text-center text-white" style={{ ...pad, paddingBottom: "12%" }}>
        {/* CUN Logo */}
        <div style={{ width: "10cqw", height: "10cqw", fontSize: "4cqw", marginBottom: "4cqw" }}>
          <CUNLogoInline />
        </div>
        <p style={{ ...caption("rgba(255,255,255,0.45)"), fontSize: "1.35cqw", letterSpacing: "0.35em", marginBottom: "0.8cqw" }}>
          Corporación Unificada Nacional de Educación Superior
        </p>
        <p style={{ ...caption("rgba(255,255,255,0.3)"), fontSize: "1.15cqw", letterSpacing: "0.25em", marginBottom: "3.5cqw" }}>
          Programa de Diseño Gráfico
        </p>
        <div className={`bg-gradient-to-r ${mag.theme.primary}`} style={{ height: 4, width: "9cqw", borderRadius: 4 }} />
        <h1 style={{ ...heading(4.2, "white"), marginTop: "2.5cqw", maxWidth: "80%" }}>{mag.title}</h1>
        <p style={{ fontFamily: F, fontWeight: 600, fontSize: "1.8cqw", color: "rgba(255,255,255,0.5)", marginTop: "1.5cqw" }}>{mag.subtitle}</p>
        <p style={{ fontFamily: B, fontSize: "1.4cqw", color: "rgba(255,255,255,0.3)", marginTop: "1.2cqw" }}>{mag.author} · {mag.date}</p>
      </div>
    </Page>
  );
}

/* P2 TABLA DE CONTENIDOS */
function P2({ mag }: { mag: Magazine }) {
  const defaultToc = [
    { n: "01", t: "Introducción", p: "3" },
    { n: "02", t: "Marco Teórico", p: "4" },
    { n: "03", t: "Glosario y Definiciones", p: "6" },
    { n: "04", t: "Planteamiento del Problema", p: "8" },
    { n: "05", t: "Pregunta de Investigación", p: "9" },
    { n: "06", t: "Estado del Arte", p: "10" },
    { n: "07", t: "Metodología", p: "12" },
    { n: "08", t: "Propuesta de Solución", p: "13" },
    { n: "09", t: "Hipótesis", p: "14" },
    { n: "10", t: "Resultados Esperados", p: "15" },
    { n: "11", t: "Conclusiones y Bibliografía", p: "16" },
  ];
  // If doc has sections, build TOC from them
  const toc = mag.docContent && mag.docContent.sections.length > 1
    ? mag.docContent.sections.slice(0, 11).map((s, i) => ({
        n: String(i + 1).padStart(2, "0"),
        t: s.heading,
        p: String(i + 3),
      }))
    : defaultToc;
  return (
    <Page num={2} bg={mag.theme.pageBg}>
      <div style={pad} className="h-full flex">
        {/* Left: decorative image strip */}
        <div style={{ width: "32%", marginRight: "5%", borderRadius: 12, overflow: "hidden", position: "relative" }}>
          <img src={mag.pageImages.toc || IMG.interior} alt="" className="w-full h-full object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-t ${mag.theme.coverGrad} opacity-30`} />
        </div>
        {/* Right: TOC list */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <p style={{ ...caption(mag.theme.primarySolid), fontSize: "1.5cqw", marginBottom: "1.5cqw" }}>Contenido</p>
          <h2 style={{ ...heading(3.8, mag.theme.primarySolid), marginBottom: "4cqw" }}>Tabla de<br />Contenidos</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "1.4cqw" }}>
            {toc.map((item) => (
              <div key={item.n} style={{ display: "flex", alignItems: "baseline", gap: "1.5cqw", borderBottom: `1px solid ${mag.theme.primarySolid}15`, paddingBottom: "1.2cqw" }}>
                <span style={{ fontFamily: F, fontWeight: 700, fontSize: "2.8cqw", color: mag.theme.primarySolid, opacity: 0.3, minWidth: "4.5cqw" }}>{item.n}</span>
                <span style={{ fontFamily: B, fontSize: "1.7cqw", color: "#374151", flex: 1 }}>{item.t}</span>
                <span style={{ fontFamily: F, fontWeight: 600, fontSize: "1.5cqw", color: mag.theme.primarySolid }}>{item.p}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}

/* P3 INTRODUCCIÓN (full-bleed image top) */
function P3({ mag }: { mag: Magazine }) {
  return (
    <Page num={3} bg={mag.theme.pageBg}>
      {/* Hero image – 40% height */}
      <div style={{ height: "40%", position: "relative", overflow: "hidden" }}>
        <img src={mag.pageImages.intro || IMG.library} alt="" className="w-full h-full object-cover" />
        <div className={`absolute inset-0 bg-gradient-to-b ${mag.theme.coverGrad} opacity-25`} />
        {/* Floating section label */}
        <div className="absolute bottom-0 left-0 right-0" style={{ padding: "0 7.5%", paddingBottom: "2cqw" }}>
          <div style={{ background: "rgba(255,255,255,0.92)", backdropFilter: "blur(12px)", borderRadius: 10, padding: "1.5cqw 2.5cqw", display: "inline-block" }}>
            <p style={{ ...caption(mag.theme.primarySolid), fontSize: "1.2cqw" }}>Capítulo 01</p>
            <h2 style={heading(3.2, mag.theme.primarySolid)}>Introducción</h2>
          </div>
        </div>
      </div>
      {/* Text body – 2 columns */}
      <div style={{ ...pad, paddingTop: "3.5%" }}>
        <div style={{ columnCount: 2, columnGap: "3.5cqw" }}>
          {getDocText(mag.docContent, 0, 2, [
            "El presente proyecto de investigación surge de la necesidad de analizar las condiciones actuales de los espacios habitables en zonas urbanas de alta densidad, donde el crecimiento acelerado ha generado problemas significativos de habitabilidad que afectan la calidad de vida de millones de personas en contextos latinoamericanos.",
            "A lo largo de las últimas décadas, el fenómeno de urbanización ha transformado radicalmente la morfología de las ciudades, creando escenarios de complejidad creciente donde convergen factores ambientales, sociales y económicos que demandan nuevos enfoques de investigación.",
            "Esta investigación propone un enfoque interdisciplinario que integra principios de diseño sostenible, análisis de habitabilidad y participación comunitaria como ejes articuladores para la generación de conocimiento aplicable.",
            "La metodología combina técnicas cualitativas y cuantitativas para obtener una comprensión holística del problema. Se espera que los resultados contribuyan al desarrollo de lineamientos de diseño implementables tanto en proyectos nuevos como en la mejora de viviendas existentes, con especial atención a las poblaciones más vulnerables de la región.",
          ]).slice(0, 6).map((text, i) => (
            <p key={i} style={{ ...body(), marginBottom: i < 5 ? "1.6cqw" : undefined }}>{text}</p>
          ))}
        </div>
        {/* Stats bar at bottom */}
        <div style={{ display: "flex", justifyContent: "space-around", marginTop: "3.5cqw", padding: "2.5cqw 0", borderTop: `2px solid ${mag.theme.primarySolid}15` }}>
          {[{ n: "8,284", l: "Viviendas analizadas" }, { n: "2,287", l: "Encuestas aplicadas" }, { n: "24", l: "Meses de estudio" }, { n: "5", l: "Ciudades incluidas" }].map(d => (
            <div key={d.n} style={{ textAlign: "center" }}>
              <p style={{ fontFamily: F, fontWeight: 700, fontSize: "3cqw", color: mag.theme.primarySolid, lineHeight: 1 }}>{d.n}</p>
              <p style={{ fontFamily: B, fontSize: "1.1cqw", color: "#94a3b8", marginTop: "0.4cqw" }}>{d.l}</p>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}

/* P4 MARCO TEÓRICO I */
function P4({ mag }: { mag: Magazine }) {
  return (
    <Page num={4} bg={mag.theme.pageBg}>
      <div style={pad} className="h-full flex flex-col">
        <div style={{ display: "flex", alignItems: "center", gap: "2cqw", marginBottom: "2.5cqw" }}>
          <div className={`bg-gradient-to-b ${mag.theme.primary}`} style={{ width: 5, height: "5.5cqw", borderRadius: 4 }} />
          <div>
            <p style={{ ...caption(mag.theme.primarySolid), fontSize: "1.2cqw" }}>Capítulo 02</p>
            <h2 style={heading(3, mag.theme.primarySolid)}>Marco Teórico</h2>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3.5cqw", flex: 1 }}>
          <div>
            {getDocText(mag.docContent, 2, 4, [
              "La habitabilidad, entendida como la capacidad de un espacio para satisfacer las necesidades de sus ocupantes, constituye un concepto multidimensional que integra aspectos físicos, psicológicos y sociales. Los estándares internacionales establecen parámetros mínimos de iluminación, ventilación, superficie y accesibilidad.",
              "El diseño sostenible se fundamenta en tres pilares: responsabilidad ambiental, viabilidad económica y equidad social. Aplicado al contexto habitacional, esto implica estrategias que reduzcan el impacto ecológico mientras mejoran la calidad de vida de los usuarios.",
            ]).slice(0, 3).map((text, i) => (
              <p key={i} style={{ ...body(), marginBottom: "1.4cqw" }}>{text}</p>
            ))}
            {/* Pull quote */}
            <div style={{ borderLeft: `4px solid ${mag.theme.primarySolid}`, paddingLeft: "2cqw", margin: "2.5cqw 0" }}>
              <p style={{ fontFamily: F, fontWeight: 700, fontSize: "2.2cqw", lineHeight: 1.5, color: mag.theme.primarySolid, fontStyle: "italic" }}>
                "La vivienda digna no es un lujo, es un derecho fundamental que define la calidad de vida de las comunidades."
              </p>
              <p style={{ fontFamily: B, fontSize: "1.2cqw", color: "#94a3b8", marginTop: "0.8cqw" }}>— García, R. (2022)</p>
            </div>
          </div>
          <div>
            <div style={{ borderRadius: 12, overflow: "hidden", height: "40%", marginBottom: "2.5cqw" }}>
              <img src={mag.pageImages.marco || IMG.green} alt="" className="w-full h-full object-cover" />
            </div>
            {getDocText(mag.docContent, 4, 6, [
              "Los sistemas pasivos de climatización representan una estrategia clave para mejorar el confort térmico sin incrementar el consumo energético. La orientación del edificio, la envolvente térmica y la ventilación cruzada son herramientas fundamentales del diseñador.",
              "La participación comunitaria en procesos de diseño ha demostrado incrementar la apropiación espacial y reducir los conflictos vecinales. Metodologías como el diseño participativo y la co-creación permiten incorporar saberes locales en las soluciones técnicas, generando resultados más pertinentes y sostenibles a largo plazo.",
            ]).slice(0, 3).map((text, i) => (
              <p key={i} style={{ ...body(), marginBottom: "1.4cqw" }}>{text}</p>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}

/* P5 MARCO TEÓRICO II – Visual spread */
function P5({ mag }: { mag: Magazine }) {
  return (
    <Page num={5} bg="#0f172a">
      <img src={mag.pageImages.marcoVisual || IMG.aerial} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
      <div className={`absolute inset-0 bg-gradient-to-t ${mag.theme.coverGrad} opacity-70`} />
      <div className="absolute inset-0 flex flex-col justify-end" style={pad}>
        <div className={`bg-gradient-to-r ${mag.theme.primary}`} style={{ height: 4, width: "9cqw", borderRadius: 4, marginBottom: "2cqw" }} />
        <h2 style={{ ...heading(4.5, "white"), marginBottom: "2cqw", maxWidth: "75%" }}>
          La ciudad como<br />laboratorio vivo
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "3cqw", marginBottom: "4cqw" }}>
          {[
            { icon: "🏗", title: "Construcción", desc: "Nuevas técnicas con materiales locales y procesos circulares" },
            { icon: "🌱", title: "Sostenibilidad", desc: "Integración de sistemas verdes en la arquitectura residencial" },
            { icon: "🤝", title: "Comunidad", desc: "Diseño participativo con enfoque en la equidad territorial" },
          ].map(item => (
            <div key={item.title} style={{ background: "rgba(255,255,255,0.07)", backdropFilter: "blur(20px)", borderRadius: 12, padding: "2.5cqw", border: "1px solid rgba(255,255,255,0.1)" }}>
              <span style={{ fontSize: "3cqw" }}>{item.icon}</span>
              <h3 style={{ fontFamily: F, fontWeight: 700, fontSize: "1.8cqw", color: "white", margin: "1.2cqw 0 0.6cqw" }}>{item.title}</h3>
              <p style={{ fontFamily: B, fontSize: "1.4cqw", color: "rgba(255,255,255,0.6)", lineHeight: 1.6 }}>{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}

/* P6 GLOSARIO I */
function P6({ mag }: { mag: Magazine }) {
  const docTerms = mag.docContent?.sections.slice(2, 6).map(s => ({
    t: s.heading.length > 28 ? s.heading.slice(0, 28) + "…" : s.heading,
    d: s.content.slice(0, 2).join(" ").slice(0, 200) + (s.content.join(" ").length > 200 ? "…" : ""),
  }));
  const terms = (docTerms && docTerms.length >= 2 ? docTerms : [
    { t: "Habitabilidad", d: "Conjunto de condiciones físicas, ambientales y sociales que permiten a un espacio ser ocupado de manera digna, garantizando el bienestar integral de sus usuarios y promoviendo la calidad de vida." },
    { t: "Sostenibilidad", d: "Capacidad de un sistema para satisfacer las necesidades actuales sin comprometer la de las generaciones futuras, integrando criterios ambientales, económicos y sociales de forma equilibrada." },
    { t: "Morfología Urbana", d: "Estudio de la forma física de la ciudad: disposición de calles, manzanas, parcelas, edificios y espacios abiertos, y las relaciones espaciales que se generan entre ellos." },
    { t: "Densidad Urbana", d: "Indicador que mide la cantidad de personas, viviendas o superficie construida por unidad de área territorial. Es un parámetro clave para la planificación urbana y la toma de decisiones." },
  ]).slice(0, 4);
  return (
    <Page num={6} bg={mag.theme.pageBg}>
      <div style={pad} className="h-full flex flex-col">
        <div style={{ display: "flex", alignItems: "center", gap: "2cqw", marginBottom: "3cqw" }}>
          <div className={`bg-gradient-to-b ${mag.theme.primary}`} style={{ width: 5, height: "5.5cqw", borderRadius: 4 }} />
          <div>
            <p style={{ ...caption(mag.theme.primarySolid), fontSize: "1.2cqw" }}>Referencia</p>
            <h2 style={heading(3, mag.theme.primarySolid)}>Glosario y Definiciones</h2>
          </div>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "2.8cqw" }}>
          {terms.map((t, i) => (
            <div key={t.t} style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "2cqw", alignItems: "start" }}>
              <span style={{ fontFamily: F, fontWeight: 700, fontSize: "4cqw", color: mag.theme.primarySolid, opacity: 0.15, lineHeight: 1 }}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div style={{ paddingTop: "0.3cqw" }}>
                <h3 style={{ ...heading(2.2, mag.theme.primarySolid), letterSpacing: "0.05em", marginBottom: "0.6cqw", textTransform: "uppercase" }}>{t.t}</h3>
                <p style={body()}>{t.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}

/* P7 GLOSARIO II */
function P7({ mag }: { mag: Magazine }) {
  const docTerms = mag.docContent?.sections.slice(6, 10).map(s => ({
    t: s.heading.length > 28 ? s.heading.slice(0, 28) + "…" : s.heading,
    d: s.content.slice(0, 2).join(" ").slice(0, 200) + (s.content.join(" ").length > 200 ? "…" : ""),
  }));
  const terms = (docTerms && docTerms.length >= 2 ? docTerms : [
    { t: "Espacio Público", d: "Áreas de uso colectivo que articulan la vida urbana: plazas, parques, calles peatonales y lugares de encuentro social que fomentan la cohesión comunitaria y la identidad del territorio." },
    { t: "Resiliencia Urbana", d: "Capacidad de un sistema urbano para resistir, absorber, adaptarse y recuperarse de perturbaciones manteniendo sus funciones esenciales, identidad y estructura organizativa." },
    { t: "Envolvente Térmica", d: "Conjunto de elementos constructivos que separan el interior del exterior de un edificio, regulando los intercambios de calor, aire, luz y ruido con el entorno." },
    { t: "Diseño Participativo", d: "Metodología de diseño que involucra activamente a los futuros usuarios en todas las etapas del proceso creativo, desde la conceptualización hasta la evaluación post-ocupacional." },
  ]).slice(0, 4);
  return (
    <Page num={7} bg={mag.theme.pageBg}>
      <div style={pad} className="h-full flex flex-col">
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "2.8cqw" }}>
          {terms.map((t, i) => (
            <div key={t.t} style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "2cqw", alignItems: "start" }}>
              <span style={{ fontFamily: F, fontWeight: 700, fontSize: "4cqw", color: mag.theme.primarySolid, opacity: 0.15, lineHeight: 1 }}>
                {String(i + 5).padStart(2, "0")}
              </span>
              <div style={{ paddingTop: "0.3cqw" }}>
                <h3 style={{ ...heading(2.2, mag.theme.primarySolid), letterSpacing: "0.05em", marginBottom: "0.6cqw", textTransform: "uppercase" }}>{t.t}</h3>
                <p style={body()}>{t.d}</p>
              </div>
            </div>
          ))}
        </div>
        {/* Decorative image strip */}
        <div style={{ height: "22%", borderRadius: 12, overflow: "hidden", marginTop: "2cqw", position: "relative" }}>
          <img src={mag.pageImages.glossaryImg || IMG.rooftop} alt="" className="w-full h-full object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-r ${mag.theme.coverGrad} opacity-20`} />
        </div>
      </div>
    </Page>
  );
}

/* P8 PROBLEMÁTICA */
function P8({ mag }: { mag: Magazine }) {
  return (
    <Page num={8} bg="#fff">
      <div className="h-full flex flex-col">
        <div style={{ height: "42%", position: "relative", overflow: "hidden" }}>
          <img src={mag.pageImages.problema || IMG.construction} alt="" className="w-full h-full object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-b ${mag.theme.coverGrad} opacity-35`} />
          <div className="absolute top-0 left-0 right-0" style={{ ...pad, paddingTop: "4%" }}>
            <p style={{ ...caption("rgba(255,255,255,0.7)"), fontSize: "1.2cqw" }}>Capítulo 04</p>
            <h2 style={{ ...heading(3.8, "white"), marginTop: "0.8cqw" }}>Planteamiento<br />del Problema</h2>
          </div>
          {/* Big stat overlay */}
          <div className="absolute bottom-0 right-0" style={{ padding: "3.5cqw 5cqw", background: mag.theme.primarySolid, borderTopLeftRadius: 16 }}>
            <p style={{ fontFamily: F, fontWeight: 700, fontSize: "5cqw", color: "white", lineHeight: 1 }}>23%</p>
            <p style={{ fontFamily: B, fontSize: "1.2cqw", color: "rgba(255,255,255,0.7)", marginTop: "0.3cqw" }}>no cumplen estándares</p>
          </div>
        </div>
        <div style={{ ...pad, paddingTop: "3.5%", flex: 1, background: mag.theme.pageBg }}>
          <div style={{ columnCount: 2, columnGap: "3.5cqw" }}>
            {getDocText(mag.docContent, 3, 5, [
              "El crecimiento urbano desordenado ha generado un déficit significativo en la calidad de los espacios habitables. Las políticas de vivienda, enfocadas en maximizar la cantidad, han relegado sistemáticamente los criterios de calidad del diseño arquitectónico.",
              "Las consecuencias se manifiestan en problemas de salud pública, deterioro del tejido social y degradación ambiental progresiva que afectan directamente a las poblaciones más vulnerables de la región.",
              "Los estudios previos documentan deficiencias críticas en iluminación natural, ventilación, dimensiones mínimas habitables y accesibilidad universal en las viviendas construidas durante las últimas dos décadas.",
              "La presión del mercado inmobiliario, combinada con marcos normativos permisivos, ha creado un contexto donde el diseño de calidad se percibe como un lujo inalcanzable para la mayoría de la población, perpetuando ciclos de desigualdad espacial.",
            ]).slice(0, 6).map((text, i) => (
              <p key={i} style={{ ...body(), marginBottom: "1.4cqw" }}>{text}</p>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}

/* P9 PREGUNTA DE INVESTIGACIÓN */
function P9({ mag }: { mag: Magazine }) {
  return (
    <Page num={9} bg={mag.theme.pageBg}>
      <div className="h-full flex flex-col justify-center" style={pad}>
        <p style={{ ...caption(mag.theme.primarySolid), fontSize: "1.4cqw", marginBottom: "2cqw" }}>Capítulo 05</p>
        <div className={`bg-gradient-to-r ${mag.theme.primary}`} style={{ height: 4, width: "9cqw", borderRadius: 4, marginBottom: "3cqw" }} />
        <h2 style={{ ...heading(2.5, mag.theme.primarySolid), marginBottom: "4cqw" }}>Pregunta de Investigación</h2>
        <p style={{ fontFamily: B, fontSize: "2.6cqw", lineHeight: 1.7, color: "#1e293b", textAlign: "left" }}>
          {getDocText(mag.docContent, 5, 6, [
            "¿De qué manera las estrategias de diseño sostenible pueden mejorar las condiciones de habitabilidad en viviendas de alta densidad urbana, considerando las limitaciones económicas, normativas y culturales del contexto latinoamericano?"
          ])[0]}
        </p>
        <div className={`bg-gradient-to-r ${mag.theme.primary}`} style={{ height: 3, width: "7cqw", borderRadius: 4, marginTop: "5cqw", opacity: 0.4 }} />
        {/* Decorative side image */}
        <div style={{ position: "absolute", right: 0, top: "15%", width: "12%", height: "70%", overflow: "hidden" }}>
          <img src={mag.pageImages.pregunta || IMG.eyes} alt="" className="w-full h-full object-cover" style={{ borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }} />
          <div className={`absolute inset-0 bg-gradient-to-l ${mag.theme.coverGrad} opacity-30`} style={{ borderTopLeftRadius: 16, borderBottomLeftRadius: 16 }} />
        </div>
      </div>
    </Page>
  );
}

/* P10 ESTADO DEL ARTE I */
function P10({ mag }: { mag: Magazine }) {
  return (
    <Page num={10} bg={mag.theme.pageBg}>
      <div style={pad} className="h-full flex flex-col">
        <div style={{ display: "flex", alignItems: "center", gap: "2cqw", marginBottom: "2.5cqw" }}>
          <div className={`bg-gradient-to-b ${mag.theme.primary}`} style={{ width: 5, height: "5.5cqw", borderRadius: 4 }} />
          <div>
            <p style={{ ...caption(mag.theme.primarySolid), fontSize: "1.2cqw" }}>Capítulo 06</p>
            <h2 style={heading(3, mag.theme.primarySolid)}>Estado del Arte</h2>
          </div>
        </div>
        {/* Case study cards */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3cqw", flex: 1 }}>
          {[
            { img: IMG.medellin, n: "01", sub: "Medellín, Colombia", p: "Barrios informales con deficiencias severas de habitabilidad en laderas de alta pendiente, con acceso limitado a servicios y alto riesgo geológico.", a: "Urbanismo Social: integración de movilidad, espacios públicos de calidad y mejoramiento integral de vivienda con participación comunitaria activa.", r: "Reducción del 40% en índices de violencia y mejora significativa en indicadores de calidad de vida, salud y educación en las zonas intervenidas." },
            { img: IMG.green, n: "02", sub: "Constitución, Chile", p: "Destrucción masiva tras terremoto y tsunami de 2010, con pérdida total de viviendas en zona costera y desplazamiento de familias.", a: "Reconstrucción Sustentable con diseño participativo, viviendas incrementales adaptables y planificación resiliente ante desastres futuros.", r: "Modelo replicable de reconstrucción resiliente adoptado como referencia por organismos internacionales de cooperación y desarrollo urbano." },
          ].map(c => (
            <div key={c.n} style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ height: "30%", borderRadius: 12, overflow: "hidden", marginBottom: "1.8cqw", position: "relative" }}>
                <img src={c.img} alt="" className="w-full h-full object-cover" />
                <div style={{ position: "absolute", top: "1.2cqw", left: "1.2cqw", background: mag.theme.primarySolid, borderRadius: 8, padding: "0.4cqw 1.2cqw" }}>
                  <span style={{ fontFamily: F, fontWeight: 700, fontSize: "1.2cqw", color: "white" }}>CASO {c.n}</span>
                </div>
              </div>
              <p style={{ fontFamily: B, fontSize: "1.2cqw", color: "#94a3b8", fontStyle: "italic", marginBottom: "1.2cqw" }}>{c.sub}</p>
              {[{ l: "Problema", v: c.p }, { l: "Abordaje", v: c.a }, { l: "Resultado", v: c.r }].map(i => (
                <div key={i.l} style={{ marginBottom: "1cqw" }}>
                  <p style={{ ...heading(1.5, mag.theme.primarySolid), letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: "0.3cqw" }}>{i.l}</p>
                  <p style={body({ fontSize: "1.6cqw" })}>{i.v}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </Page>
  );
}

/* P11 ESTADO DEL ARTE II – Visual case study */
function P11({ mag }: { mag: Magazine }) {
  return (
    <Page num={11} bg="#0f172a">
      <img src={mag.pageImages.arteVisual || IMG.community} alt="" className="absolute inset-0 w-full h-full object-cover opacity-35" />
      <div className={`absolute inset-0 bg-gradient-to-r ${mag.theme.coverGrad} opacity-60`} />
      <div className="absolute inset-0 flex flex-col justify-center" style={pad}>
        <p style={{ ...caption("rgba(255,255,255,0.5)"), fontSize: "1.3cqw", marginBottom: "1.5cqw" }}>Caso de estudio 03</p>
        <h2 style={{ ...heading(4, "white"), marginBottom: "2.5cqw", maxWidth: "70%" }}>
          Villa Verde:<br />Vivienda Incremental
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3.5cqw", maxWidth: "85%" }}>
          <div>
            <p style={{ fontFamily: B, fontSize: "1.7cqw", lineHeight: 1.7, color: "rgba(255,255,255,0.8)" }}>
              El proyecto Villa Verde, diseñado por Alejandro Aravena (ELEMENTAL), demostró que es posible entregar viviendas de calidad media con presupuesto de vivienda social. La clave: diseñar la "mitad buena" de una casa (estructura, baño, cocina) y dejar espacio para el crecimiento orgánico controlado.
            </p>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "2cqw" }}>
            {[{ n: "50%", l: "Del diseño lo completa el usuario" }, { n: "40m²→70m²", l: "Crecimiento progresivo documentado" }, { n: "100%", l: "Familias con casa propia" }].map(d => (
              <div key={d.n} style={{ background: "rgba(255,255,255,0.08)", borderRadius: 10, padding: "1.5cqw 2cqw", border: "1px solid rgba(255,255,255,0.1)" }}>
                <p style={{ fontFamily: F, fontWeight: 700, fontSize: "2.5cqw", color: "white", lineHeight: 1 }}>{d.n}</p>
                <p style={{ fontFamily: B, fontSize: "1.2cqw", color: "rgba(255,255,255,0.5)", marginTop: "0.4cqw" }}>{d.l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}

/* P12 METODOLOGÍA */
function P12({ mag }: { mag: Magazine }) {
  const steps = [
    { n: "01", t: "Revisión Documental", d: "Análisis sistemático de literatura científica, normativas vigentes y casos de estudio relevantes en el contexto latinoamericano." },
    { n: "02", t: "Trabajo de Campo", d: "Levantamiento de datos in-situ mediante observación directa, mediciones físicas y registro fotográfico de viviendas seleccionadas." },
    { n: "03", t: "Encuestas y Entrevistas", d: "Instrumentos cualitativos y cuantitativos aplicados a residentes, profesionales del diseño y funcionarios públicos del sector vivienda." },
    { n: "04", t: "Análisis Espacial", d: "Modelado digital y simulación de variables ambientales para evaluar el desempeño de las estrategias de diseño propuestas." },
    { n: "05", t: "Validación Comunitaria", d: "Talleres participativos con comunidades objetivo para la validación, ajuste y apropiación de las soluciones generadas." },
  ];
  return (
    <Page num={12} bg={mag.theme.pageBg}>
      <div style={pad} className="h-full flex flex-col">
        <div style={{ display: "flex", alignItems: "center", gap: "2cqw", marginBottom: "3cqw" }}>
          <div className={`bg-gradient-to-b ${mag.theme.primary}`} style={{ width: 5, height: "5.5cqw", borderRadius: 4 }} />
          <div>
            <p style={{ ...caption(mag.theme.primarySolid), fontSize: "1.2cqw" }}>Capítulo 07</p>
            <h2 style={heading(3, mag.theme.primarySolid)}>Metodología</h2>
          </div>
        </div>
        {/* Image + timeline */}
        <div style={{ display: "grid", gridTemplateColumns: "38% 1fr", gap: "3.5cqw", flex: 1 }}>
          <div style={{ borderRadius: 12, overflow: "hidden", position: "relative" }}>
            <img src={mag.pageImages.metodo || IMG.lab} alt="" className="w-full h-full object-cover" />
            <div className={`absolute inset-0 bg-gradient-to-t ${mag.theme.coverGrad} opacity-25`} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "1.8cqw" }}>
            {steps.map(s => (
              <div key={s.n} style={{ display: "flex", gap: "2cqw", alignItems: "start" }}>
                <div style={{ width: "4.5cqw", height: "4.5cqw", borderRadius: "50%", background: `${mag.theme.primarySolid}12`, border: `2px solid ${mag.theme.primarySolid}30`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span style={{ fontFamily: F, fontWeight: 700, fontSize: "1.4cqw", color: mag.theme.primarySolid }}>{s.n}</span>
                </div>
                <div>
                  <h3 style={{ ...heading(1.9, mag.theme.primarySolid), marginBottom: "0.4cqw" }}>{s.t}</h3>
                  <p style={body({ fontSize: "1.6cqw" })}>{s.d}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}

/* P13 PROPUESTA */
function P13({ mag }: { mag: Magazine }) {
  return (
    <Page num={13} bg="#fff">
      <div className="h-full" style={{ display: "grid", gridTemplateColumns: "58% 42%" }}>
        <div style={{ ...pad, background: mag.theme.pageBg, display: "flex", flexDirection: "column", justifyContent: "center" }}>
          <p style={{ ...caption(mag.theme.primarySolid), fontSize: "1.2cqw", marginBottom: "1cqw" }}>Capítulo 08</p>
          <h2 style={{ ...heading(3, mag.theme.primarySolid), marginBottom: "2cqw" }}>Propuesta de Solución</h2>
          <p style={{ ...body(), marginBottom: "2.5cqw" }}>
            {getDocText(mag.docContent, 7, 8, [
              "Sistema integral de estrategias de diseño que aborda las deficiencias identificadas desde múltiples dimensiones complementarias, articulando soluciones técnicas con procesos participativos."
            ])[0]}
          </p>
          {["Hipótesis General", "Hipótesis Particular"].map((title, i) => (
            <div key={title} style={{ borderRadius: 10, padding: "2cqw", marginBottom: "1.5cqw", border: `1px solid ${mag.theme.primarySolid}20`, background: `${mag.theme.primarySolid}06` }}>
              <h3 style={{ ...heading(1.7, mag.theme.primarySolid), marginBottom: "1.2cqw" }}>{title}</h3>
              {["Forma", "Función", "Usabilidad"].map(cat => (
                <div key={cat} style={{ display: "flex", gap: "0.8cqw", marginBottom: "0.4cqw" }}>
                  <span style={{ fontFamily: F, fontWeight: 700, fontSize: "1.4cqw", color: mag.theme.primarySolid, minWidth: "9cqw" }}>{cat}:</span>
                  <span style={{ fontFamily: B, fontSize: "1.4cqw", color: "#475569" }}>
                    {i === 0
                      ? cat === "Forma" ? "Geometrías que optimizan la captación solar pasiva." : cat === "Función" ? "Espacios flexibles para usos múltiples." : "Interfaces intuitivas entre usuario y espacio."
                      : cat === "Forma" ? "Módulos de crecimiento progresivo adaptable." : cat === "Función" ? "Zonificación que respeta dinámicas familiares." : "Materiales de bajo mantenimiento y alta durabilidad."}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div style={{ overflow: "hidden", position: "relative" }}>
          <img src={mag.pageImages.propuesta || IMG.woman} alt="" className="w-full h-full object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-r ${mag.theme.coverGrad} opacity-15`} />
        </div>
      </div>
    </Page>
  );
}

/* P14 HIPÓTESIS */
function P14({ mag }: { mag: Magazine }) {
  return (
    <Page num={14} bg={mag.theme.pageBg}>
      <div className="h-full flex flex-col justify-center" style={pad}>
        <div style={{ maxWidth: "75%", marginLeft: "auto", textAlign: "left" }}>
          <h2 style={{ fontFamily: F, fontWeight: 700, fontSize: "6cqw", color: mag.theme.primarySolid, lineHeight: 1.05, marginBottom: "3cqw" }}>
            HIPÓ-<br />TESIS
          </h2>
          {getDocText(mag.docContent, 8, 10, [
            "Si se implementan estrategias de diseño sostenible que consideren condiciones climáticas locales, patrones de uso comunitario y restricciones presupuestarias, será posible mejorar significativamente los indicadores de habitabilidad en viviendas de alta densidad urbana.",
            "Las estrategias incluyen optimización de envolvente térmica, sistemas pasivos de ventilación e iluminación natural, y espacios comunitarios articulados mediante procesos de diseño participativo con la comunidad involucrada.",
          ]).slice(0, 4).map((text, i) => (
            <p key={i} style={{ ...body(), marginBottom: i < 3 ? "2cqw" : undefined }}>{text}</p>
          ))}
          <div className={`bg-gradient-to-r ${mag.theme.primary}`} style={{ height: 4, width: "7cqw", borderRadius: 4, marginTop: "3cqw" }} />
        </div>
        {/* Side accent */}
        <div style={{ position: "absolute", left: 0, top: "20%", width: "15%", height: "60%", overflow: "hidden" }}>
          <img src={mag.pageImages.hipotesis || IMG.blueprint} alt="" className="w-full h-full object-cover" style={{ borderTopRightRadius: 16, borderBottomRightRadius: 16 }} />
          <div className={`absolute inset-0 bg-gradient-to-r ${mag.theme.coverGrad} opacity-30`} style={{ borderTopRightRadius: 16, borderBottomRightRadius: 16 }} />
        </div>
      </div>
    </Page>
  );
}

/* P15 RESULTADOS ESPERADOS */
function P15({ mag }: { mag: Magazine }) {
  return (
    <Page num={15} bg={mag.theme.pageBg}>
      <div style={pad} className="h-full flex flex-col">
        <div style={{ display: "flex", alignItems: "center", gap: "2cqw", marginBottom: "2.5cqw" }}>
          <div className={`bg-gradient-to-b ${mag.theme.primary}`} style={{ width: 5, height: "5.5cqw", borderRadius: 4 }} />
          <div>
            <p style={{ ...caption(mag.theme.primarySolid), fontSize: "1.2cqw" }}>Capítulo 10</p>
            <h2 style={heading(3, mag.theme.primarySolid)}>Resultados Esperados</h2>
          </div>
        </div>
        {/* Data visualization mockup */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "3cqw", flex: 1 }}>
          <div>
            {/* Bar chart mockup */}
            <div style={{ background: "white", borderRadius: 12, padding: "2.5cqw", border: `1px solid ${mag.theme.primarySolid}15`, marginBottom: "2cqw" }}>
              <p style={{ ...heading(1.6, mag.theme.primarySolid), marginBottom: "1.5cqw" }}>Mejora proyectada por indicador</p>
              {[{ l: "Iluminación natural", v: 85 }, { l: "Ventilación", v: 72 }, { l: "Confort térmico", v: 68 }, { l: "Accesibilidad", v: 55 }, { l: "Satisfacción", v: 90 }].map(bar => (
                <div key={bar.l} style={{ marginBottom: "1.2cqw" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.4cqw" }}>
                    <span style={{ fontFamily: B, fontSize: "1.3cqw", color: "#475569" }}>{bar.l}</span>
                    <span style={{ fontFamily: F, fontWeight: 700, fontSize: "1.3cqw", color: mag.theme.primarySolid }}>{bar.v}%</span>
                  </div>
                  <div style={{ height: "1cqw", borderRadius: 99, background: `${mag.theme.primarySolid}15`, overflow: "hidden" }}>
                    <div className={`bg-gradient-to-r ${mag.theme.primary}`} style={{ height: "100%", width: `${bar.v}%`, borderRadius: 99 }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div>
            <div style={{ borderRadius: 12, overflow: "hidden", height: "45%", marginBottom: "2cqw", position: "relative" }}>
              <img src={mag.pageImages.resultados || IMG.charts} alt="" className="w-full h-full object-cover" />
            </div>
            {getDocText(mag.docContent, 9, 11, [
              "Los resultados esperados incluyen un incremento promedio del 35% en los indicadores de habitabilidad evaluados, con especial impacto en iluminación natural y satisfacción del usuario.",
              "Adicionalmente, se proyecta una reducción del 20% en costos de consumo energético gracias a la implementación de sistemas pasivos de climatización y el aprovechamiento de materiales locales en la construcción.",
            ]).slice(0, 3).map((text, i) => (
              <p key={i} style={{ ...body(), marginBottom: "1.4cqw" }}>{text}</p>
            ))}
          </div>
        </div>
      </div>
    </Page>
  );
}

/* P16 CONCLUSIONES + BIBLIOGRAFÍA */
function P16({ mag }: { mag: Magazine }) {
  return (
    <Page num={16} bg={mag.theme.pageBg}>
      <div style={pad} className="h-full flex flex-col">
        {/* Top image */}
        <div style={{ height: "18%", borderRadius: 12, overflow: "hidden", marginBottom: "2.5cqw", position: "relative" }}>
          <img src={mag.pageImages.conclusiones || IMG.graduation} alt="" className="w-full h-full object-cover" />
          <div className={`absolute inset-0 bg-gradient-to-r ${mag.theme.coverGrad} opacity-25`} />
        </div>
        <div style={{ flex: 1, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4cqw" }}>
          <div>
            <h2 style={{ ...heading(2.8, mag.theme.primarySolid), marginBottom: "2cqw" }}>Conclusiones</h2>
            {getDocText(mag.docContent, -3, undefined, [
              "Las estrategias de diseño sostenible demuestran ser viables y efectivas para mejorar la habitabilidad en contextos de alta densidad urbana latinoamericana.",
              "Los sistemas pasivos y materiales locales reducen significativamente los costos de construcción y mantenimiento sin sacrificar la calidad espacial ni el confort del usuario.",
              "Se recomienda la incorporación de estos lineamientos en las normativas locales de construcción, planificación urbana y políticas públicas de vivienda social.",
            ]).slice(0, 4).map((text, i, arr) => (
              <p key={i} style={{ ...body(), marginBottom: i < arr.length - 1 ? "1.4cqw" : undefined }}>{text}</p>
            ))}
          </div>
          <div>
            <h2 style={{ ...heading(2.8, mag.theme.primarySolid), marginBottom: "2cqw" }}>Bibliografía</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1.2cqw" }}>
              {[
                { a: "García, R.", y: "2022", t: "Diseño Sostenible en Latinoamérica: Perspectivas y Desafíos.", p: "Ed. Académica" },
                { a: "Hernández, M.", y: "2021", t: "Habitabilidad y calidad de vida en contextos urbanos.", p: "Revista de Arquitectura, 14(2), 45-62" },
                { a: "López, J.", y: "2023", t: "Sistemas pasivos de climatización en vivienda social.", p: "Journal of Sustainable Design" },
                { a: "Martínez, C.", y: "2020", t: "Urbanismo Social: El caso de Medellín.", p: "Universidad Nacional" },
                { a: "Aravena, A.", y: "2016", t: "Vivienda incremental y diseño participativo.", p: "Pritzker Architecture Prize" },
                { a: "Ramírez, P.", y: "2024", t: "Participación comunitaria en procesos de diseño habitacional.", p: "Cuadernos de Vivienda, 8(1)" },
              ].map(ref => (
                <p key={ref.a} style={{ fontFamily: B, fontSize: "1.4cqw", lineHeight: 1.6, color: "#475569" }}>
                  <strong style={{ color: "#1e293b" }}>{ref.a}</strong> ({ref.y}). <em>{ref.t}</em> {ref.p}.
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Page>
  );
}

/* P17 CONTRAPORTADA */
function P17({ mag }: { mag: Magazine }) {
  return (
    <Page num={17} bg="#0f172a" showLogo={false}>
      <img src={mag.backImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
      <div className={`absolute inset-0 bg-gradient-to-t ${mag.theme.coverGrad} opacity-70`} />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-white" style={pad}>
        <div style={{ width: "10cqw", height: "10cqw", fontSize: "4cqw", marginBottom: "3cqw" }}>
          <CUNLogoInline />
        </div>
        <p style={{ fontFamily: F, fontWeight: 600, fontSize: "1.6cqw", color: "rgba(255,255,255,0.6)", letterSpacing: "0.25em", textTransform: "uppercase", marginBottom: "2cqw" }}>
          Corporación Unificada Nacional
        </p>
        <div className={`bg-gradient-to-r ${mag.theme.primary}`} style={{ height: 3, width: "7cqw", borderRadius: 4, marginBottom: "3cqw", opacity: 0.5 }} />
        <p style={{ fontFamily: B, fontSize: "1.4cqw", color: "rgba(255,255,255,0.4)", lineHeight: 1.8, maxWidth: "75%" }}>
          Documento académico. Propiedad intelectual del autor y la institución.<br />
          Queda prohibida su reproducción total o parcial sin autorización escrita.<br />
          © 2026 CUN – Corporación Unificada Nacional de Educación Superior.
        </p>
      </div>
    </Page>
  );
}

/* ════════════════════════════════════════ */
const PAGE_RENDERERS = [P1, P2, P3, P4, P5, P6, P7, P8, P9, P10, P11, P12, P13, P14, P15, P16, P17];
const PAGE_LABELS = [
  "Portada", "Contenidos", "Introducción", "Marco Teórico I", "Marco Teórico II",
  "Glosario I", "Glosario II", "Problemática", "Pregunta", "Estado del Arte I",
  "Estado del Arte II", "Metodología", "Propuesta", "Hipótesis", "Resultados",
  "Conclusiones", "Contraportada",
];

function makeDefaultMag(): Magazine {
  return {
    id: "default",
    title: "Espacios Habitables y Diseño Sostenible",
    subtitle: "Investigación Aplicada · Ciclo 2026-A",
    author: "Carlos A. Herrera",
    date: "Marzo 2026",
    theme: MAG_THEMES[0],
    coverImage: IMG.city,
    backImage: IMG.man,
    pageImages: {
      toc: IMG.interior, intro: IMG.library, marco: IMG.green, marcoVisual: IMG.aerial,
      glossaryImg: IMG.rooftop, problema: IMG.construction, pregunta: IMG.eyes,
      arteVisual: IMG.community, metodo: IMG.lab, propuesta: IMG.woman,
      hipotesis: IMG.blueprint, resultados: IMG.charts, conclusiones: IMG.graduation,
    },
  };
}

/* ════════════════════════════════════════
   PDF-STYLE VIEWER WITH ZOOM
   ════════════════════════════════════════ */
const ZOOM_STEPS = [0.25, 0.33, 0.5, 0.67, 0.75, 1, 1.25, 1.5, 2];

function MagViewer({ mag, onBack }: { mag: Magazine; onBack: () => void }) {
  const [zoom, setZoom] = useState(0.5);
  const [mode, setMode] = useState<"scroll" | "flip">("scroll");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [flipPage, setFlipPage] = useState(0);
  const [flipping, setFlipping] = useState(false);
  const [flipDir, setFlipDir] = useState<"next" | "prev">("next");
  const [flipProgress, setFlipProgress] = useState(0);
  const animRef = useRef<number>(0);

  /* Auto-fit zoom on mount */
  useEffect(() => {
    const vw = window.innerWidth - 80;
    const fit = vw / PW;
    setZoom(Math.min(fit, 0.85));
  }, []);

  const zoomIn = () => setZoom(z => { const next = ZOOM_STEPS.find(s => s > z + 0.01); return next || z; });
  const zoomOut = () => setZoom(z => { const prev = [...ZOOM_STEPS].reverse().find(s => s < z - 0.01); return prev || z; });
  const fitWidth = () => {
    const vw = (scrollRef.current?.clientWidth || window.innerWidth) - 48;
    setZoom(Math.min(vw / PW, 2));
  };

  /* Flipbook logic */
  const canFlipNext = flipPage < PAGE_RENDERERS.length - 2;
  const canFlipPrev = flipPage > 0;

  const doFlip = useCallback((dir: "next" | "prev") => {
    if (flipping) return;
    if (dir === "next" && !canFlipNext) return;
    if (dir === "prev" && !canFlipPrev) return;
    setFlipping(true);
    setFlipDir(dir);
    setFlipProgress(0);
    const start = performance.now();
    function tick(now: number) {
      const p = Math.min((now - start) / 600, 1);
      const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      setFlipProgress(ease);
      if (p < 1) { animRef.current = requestAnimationFrame(tick); }
      else {
        setFlipping(false);
        setFlipProgress(0);
        setFlipPage(prev => dir === "next" ? Math.min(prev + 2, PAGE_RENDERERS.length - 1) : Math.max(prev - 2, 0));
      }
    }
    animRef.current = requestAnimationFrame(tick);
  }, [flipping, canFlipNext, canFlipPrev]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (mode === "flip") {
        if (e.key === "ArrowRight") doFlip("next");
        if (e.key === "ArrowLeft") doFlip("prev");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doFlip, mode]);

  const flipAngle = flipProgress * 180;
  const leftIdx = flipPage;
  const rightIdx = flipPage + 1 < PAGE_RENDERERS.length ? flipPage + 1 : -1;
  const nextLeftIdx = Math.min(flipPage + 2, PAGE_RENDERERS.length - 1);
  const nextRightIdx = nextLeftIdx + 1 < PAGE_RENDERERS.length ? nextLeftIdx + 1 : -1;
  const prevLeftIdx = Math.max(flipPage - 2, 0);
  const prevRightIdx = prevLeftIdx + 1 < PAGE_RENDERERS.length ? prevLeftIdx + 1 : -1;

  return (
    <GlassBackground variant="blue">
      <div className="relative z-10 flex flex-col h-screen">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/[0.08] bg-white/[0.03] backdrop-blur-xl flex-wrap gap-2">
          <button onClick={onBack} className="flex items-center gap-2 text-white/50 hover:text-white/80 transition-colors text-sm">
            <ArrowLeft className="w-4 h-4" /> Volver
          </button>

          <div className="flex items-center gap-1.5">
            <FlatBadge color="blue">{mag.theme.name}</FlatBadge>
            <span className="text-white/50 text-sm truncate max-w-[180px]" style={{ fontFamily: F }}>{mag.title}</span>
          </div>

          <div className="flex items-center gap-1">
            {/* Mode toggle */}
            <div className="flex bg-white/[0.07] rounded-lg overflow-hidden border border-white/[0.1] mr-2">
              <button
                onClick={() => setMode("scroll")}
                className={`px-3 py-1.5 text-xs transition-colors ${mode === "scroll" ? "bg-white/15 text-white" : "text-white/40 hover:text-white/70"}`}
              >
                Scroll
              </button>
              <button
                onClick={() => setMode("flip")}
                className={`px-3 py-1.5 text-xs transition-colors ${mode === "flip" ? "bg-white/15 text-white" : "text-white/40 hover:text-white/70"}`}
              >
                Flipbook
              </button>
            </div>

            {/* Zoom controls */}
            <button onClick={zoomOut} className="p-1.5 rounded-lg text-white/50 hover:text-white/80 hover:bg-white/[0.07] transition-colors">
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs text-white/50 min-w-[44px] text-center" style={{ fontFamily: F }}>{Math.round(zoom * 100)}%</span>
            <button onClick={zoomIn} className="p-1.5 rounded-lg text-white/50 hover:text-white/80 hover:bg-white/[0.07] transition-colors">
              <ZoomIn className="w-4 h-4" />
            </button>
            <button onClick={fitWidth} className="p-1.5 rounded-lg text-white/50 hover:text-white/80 hover:bg-white/[0.07] transition-colors" title="Ajustar al ancho">
              <Maximize className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Content area */}
        {mode === "scroll" ? (
          <div ref={scrollRef} className="flex-1 overflow-auto" style={{ background: "rgba(0,0,0,0.2)" }}>
            <div className="flex flex-col items-center gap-6 py-6 px-4">
              {PAGE_RENDERERS.map((Pg, i) => (
                <div
                  key={i}
                  style={{
                    transform: `scale(${zoom})`,
                    transformOrigin: "top center",
                    width: PW * zoom,
                    height: PH * zoom,
                  }}
                >
                  <Pg mag={mag} />
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col overflow-hidden" style={{ background: "rgba(0,0,0,0.2)" }}>
            {/* Flip controls */}
            <div className="flex items-center justify-center gap-5 py-3">
              <button onClick={() => doFlip("prev")} disabled={!canFlipPrev || flipping} className="p-2 rounded-lg bg-white/[0.07] border border-white/[0.1] text-white/60 disabled:opacity-20 hover:bg-white/[0.14] transition-colors">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm text-white/50 min-w-[100px] text-center" style={{ fontFamily: F }}>
                {leftIdx + 1}{rightIdx >= 0 ? `–${rightIdx + 1}` : ""} / {PAGE_RENDERERS.length}
              </span>
              <button onClick={() => doFlip("next")} disabled={!canFlipNext || flipping} className="p-2 rounded-lg bg-white/[0.07] border border-white/[0.1] text-white/60 disabled:opacity-20 hover:bg-white/[0.14] transition-colors">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Flipbook spread */}
            <div className="flex-1 flex items-start justify-center overflow-auto px-4 pb-4" style={{ perspective: 2400 }}>
              <div style={{ display: "flex", gap: 2, transform: `scale(${zoom})`, transformOrigin: "top center" }}>
                {/* Under pages (revealed during flip) */}
                {flipping && (
                  <div style={{ position: "absolute", display: "flex", gap: 2 }}>
                    {(() => {
                      const lIdx = flipDir === "next" ? nextLeftIdx : prevLeftIdx;
                      const rIdx = flipDir === "next" ? nextRightIdx : prevRightIdx;
                      const L = PAGE_RENDERERS[lIdx]; const R = rIdx >= 0 ? PAGE_RENDERERS[rIdx] : null;
                      return (<><L mag={mag} />{R ? <R mag={mag} /> : <div style={{ width: PW, height: PH, background: "rgba(255,255,255,0.03)" }} />}</>);
                    })()}
                  </div>
                )}

                {/* Left page */}
                <div style={{
                  transformStyle: "preserve-3d",
                  ...(flipping && flipDir === "prev" ? { transform: `rotateY(${flipAngle}deg)`, transformOrigin: "right center", zIndex: 10, backfaceVisibility: "hidden" as const } : {}),
                  boxShadow: flipping && flipDir === "prev" ? `rgba(0,0,0,${0.3 * flipProgress}) -4px 0 20px` : "0 4px 20px rgba(0,0,0,0.3)",
                }}>
                  {(() => { const C = PAGE_RENDERERS[leftIdx]; return <C mag={mag} />; })()}
                </div>

                {/* Right page */}
                <div style={{
                  transformStyle: "preserve-3d",
                  ...(flipping && flipDir === "next" ? { transform: `rotateY(-${flipAngle}deg)`, transformOrigin: "left center", zIndex: 10, backfaceVisibility: "hidden" as const } : {}),
                  boxShadow: flipping && flipDir === "next" ? `rgba(0,0,0,${0.3 * flipProgress}) 4px 0 20px` : "0 4px 20px rgba(0,0,0,0.3)",
                }}>
                  {rightIdx >= 0 ? (() => { const C = PAGE_RENDERERS[rightIdx]; return <C mag={mag} />; })() : <div style={{ width: PW, height: PH, background: "rgba(255,255,255,0.03)" }} />}
                </div>
              </div>
            </div>

            {/* Thumbnail bar */}
            <div className="px-4 pb-3">
              <div className="flex gap-1.5 overflow-x-auto pb-1.5 px-1">
                {PAGE_LABELS.map((label, i) => {
                  const active = i === leftIdx || i === rightIdx;
                  return (
                    <button
                      key={i}
                      onClick={() => { if (!flipping) { setFlipPage(i % 2 === 0 ? i : Math.max(0, i - 1)); } }}
                      className={`flex-shrink-0 flex flex-col items-center gap-0.5 p-1 rounded transition-all ${active ? "ring-1.5 ring-blue-400 bg-white/10" : "hover:bg-white/[0.05]"}`}
                    >
                      <div className="w-8 h-11 rounded border border-white/[0.08] flex items-center justify-center" style={{ background: `${mag.theme.primarySolid}10` }}>
                        <span className="text-[7px] text-white/40">{i + 1}</span>
                      </div>
                      <span className="text-[7px] text-white/35 whitespace-nowrap">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </GlassBackground>
  );
}

/* ═══���════════════════════════════════════
   MAIN EXPORT
   ════════════════════════════════════════ */
export function MagazineView({ backPath, breadcrumb }: { backPath?: string; breadcrumb?: string }) {
  const [magazines, setMagazines] = useState<Magazine[]>([makeDefaultMag()]);
  const [activeMag, setActiveMag] = useState<Magazine | null>(null);
  const [showUploader, setShowUploader] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleUpload = async (files: File[]) => {
    setGenerating(true);
    setShowUploader(false);

    const file = files[0];
    let docContent: ParsedDocument | undefined;

    // Try to parse DOCX content
    try {
      if (file.name.toLowerCase().match(/\.docx?$/)) {
        docContent = await parseDocx(file);
      }
    } catch (err) {
      console.error("Error parsing DOCX:", err);
    }

    const name = docContent?.title || file.name.replace(/\.(pdf|docx?)$/i, "").replace(/[_-]/g, " ");
    const themeIndex = magazines.length % MAG_THEMES.length;
    const imgKeys = Object.keys(IMG) as (keyof typeof IMG)[];
    const off = magazines.length * 3;
    const pick = (n: number) => IMG[imgKeys[(off + n) % imgKeys.length]];

    const newMag: Magazine = {
      id: `mag-${Date.now()}`,
      title: name,
      subtitle: docContent
        ? `${docContent.sections.length} secciones · ${docContent.paragraphs.length} párrafos`
        : `Documento generado · ${new Date().toLocaleDateString("es-ES", { month: "long", year: "numeric" })}`,
      author: "Autor del documento",
      date: new Date().toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }),
      theme: MAG_THEMES[themeIndex],
      coverImage: pick(0), backImage: pick(1),
      pageImages: { toc: pick(2), intro: pick(3), marco: pick(4), marcoVisual: pick(5), glossaryImg: pick(6), problema: pick(7), pregunta: pick(8), arteVisual: pick(9), metodo: pick(10), propuesta: pick(11), hipotesis: pick(12), resultados: pick(13), conclusiones: pick(14) },
      docContent,
    };
    setMagazines(prev => [...prev, newMag]);
    setGenerating(false);
  };

  if (activeMag) return <MagViewer mag={activeMag} onBack={() => setActiveMag(null)} />;

  return (
    <GlassBackground variant="blue">
      <SectionHeader title="Revista" description={breadcrumb || "Maquetación editorial dinámica · CUN"} icon={BookOpen} gradientColors="from-blue-500 to-indigo-600" backPath={backPath} backLabel="Volver a materias" />
      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <button
            onClick={() => setShowUploader(!showUploader)}
            disabled={generating}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : showUploader ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            <span>{generating ? "Generando revista..." : showUploader ? "Cerrar" : "Nueva revista"}</span>
          </button>
        </div>

        {showUploader && (
          <div className="mb-8">
            <GlassCard className="p-4 mb-4">
              <p className="text-sm text-white/70">
                <strong className="text-white/90">Sube un documento DOCX</strong> y el sistema extraerá el contenido para distribuirlo automáticamente en las 17 páginas de la revista con diseño editorial profesional.
              </p>
            </GlassCard>
            <FileUploader acceptedFormats={[".doc", ".docx"]} onUpload={handleUpload} title="Subir documento DOCX para generar revista" />
          </div>
        )}

        {generating && (
          <GlassCard className="p-8 mb-8 flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-blue-400 animate-spin" />
            <p className="text-white/70">Generando revista editorial...</p>
            <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full animate-pulse" style={{ width: "70%" }} />
            </div>
          </GlassCard>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {magazines.map(mag => (
            <GlassCard key={mag.id} hover className="overflow-hidden group">
              <div className="relative h-56 overflow-hidden">
                <img src={mag.coverImage} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                <div className={`absolute inset-0 bg-gradient-to-t ${mag.theme.coverGrad}`} style={{ opacity: 0.7 }} />
                <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center text-white">
                  <div style={{ width: 32, height: 32, border: "1px solid rgba(255,255,255,0.3)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 10 }}>
                    <span style={{ fontFamily: F, fontWeight: 700, fontSize: 7 }}>CUN</span>
                  </div>
                  <h3 className="text-sm md:text-base" style={{ fontFamily: F, fontWeight: 700, lineHeight: 1.3 }}>{mag.title}</h3>
                  <p className="text-[10px] text-white/50 mt-1">{mag.subtitle}</p>
                </div>
                <div className={`absolute top-3 right-3 w-3 h-3 rounded-full bg-gradient-to-br ${mag.theme.primary}`} />
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-sm text-white">{mag.author}</p>
                    <p className="text-xs text-white/30">{mag.date} · {PAGE_RENDERERS.length} págs{mag.docContent ? " · DOCX" : ""}</p>
                  </div>
                  <FlatBadge color="blue">{mag.theme.name}</FlatBadge>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setActiveMag(mag)} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-600/30 border border-blue-500/30 rounded-lg text-blue-300 text-xs hover:bg-blue-600/50 transition-colors">
                    <Eye className="w-3.5 h-3.5" /> Ver revista
                  </button>
                  {mag.id !== "default" && (
                    <button onClick={() => setMagazines(prev => prev.filter(m => m.id !== mag.id))} className="px-3 py-2 bg-red-600/20 border border-red-500/20 rounded-lg text-red-300 text-xs hover:bg-red-600/40 transition-colors">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </GlassCard>
          ))}
          <div onClick={() => setShowUploader(true)} className="flex flex-col items-center justify-center border-2 border-dashed border-white/[0.1] rounded-2xl h-80 cursor-pointer hover:border-white/[0.2] hover:bg-white/[0.03] transition-all group">
            <Plus className="w-10 h-10 text-white/15 group-hover:text-white/30 transition-colors" />
            <p className="text-sm text-white/20 mt-2 group-hover:text-white/40 transition-colors">Crear nueva revista</p>
          </div>
        </div>
      </div>
    </GlassBackground>
  );
}
