import { useState, useMemo, useEffect } from "react";
import {
  Brain, Upload, X, CheckCircle2, XCircle, Trophy, RotateCcw, ChevronRight,
  Loader2, Clock, Target, Sparkles, Settings, User, Hash, Repeat, ToggleLeft, ToggleRight, History, Trash2
} from "lucide-react";
import { SectionHeader } from "./SectionHeader";
import { FileUploader } from "./FileUploader";
import { GlassBackground, GlassCard, FlatBadge } from "./GlassBackground";
import {
  parseDocx, generateTrivia, THEME_CONFIG,
  type TriviaQuestion, type TriviaTheme, type QuestionType
} from "./docxParser";

const M = "var(--font-montserrat)";
const N = "var(--font-nunito)";

/* ── LOCALSTORAGE PERSISTENCE ── */
interface TriviaResult {
  id: string;
  triviaId: string;
  triviaName: string;
  studentName: string;
  score: number;
  total: number;
  grade: number; // 0-5 scale
  correctAnswers: number[];
  wrongAnswers: number[];
  date: string;
  elapsed: number;
}

function loadResults(): TriviaResult[] {
  try { return JSON.parse(localStorage.getItem("trivia_results") || "[]"); } catch { return []; }
}
function saveResult(r: TriviaResult) {
  const results = loadResults();
  results.push(r);
  localStorage.setItem("trivia_results", JSON.stringify(results));
}
function getResultsForTrivia(triviaId: string): TriviaResult[] {
  return loadResults().filter(r => r.triviaId === triviaId);
}
function clearAllResults() {
  localStorage.removeItem("trivia_results");
}

/* ── TYPES ── */
interface TriviaSet {
  id: string;
  name: string;
  docTitle: string;
  questions: TriviaQuestion[];
  theme: TriviaTheme;
  createdAt: string;
  allowRetake: boolean;
}

type Phase = "list" | "config" | "playing" | "review" | "history";

const QUESTION_COUNTS = [5, 10, 15, 20, 25, 30];

const THEME_COLORS: Record<TriviaTheme, string> = {
  literaria: "from-purple-500 to-violet-600",
  contextual: "from-[#7eba00] to-[#06793e]",
  narrativa: "from-[#18345c] to-[#072240]",
  conceptual: "from-amber-500 to-orange-600",
  critica: "from-rose-500 to-pink-600",
};

const QTYPE_ICONS: Record<QuestionType, string> = {
  multiple_choice: "📋",
  true_false: "✅",
  fill_blank: "✏️",
  matching: "🔗",
};
const QTYPE_LABELS: Record<QuestionType, string> = {
  multiple_choice: "Opción múltiple",
  true_false: "Verdadero/Falso",
  fill_blank: "Completar",
  matching: "Emparejar",
};

export function TriviaView({ backPath, breadcrumb }: { backPath?: string; breadcrumb?: string }) {
  const [showUploader, setShowUploader] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [triviaSets, setTriviaSets] = useState<TriviaSet[]>([]);
  const [phase, setPhase] = useState<Phase>("list");

  // Config state
  const [pendingDoc, setPendingDoc] = useState<ReturnType<typeof parseDocx> extends Promise<infer T> ? T : never | null>(null as any);
  const [configTheme, setConfigTheme] = useState<TriviaTheme>("contextual");
  const [configCount, setConfigCount] = useState(15);
  const [configName, setConfigName] = useState("");
  const [configRetake, setConfigRetake] = useState(true);

  // Quiz state
  const [activeSet, setActiveSet] = useState<TriviaSet | null>(null);
  const [studentName, setStudentName] = useState("");
  const [showNamePrompt, setShowNamePrompt] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [startTime, setStartTime] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  // History state
  const [historyTriviaId, setHistoryTriviaId] = useState<string | null>(null);

  const handleUpload = async (files: File[]) => {
    setGenerating(true);
    setShowUploader(false);
    try {
      const file = files[0];
      if (file?.name.toLowerCase().match(/\.docx?$/)) {
        const doc = await parseDocx(file);
        setPendingDoc(doc);
        setConfigName(doc.title);
        setPhase("config");
      }
    } catch (err) { console.error(err); }
    setGenerating(false);
  };

  const createTrivia = () => {
    if (!pendingDoc) return;
    const questions = generateTrivia(pendingDoc, configCount, configTheme);
    if (questions.length === 0) return;
    const set: TriviaSet = {
      id: `trivia-${Date.now()}`,
      name: configName || `Parcial: ${pendingDoc.title}`,
      docTitle: pendingDoc.title,
      questions,
      theme: configTheme,
      createdAt: new Date().toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" }),
      allowRetake: configRetake,
    };
    setTriviaSets(prev => [...prev, set]);
    setPendingDoc(null);
    setPhase("list");
  };

  const beginQuiz = (set: TriviaSet) => {
    // Check if retake is allowed
    const results = getResultsForTrivia(set.id);
    if (!set.allowRetake && results.length > 0) return; // blocked
    setActiveSet(set);
    setShowNamePrompt(true);
  };

  const startQuiz = () => {
    if (!activeSet || !studentName.trim()) return;
    setShowNamePrompt(false);
    setPhase("playing");
    setCurrentQ(0);
    setAnswers(new Array(activeSet.questions.length).fill(null));
    setSelectedOpt(null);
    setRevealed(false);
    setStartTime(Date.now());
    setElapsed(0);
  };

  const confirmAnswer = () => {
    if (selectedOpt === null) return;
    setRevealed(true);
    setAnswers(prev => { const u = [...prev]; u[currentQ] = selectedOpt; return u; });
  };

  const nextQuestion = () => {
    if (!activeSet) return;
    if (currentQ < activeSet.questions.length - 1) {
      setCurrentQ(p => p + 1);
      setSelectedOpt(null);
      setRevealed(false);
    } else {
      const el = Math.floor((Date.now() - startTime) / 1000);
      setElapsed(el);
      setPhase("review");
    }
  };

  const score = useMemo(() => {
    if (!activeSet) return 0;
    return answers.reduce((acc: number, ans, i) =>
      acc + (ans === activeSet.questions[i]?.correctIndex ? 1 : 0), 0);
  }, [answers, activeSet]);

  // Grade on 0-5 scale
  const grade5 = activeSet ? parseFloat(((score / activeSet.questions.length) * 5).toFixed(1)) : 0;

  // Save result when entering review
  useEffect(() => {
    if (phase === "review" && activeSet && studentName.trim()) {
      const correct: number[] = [];
      const wrong: number[] = [];
      answers.forEach((a, i) => {
        if (a === activeSet.questions[i]?.correctIndex) correct.push(i);
        else wrong.push(i);
      });
      saveResult({
        id: `res-${Date.now()}`,
        triviaId: activeSet.id,
        triviaName: activeSet.name,
        studentName: studentName.trim(),
        score,
        total: activeSet.questions.length,
        grade: grade5,
        correctAnswers: correct,
        wrongAnswers: wrong,
        date: new Date().toLocaleString("es-ES"),
        elapsed,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const backToList = () => {
    setPhase("list");
    setActiveSet(null);
    setShowNamePrompt(false);
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  /* ═══════ NAME PROMPT MODAL ═══════ */
  if (showNamePrompt) {
    return (
      <GlassBackground variant="green">
        <div className="min-h-screen flex items-center justify-center relative z-10 px-4">
          <GlassCard className="p-8 max-w-md w-full">
            <div className="text-center mb-6">
              <User className="w-12 h-12 text-[#7eba00] mx-auto mb-3" />
              <h2 className="text-xl text-white mb-1" style={{ fontFamily: M, fontWeight: 700 }}>Identificación</h2>
              <p className="text-sm text-white/50" style={{ fontFamily: N }}>Ingresa tu nombre para registrar los resultados</p>
            </div>
            <input
              value={studentName}
              onChange={e => setStudentName(e.target.value)}
              placeholder="Nombre completo del estudiante"
              className="w-full px-4 py-3 bg-white/[0.07] border border-white/[0.12] rounded-xl text-white placeholder:text-white/25 outline-none focus:border-emerald-500/50 mb-4"
              style={{ fontFamily: N }}
              onKeyDown={e => e.key === "Enter" && startQuiz()}
              autoFocus
            />
            <div className="flex gap-3">
              <button onClick={() => { setShowNamePrompt(false); setActiveSet(null); }}
                className="flex-1 px-4 py-2.5 bg-white/[0.06] border border-white/[0.1] rounded-xl text-white/50 text-sm hover:bg-white/[0.12] transition-colors">
                Cancelar
              </button>
              <button onClick={startQuiz} disabled={!studentName.trim()}
                className="flex-1 px-4 py-2.5 bg-emerald-600 rounded-xl text-white text-sm hover:bg-emerald-700 transition-colors disabled:opacity-30">
                Comenzar
              </button>
            </div>
          </GlassCard>
        </div>
      </GlassBackground>
    );
  }

  /* ═══════ CONFIG VIEW ═══════ */
  if (phase === "config" && pendingDoc) {
    return (
      <GlassBackground variant="green">
        <div className="min-h-screen relative z-10 px-4 py-8">
          <div className="container mx-auto max-w-3xl">
            <button onClick={() => { setPhase("list"); setPendingDoc(null); }}
              className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm transition-colors mb-6">
              <X className="w-4 h-4" /> Cancelar
            </button>

            <GlassCard className="p-8">
              <div className="flex items-center gap-3 mb-6">
                <Settings className="w-6 h-6 text-[#7eba00]" />
                <h2 className="text-xl text-white" style={{ fontFamily: M, fontWeight: 700 }}>Configurar Trivia</h2>
              </div>

              <p className="text-sm text-white/50 mb-6" style={{ fontFamily: N }}>
                Documento: <strong className="text-white/80">{pendingDoc.title}</strong> · {pendingDoc.sections.length} secciones · {pendingDoc.paragraphs.length} párrafos
              </p>

              {/* Name */}
              <div className="mb-5">
                <label className="text-xs text-white/50 mb-1.5 block" style={{ fontFamily: M, fontWeight: 600 }}>Nombre de la trivia</label>
                <input value={configName} onChange={e => setConfigName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-white/[0.06] border border-white/[0.1] rounded-xl text-white placeholder:text-white/25 outline-none focus:border-emerald-500/50"
                  style={{ fontFamily: N }}
                />
              </div>

              {/* Theme */}
              <div className="mb-5">
                <label className="text-xs text-white/50 mb-2 block" style={{ fontFamily: M, fontWeight: 600 }}>Temática</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(Object.keys(THEME_CONFIG) as TriviaTheme[]).map(key => (
                    <button
                      key={key}
                      onClick={() => setConfigTheme(key)}
                      className={`p-3 rounded-xl border text-left transition-all ${configTheme === key
                        ? "border-[#7eba00]/50 bg-[#7eba00]/10"
                        : "border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06]"
                      }`}
                    >
                      <p className="text-sm text-white" style={{ fontFamily: M, fontWeight: 600 }}>{THEME_CONFIG[key].name}</p>
                      <p className="text-[10px] text-white/35 mt-0.5" style={{ fontFamily: N }}>{THEME_CONFIG[key].style}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Question count */}
              <div className="mb-5">
                <label className="text-xs text-white/50 mb-2 block" style={{ fontFamily: M, fontWeight: 600 }}>
                  <Hash className="w-3 h-3 inline mr-1" />Cantidad de preguntas
                </label>
                <div className="flex gap-2 flex-wrap">
                  {QUESTION_COUNTS.map(n => (
                    <button key={n}
                      onClick={() => setConfigCount(n)}
                      className={`px-4 py-2 rounded-lg text-sm transition-all ${configCount === n
                        ? "bg-emerald-600 text-white"
                        : "bg-white/[0.06] text-white/50 border border-white/[0.08] hover:bg-white/[0.12]"
                      }`} style={{ fontFamily: M, fontWeight: 600 }}>
                      {n}
                    </button>
                  ))}
                </div>
              </div>

              {/* Allow retake */}
              <div className="mb-8">
                <label className="text-xs text-white/50 mb-2 block" style={{ fontFamily: M, fontWeight: 600 }}>
                  <Repeat className="w-3 h-3 inline mr-1" />¿Permitir repetir la trivia?
                </label>
                <button onClick={() => setConfigRetake(!configRetake)}
                  className="flex items-center gap-3 px-4 py-3 bg-white/[0.05] border border-white/[0.1] rounded-xl hover:bg-white/[0.08] transition-colors w-full">
                  {configRetake
                    ? <ToggleRight className="w-6 h-6 text-[#7eba00]" />
                    : <ToggleLeft className="w-6 h-6 text-white/30" />
                  }
                  <span className="text-sm text-white/70" style={{ fontFamily: N }}>
                    {configRetake ? "Sí, los estudiantes pueden repetir" : "No, solo un intento permitido"}
                  </span>
                </button>
              </div>

              {/* Question types preview */}
              <div className="mb-6 p-4 bg-white/[0.03] rounded-xl border border-white/[0.06]">
                <p className="text-xs text-white/40 mb-2" style={{ fontFamily: M, fontWeight: 600 }}>Tipos de preguntas incluidos:</p>
                <div className="flex flex-wrap gap-2">
                  {(["multiple_choice", "true_false", "fill_blank", "matching"] as QuestionType[]).map(t => (
                    <span key={t} className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/[0.05] border border-white/[0.08] rounded-full text-xs text-white/50">
                      <span>{QTYPE_ICONS[t]}</span> {QTYPE_LABELS[t]}
                    </span>
                  ))}
                </div>
              </div>

              <button onClick={createTrivia}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors">
                <Sparkles className="w-4 h-4" />
                <span style={{ fontFamily: M, fontWeight: 600 }}>Generar Trivia ({configCount} preguntas)</span>
              </button>
            </GlassCard>
          </div>
        </div>
      </GlassBackground>
    );
  }

  /* ═══════ PLAYING VIEW ═══════ */
  if (activeSet && phase === "playing") {
    const q = activeSet.questions[currentQ];
    const isCorrect = selectedOpt === q.correctIndex;

    return (
      <GlassBackground variant="green">
        <div className="min-h-screen flex flex-col relative z-10">
          {/* Top bar */}
          <div className="backdrop-blur-xl bg-white/[0.04] border-b border-white/[0.06] px-6 py-3">
            <div className="container mx-auto max-w-4xl flex items-center justify-between flex-wrap gap-2">
              <button onClick={backToList} className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm transition-colors">
                <X className="w-4 h-4" /> Salir
              </button>
              <div className="flex items-center gap-2">
                <span className="text-white/40 text-xs" style={{ fontFamily: N }}>{studentName}</span>
                <span className="text-white/60 text-sm" style={{ fontFamily: M }}>{activeSet.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <FlatBadge color="blue">{currentQ + 1} / {activeSet.questions.length}</FlatBadge>
                <FlatBadge color="green">{score} correctas</FlatBadge>
              </div>
            </div>
          </div>

          {/* Progress */}
          <div className="h-1 bg-white/[0.06]">
            <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-500 transition-all duration-300"
              style={{ width: `${((currentQ + 1) / activeSet.questions.length) * 100}%` }} />
          </div>

          {/* Question */}
          <div className="flex-1 flex items-center justify-center px-4 py-8">
            <div className="w-full max-w-3xl">
              <div className="flex items-center gap-2 mb-4">
                <FlatBadge color="purple">{q.topic}</FlatBadge>
                <span className="text-[10px] px-2 py-0.5 bg-white/[0.05] rounded-full text-white/30 border border-white/[0.06]">
                  {QTYPE_ICONS[q.type]} {QTYPE_LABELS[q.type]}
                </span>
                <span className="text-xs text-white/25">Pregunta {currentQ + 1}</span>
              </div>

              <GlassCard className="p-8 mb-6">
                <p className="text-lg text-white whitespace-pre-line" style={{ fontFamily: N, lineHeight: 1.8 }}>
                  {q.question}
                </p>
              </GlassCard>

              <div className="grid gap-3 mb-6">
                {q.options.map((opt, i) => {
                  let optClass = "bg-white/[0.05] border-white/[0.1] hover:bg-white/[0.1] hover:border-white/[0.2]";
                  if (revealed) {
                    if (i === q.correctIndex) optClass = "bg-[#7eba00]/20 border-[#7eba00]/50";
                    else if (i === selectedOpt) optClass = "bg-red-500/20 border-red-500/50";
                    else optClass = "bg-white/[0.03] border-white/[0.05] opacity-50";
                  } else if (selectedOpt === i) {
                    optClass = "bg-blue-500/20 border-blue-500/50 ring-1 ring-blue-400/30";
                  }
                  return (
                    <button key={i} onClick={() => !revealed && setSelectedOpt(i)}
                      className={`flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${optClass}`}>
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        revealed && i === q.correctIndex ? "bg-[#7eba00]" :
                        revealed && i === selectedOpt ? "bg-red-500" :
                        selectedOpt === i ? "bg-blue-500" : "bg-white/[0.08]"
                      }`}>
                        <span className="text-sm text-white" style={{ fontFamily: M, fontWeight: 700 }}>
                          {String.fromCharCode(65 + i)}
                        </span>
                      </div>
                      <span className="text-white/80 flex-1" style={{ fontFamily: N }}>{opt}</span>
                      {revealed && i === q.correctIndex && <CheckCircle2 className="w-5 h-5 text-[#7eba00] ml-auto flex-shrink-0" />}
                      {revealed && i === selectedOpt && i !== q.correctIndex && <XCircle className="w-5 h-5 text-red-400 ml-auto flex-shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {revealed && (
                <GlassCard className={`p-5 mb-6 ${isCorrect ? "border-emerald-500/30" : "border-red-500/30"}`}>
                  <div className="flex items-start gap-3">
                    {isCorrect ? <CheckCircle2 className="w-5 h-5 text-[#7eba00] mt-0.5 flex-shrink-0" /> : <XCircle className="w-5 h-5 text-red-400 mt-0.5 flex-shrink-0" />}
                    <div>
                      <p className={`text-sm mb-1 ${isCorrect ? "text-[#7eba00]" : "text-red-400"}`} style={{ fontFamily: M, fontWeight: 600 }}>
                        {isCorrect ? "¡Correcto!" : "Incorrecto"}
                      </p>
                      <p className="text-sm text-white/60" style={{ fontFamily: N, lineHeight: 1.6 }}>{q.explanation}</p>
                    </div>
                  </div>
                </GlassCard>
              )}

              <div className="flex justify-end gap-3">
                {!revealed ? (
                  <button onClick={confirmAnswer} disabled={selectedOpt === null}
                    className="flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 transition-colors disabled:opacity-30 disabled:cursor-not-allowed">
                    <Target className="w-4 h-4" />
                    <span style={{ fontFamily: M, fontWeight: 600 }}>Confirmar</span>
                  </button>
                ) : (
                  <button onClick={nextQuestion}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors">
                    <span style={{ fontFamily: M, fontWeight: 600 }}>
                      {currentQ < activeSet.questions.length - 1 ? "Siguiente" : "Ver resultados"}
                    </span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </GlassBackground>
    );
  }

  /* ═══════ RESULTS VIEW ═══════ */
  if (activeSet && phase === "review") {
    const total = activeSet.questions.length;
    const pct = Math.round((score / total) * 100);
    const gradeLabel = grade5 >= 4.5 ? "Excelente" : grade5 >= 3.5 ? "Aprobado" : grade5 >= 2.5 ? "Regular" : "Reprobado";
    const gradeColor = grade5 >= 4.5 ? "text-[#7eba00]" : grade5 >= 3.5 ? "text-[#18345c]" : grade5 >= 2.5 ? "text-amber-400" : "text-red-400";
    const gradeBg = grade5 >= 4.5 ? "from-[#7eba00]/20 to-[#06793e]/20" : grade5 >= 3.5 ? "from-[#18345c]/20 to-[#072240]/20" : grade5 >= 2.5 ? "from-amber-500/20 to-orange-500/20" : "from-red-500/20 to-pink-500/20";

    return (
      <GlassBackground variant="green">
        <div className="min-h-screen relative z-10 px-4 py-8">
          <div className="container mx-auto max-w-4xl">
            <button onClick={backToList} className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm transition-colors mb-8">
              <X className="w-4 h-4" /> Volver al listado
            </button>

            {/* Score card */}
            <GlassCard className={`p-10 text-center mb-8 bg-gradient-to-br ${gradeBg}`}>
              <Trophy className={`w-16 h-16 mx-auto mb-4 ${gradeColor}`} />
              <p className="text-sm text-white/40 mb-1" style={{ fontFamily: N }}>{studentName}</p>
              <h2 className="text-3xl text-white mb-2" style={{ fontFamily: M, fontWeight: 700 }}>{gradeLabel}</h2>

              {/* Big grade */}
              <div className="flex items-end justify-center gap-1 mb-4">
                <span className={`text-6xl ${gradeColor}`} style={{ fontFamily: M, fontWeight: 800 }}>{grade5}</span>
                <span className="text-2xl text-white/30 mb-2" style={{ fontFamily: M }}>/5.0</span>
              </div>

              <div className="flex items-center justify-center gap-6 text-white/50 text-sm flex-wrap">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#7eba00]" />
                  <span>{score} correctas</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="w-4 h-4 text-red-400" />
                  <span>{total - score} incorrectas</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{formatTime(elapsed)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4" />
                  <span>{pct}% acierto</span>
                </div>
              </div>

              <div className="flex justify-center gap-3 mt-8">
                {activeSet.allowRetake && (
                  <button onClick={() => beginQuiz(activeSet)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors">
                    <RotateCcw className="w-4 h-4" /> Reintentar
                  </button>
                )}
                <button onClick={backToList}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.08] text-white/70 text-sm rounded-lg hover:bg-white/[0.15] transition-colors border border-white/[0.1]">
                  Volver
                </button>
              </div>
            </GlassCard>

            {/* Detailed review */}
            <h3 className="text-lg text-white/70 mb-4" style={{ fontFamily: M, fontWeight: 600 }}>Revisión detallada</h3>
            <div className="space-y-3">
              {activeSet.questions.map((q, i) => {
                const userAns = answers[i];
                const correct = userAns === q.correctIndex;
                return (
                  <GlassCard key={q.id} className={`p-5 ${correct ? "border-emerald-500/20" : "border-red-500/20"}`}>
                    <div className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${correct ? "bg-[#7eba00]/20" : "bg-red-500/20"}`}>
                        {correct ? <CheckCircle2 className="w-4 h-4 text-[#7eba00]" /> : <XCircle className="w-4 h-4 text-red-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] px-1.5 py-0.5 bg-white/[0.05] rounded text-white/30">{QTYPE_ICONS[q.type]} {QTYPE_LABELS[q.type]}</span>
                        </div>
                        <p className="text-sm text-white/80 whitespace-pre-line mb-2" style={{ fontFamily: N }}>{q.question}</p>
                        <div className="flex flex-wrap gap-2 text-xs">
                          <span className={`px-2 py-1 rounded ${correct ? "bg-[#7eba00]/20 text-[#7eba00]" : "bg-red-500/20 text-red-400"}`}>
                            Tu respuesta: {userAns !== null ? q.options[userAns] : "Sin responder"}
                          </span>
                          {!correct && (
                            <span className="px-2 py-1 rounded bg-[#7eba00]/10 text-[#7eba00]">
                              Correcta: {q.options[q.correctIndex]}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                );
              })}
            </div>
          </div>
        </div>
      </GlassBackground>
    );
  }

  /* ═══════ HISTORY VIEW ═══════ */
  if (phase === "history") {
    const results = historyTriviaId ? getResultsForTrivia(historyTriviaId) : loadResults();
    const triviaTitle = historyTriviaId ? triviaSets.find(s => s.id === historyTriviaId)?.name || "Trivia" : "Todas las trivias";

    return (
      <GlassBackground variant="green">
        <div className="min-h-screen relative z-10 px-4 py-8">
          <div className="container mx-auto max-w-5xl">
            <button onClick={() => { setPhase("list"); setHistoryTriviaId(null); }}
              className="flex items-center gap-2 text-white/40 hover:text-white/70 text-sm transition-colors mb-6">
              <X className="w-4 h-4" /> Volver
            </button>

            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <History className="w-6 h-6 text-emerald-400" />
                <h2 className="text-xl text-white" style={{ fontFamily: M, fontWeight: 700 }}>Historial · {triviaTitle}</h2>
              </div>
              {results.length > 0 && (
                <button onClick={() => { clearAllResults(); setPhase("list"); }}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600/20 border border-red-500/20 rounded-lg text-red-300 text-xs hover:bg-red-600/40 transition-colors">
                  <Trash2 className="w-3 h-3" /> Limpiar historial
                </button>
              )}
            </div>

            {results.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.08]">
                      {["Estudiante", "Trivia", "Nota", "Correctas", "Incorrectas", "Tiempo", "Fecha"].map(h => (
                        <th key={h} className="text-left text-white/40 py-3 px-3" style={{ fontFamily: M, fontWeight: 600, fontSize: "11px" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {results.map(r => {
                      const gc = r.grade >= 4.5 ? "text-emerald-400" : r.grade >= 3.5 ? "text-blue-400" : r.grade >= 2.5 ? "text-amber-400" : "text-red-400";
                      return (
                        <tr key={r.id} className="border-b border-white/[0.04] hover:bg-white/[0.03]">
                          <td className="py-3 px-3 text-white/80" style={{ fontFamily: N }}>{r.studentName}</td>
                          <td className="py-3 px-3 text-white/50 max-w-[150px] truncate" style={{ fontFamily: N }}>{r.triviaName}</td>
                          <td className={`py-3 px-3 ${gc}`} style={{ fontFamily: M, fontWeight: 700 }}>{r.grade}/5.0</td>
                          <td className="py-3 px-3 text-emerald-400">{r.correctAnswers.length}</td>
                          <td className="py-3 px-3 text-red-400">{r.wrongAnswers.length}</td>
                          <td className="py-3 px-3 text-white/40">{formatTime(r.elapsed)}</td>
                          <td className="py-3 px-3 text-white/30 text-xs">{r.date}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-center py-16">
                <History className="w-16 h-16 text-white/10 mx-auto mb-4" />
                <p className="text-white/30" style={{ fontFamily: N }}>No hay resultados registrados</p>
              </div>
            )}
          </div>
        </div>
      </GlassBackground>
    );
  }

  /* ═══════ LIST VIEW ═══════ */
  return (
    <GlassBackground variant="green">
      <SectionHeader
        title="Trivias"
        description={breadcrumb || "Parciales temáticos generados desde documentos"}
        icon={Brain}
        gradientColors="from-emerald-500 to-teal-600"
        backPath={backPath}
        backLabel="Volver a materias"
      />

      <div className="container mx-auto px-4 py-8 max-w-7xl relative z-10">
        <div className="flex flex-wrap items-center gap-3 mb-8">
          <button onClick={() => setShowUploader(!showUploader)} disabled={generating}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-600 text-white text-sm rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50">
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : showUploader ? <X className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
            <span>{generating ? "Procesando..." : showUploader ? "Cerrar" : "Generar trivia desde DOCX"}</span>
          </button>
          <button onClick={() => setPhase("history")}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/[0.06] border border-white/[0.1] text-white/50 text-sm rounded-lg hover:bg-white/[0.12] hover:text-white/70 transition-colors">
            <History className="w-4 h-4" /> Historial de notas
          </button>
        </div>

        {showUploader && (
          <div className="mb-8">
            <GlassCard className="p-5 mb-4">
              <div className="flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm text-white/90 mb-1" style={{ fontFamily: M, fontWeight: 600 }}>Generador de parciales temáticos</h3>
                  <p className="text-sm text-white/60" style={{ fontFamily: N, lineHeight: 1.6 }}>
                    Sube un <strong className="text-white/80">.docx</strong> y configura la temática, cantidad de preguntas, y reglas de reintento. Se generarán preguntas de opción múltiple, verdadero/falso, completar y emparejar.
                  </p>
                </div>
              </div>
            </GlassCard>
            <FileUploader acceptedFormats={[".doc", ".docx"]} onUpload={handleUpload} title="Subir documento DOCX para generar trivia" />
          </div>
        )}

        {generating && (
          <GlassCard className="p-8 mb-8 flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 text-emerald-400 animate-spin" />
            <p className="text-white/70">Analizando documento...</p>
          </GlassCard>
        )}

        {triviaSets.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {triviaSets.map(set => {
              const results = getResultsForTrivia(set.id);
              const blocked = !set.allowRetake && results.length > 0;
              const lastGrade = results.length > 0 ? results[results.length - 1].grade : null;
              return (
                <GlassCard key={set.id} hover className="overflow-hidden group">
                  <div className={`h-36 bg-gradient-to-br ${THEME_COLORS[set.theme]} opacity-20 flex flex-col items-center justify-center relative`}>
                    <Brain className="w-12 h-12 text-white/40 group-hover:text-white/60 transition-colors" />
                    <div className="mt-2 flex gap-1.5">
                      <FlatBadge color="green">{set.questions.length} preguntas</FlatBadge>
                      <FlatBadge color="purple">{THEME_CONFIG[set.theme].name}</FlatBadge>
                    </div>
                    {!set.allowRetake && (
                      <div className="absolute top-2 right-2">
                        <span className="text-[9px] px-1.5 py-0.5 bg-red-500/20 border border-red-500/30 rounded text-red-300">1 intento</span>
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    <h3 className="text-base text-white mb-1 line-clamp-1" style={{ fontFamily: M, fontWeight: 600 }}>{set.name}</h3>
                    <p className="text-xs text-white/30 mb-1" style={{ fontFamily: N }}>Basado en: {set.docTitle}</p>
                    <p className="text-xs text-white/25 mb-2">{set.createdAt}</p>

                    {/* Question type badges */}
                    <div className="flex flex-wrap gap-1 mb-3">
                      {Array.from(new Set(set.questions.map(q => q.type))).map(t => (
                        <span key={t} className="text-[9px] px-1.5 py-0.5 rounded-full bg-white/[0.05] text-white/35 border border-white/[0.06]">
                          {QTYPE_ICONS[t]} {QTYPE_LABELS[t]}
                        </span>
                      ))}
                    </div>

                    {/* Last grade */}
                    {lastGrade !== null && (
                      <div className="flex items-center gap-2 mb-3 p-2 bg-white/[0.03] rounded-lg border border-white/[0.06]">
                        <Trophy className={`w-4 h-4 ${lastGrade >= 3.5 ? "text-emerald-400" : lastGrade >= 2.5 ? "text-amber-400" : "text-red-400"}`} />
                        <span className="text-xs text-white/50" style={{ fontFamily: N }}>
                          Última nota: <strong className={`${lastGrade >= 3.5 ? "text-emerald-400" : lastGrade >= 2.5 ? "text-amber-400" : "text-red-400"}`}>{lastGrade}/5.0</strong>
                        </span>
                        <button onClick={() => { setHistoryTriviaId(set.id); setPhase("history"); }}
                          className="ml-auto text-[9px] text-white/30 hover:text-white/60 underline">
                          Ver historial
                        </button>
                      </div>
                    )}

                    <div className="flex gap-2">
                      <button
                        onClick={() => beginQuiz(set)}
                        disabled={blocked}
                        className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                          blocked
                            ? "bg-white/[0.04] border border-white/[0.06] text-white/20 cursor-not-allowed"
                            : "bg-emerald-600/30 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-600/50"
                        }`}
                      >
                        <Brain className="w-4 h-4" />
                        {blocked ? "Completada" : "Iniciar parcial"}
                      </button>
                      <button onClick={() => setTriviaSets(prev => prev.filter(s => s.id !== set.id))}
                        className="px-3 py-2.5 bg-red-600/20 border border-red-500/20 rounded-lg text-red-300 text-xs hover:bg-red-600/40 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </GlassCard>
              );
            })}
          </div>
        ) : !showUploader && !generating && (
          <div className="text-center py-20">
            <Brain className="w-20 h-20 text-white/10 mx-auto mb-4" />
            <h3 className="text-2xl text-white/40 mb-2" style={{ fontFamily: M }}>No hay trivias</h3>
            <p className="text-white/25 mb-6" style={{ fontFamily: N }}>Sube un documento DOCX para generar un parcial temático</p>
            <button onClick={() => setShowUploader(true)}
              className="px-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors">
              <span style={{ fontFamily: M, fontWeight: 600 }}>Crear primera trivia</span>
            </button>
          </div>
        )}
      </div>
    </GlassBackground>
  );
}