import mammoth from "mammoth";

export interface ParsedDocument {
  title: string;
  fullText: string;
  paragraphs: string[];
  headings: string[];
  sections: { heading: string; content: string[] }[];
}

/**
 * Parse a DOCX file and extract structured content.
 */
export async function parseDocx(file: File): Promise<ParsedDocument> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  const rawText = result.value;

  // Split into lines, filter empty
  const lines = rawText.split("\n").map(l => l.trim()).filter(Boolean);

  // Heuristic: lines that are short (<100 chars), all-caps or end without period → likely headings
  const headings: string[] = [];
  const paragraphs: string[] = [];

  for (const line of lines) {
    const isHeading =
      (line.length < 100 && (line === line.toUpperCase() || !line.endsWith("."))) ||
      line.length < 40;
    if (isHeading && line.length > 2) {
      headings.push(line);
    }
    paragraphs.push(line);
  }

  // Group into sections by detected headings
  const sections: { heading: string; content: string[] }[] = [];
  let currentSection: { heading: string; content: string[] } = { heading: "Inicio", content: [] };

  for (const line of lines) {
    if (headings.includes(line) && line.length < 80) {
      if (currentSection.content.length > 0 || sections.length === 0) {
        if (currentSection.content.length > 0) sections.push(currentSection);
        currentSection = { heading: line, content: [] };
      } else {
        currentSection.heading = line;
      }
    } else {
      currentSection.content.push(line);
    }
  }
  if (currentSection.content.length > 0) sections.push(currentSection);

  // Title: first heading or filename
  const title = headings[0] || file.name.replace(/\.docx?$/i, "").replace(/[_-]/g, " ");

  return {
    title,
    fullText: rawText,
    paragraphs,
    headings,
    sections: sections.length > 0 ? sections : [{ heading: title, content: paragraphs }],
  };
}

/**
 * Generate trivia questions from document content with multiple question types.
 */
export type QuestionType = "multiple_choice" | "true_false" | "fill_blank" | "matching";

export interface TriviaQuestion {
  id: string;
  type: QuestionType;
  question: string;
  options: string[];
  correctIndex: number;
  /** For matching: pairs of [term, definition] */
  matchPairs?: [string, string][];
  explanation: string;
  topic: string;
}

export type TriviaTheme = "literaria" | "contextual" | "narrativa" | "conceptual" | "critica";

const THEME_CONFIG: Record<TriviaTheme, { name: string; prefix: string; style: string }> = {
  literaria: { name: "Literaria", prefix: "Según el texto", style: "Analiza desde una perspectiva literaria y textual" },
  contextual: { name: "Contextual", prefix: "En el contexto descrito", style: "Relaciona el contenido con su contexto práctico" },
  narrativa: { name: "Narrativa", prefix: "De acuerdo con la lectura", style: "Sigue la narrativa y argumentación del documento" },
  conceptual: { name: "Conceptual", prefix: "Conceptualmente", style: "Evalúa la comprensión de definiciones y conceptos clave" },
  critica: { name: "Pensamiento Crítico", prefix: "Reflexionando sobre el tema", style: "Promueve el análisis crítico y la evaluación" },
};

export { THEME_CONFIG };

export function generateTrivia(doc: ParsedDocument, count = 15, theme: TriviaTheme = "contextual"): TriviaQuestion[] {
  const questions: TriviaQuestion[] = [];
  const sentences = doc.paragraphs
    .flatMap(p => p.split(/[.!?]+/).map(s => s.trim()))
    .filter(s => s.length > 30 && s.length < 300);

  if (sentences.length === 0) return [];

  const shuffled = [...sentences].sort(() => Math.random() - 0.5);
  const topicNames = doc.sections.map(s => s.heading).filter(h => h.length > 2);
  const getTopic = (i: number) => topicNames[i % Math.max(topicNames.length, 1)] || "General";
  const allWords = doc.paragraphs.join(" ").split(/\s+/).filter(w => w.length > 5 && /^[a-záéíóúüñ]/i.test(w));
  const uniqueWords = [...new Set(allWords.map(w => w.toLowerCase()))].map(w => w.charAt(0).toUpperCase() + w.slice(1));
  const themePrefix = THEME_CONFIG[theme].prefix;

  // Distribute question types
  const typeDistribution: QuestionType[] = [];
  for (let i = 0; i < count; i++) {
    const mod = i % 5;
    if (mod < 2) typeDistribution.push("multiple_choice");
    else if (mod === 2) typeDistribution.push("fill_blank");
    else if (mod === 3) typeDistribution.push("true_false");
    else typeDistribution.push("matching");
  }

  for (let i = 0; i < Math.min(count, shuffled.length); i++) {
    const sentence = shuffled[i];
    const words = sentence.split(/\s+/).filter(w => w.length > 5 && /^[a-záéíóúüñ]/i.test(w));
    const qType = typeDistribution[i % typeDistribution.length];

    if (qType === "multiple_choice" && words.length >= 2) {
      const targetWord = words[Math.floor(Math.random() * words.length)];
      const distractors = uniqueWords
        .filter(w => w.toLowerCase() !== targetWord.toLowerCase())
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);
      while (distractors.length < 3) {
        distractors.push(["concepto", "elemento", "proceso", "sistema"][distractors.length % 4]);
      }
      const options = [targetWord, ...distractors.slice(0, 3)].sort(() => Math.random() - 0.5);
      questions.push({
        id: `q-${i}`,
        type: "multiple_choice",
        question: `${themePrefix}, ¿cuál palabra completa correctamente la siguiente afirmación?\n\n"${sentence.replace(new RegExp(escapeRegex(targetWord), "i"), "________")}"`,
        options,
        correctIndex: options.indexOf(targetWord),
        explanation: `La respuesta correcta es "${targetWord}". Oración completa: "${sentence}".`,
        topic: getTopic(i),
      });
    } else if (qType === "fill_blank" && words.length >= 2) {
      const targetWord = words[Math.floor(Math.random() * words.length)];
      const blanked = sentence.replace(new RegExp(escapeRegex(targetWord), "i"), "________");
      const distractors = uniqueWords.filter(w => w.toLowerCase() !== targetWord.toLowerCase()).sort(() => Math.random() - 0.5).slice(0, 3);
      while (distractors.length < 3) distractors.push(["análisis", "estructura", "método", "resultado"][distractors.length % 4]);
      const options = [targetWord, ...distractors.slice(0, 3)].sort(() => Math.random() - 0.5);
      questions.push({
        id: `q-${i}`,
        type: "fill_blank",
        question: `Completa el espacio en blanco:\n\n"${blanked}"`,
        options,
        correctIndex: options.indexOf(targetWord),
        explanation: `La palabra correcta es "${targetWord}".`,
        topic: getTopic(i),
      });
    } else if (qType === "matching") {
      // Create a matching question using section headings and their content
      const availSections = doc.sections.filter(s => s.content.length > 0 && s.heading.length > 3);
      if (availSections.length >= 2) {
        const selected = availSections.sort(() => Math.random() - 0.5).slice(0, 4);
        const pairs: [string, string][] = selected.map(s => [
          s.heading.length > 30 ? s.heading.slice(0, 30) + "…" : s.heading,
          s.content[0].length > 60 ? s.content[0].slice(0, 60) + "…" : s.content[0],
        ]);
        // For scoring, we present shuffled definitions as options and the first pair as the question
        const pair = pairs[0];
        const definitions = pairs.map(p => p[1]).sort(() => Math.random() - 0.5);
        questions.push({
          id: `q-${i}`,
          type: "matching",
          question: `${themePrefix}, ¿cuál descripción corresponde al concepto?\n\n🔑 "${pair[0]}"`,
          options: definitions,
          correctIndex: definitions.indexOf(pair[1]),
          matchPairs: pairs,
          explanation: `"${pair[0]}" se define como: "${pair[1]}".`,
          topic: getTopic(i),
        });
      } else {
        // Fallback to true/false
        const isTrue = Math.random() > 0.5;
        const modSentence = isTrue ? sentence : negateSentence(sentence);
        questions.push({
          id: `q-${i}`, type: "true_false",
          question: `¿Verdadero o Falso?\n\n${themePrefix}: "${modSentence}"`,
          options: ["Verdadero", "Falso"],
          correctIndex: isTrue ? 0 : 1,
          explanation: `La afirmación es ${isTrue ? "VERDADERA" : "FALSA"}. Texto original: "${sentence}".`,
          topic: getTopic(i),
        });
      }
    } else {
      // true_false or fallback
      const isTrue = Math.random() > 0.5;
      const modSentence = isTrue ? sentence : negateSentence(sentence);
      questions.push({
        id: `q-${i}`,
        type: "true_false",
        question: `¿Verdadero o Falso?\n\n${themePrefix}: "${modSentence}"`,
        options: ["Verdadero", "Falso"],
        correctIndex: isTrue ? 0 : 1,
        explanation: `La afirmación es ${isTrue ? "VERDADERA" : "FALSA"}. Texto original: "${sentence}".`,
        topic: getTopic(i),
      });
    }
  }

  return questions;
}

function negateSentence(s: string): string {
  return s.replace(/\b(es|son|fue|será|tiene|pueden|debe)\b/i, (m) => {
    const neg: Record<string, string> = { es: "no es", son: "no son", fue: "no fue", será: "no será", tiene: "no tiene", pueden: "no pueden", debe: "no debe" };
    return neg[m.toLowerCase()] || `no ${m}`;
  });
}

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Generate flashcards from document content.
 * Each flashcard has a question/fill-in-blank on front and answer on back.
 */
export interface Flashcard {
  id: string;
  front: string;
  back: string;
  topic: string;
}

export function generateFlashcards(doc: ParsedDocument, count = 15): Flashcard[] {
  const flashcards: Flashcard[] = [];
  const sentences = doc.paragraphs
    .flatMap(p => p.split(/[.!?]+/).map(s => s.trim()))
    .filter(s => s.length > 30 && s.length < 300);

  if (sentences.length === 0) return [];

  const shuffled = [...sentences].sort(() => Math.random() - 0.5);
  const topicNames = doc.sections.map(s => s.heading).filter(h => h.length > 2);
  const getTopic = (i: number) => topicNames[i % Math.max(topicNames.length, 1)] || "General";
  const allWords = doc.paragraphs.join(" ").split(/\s+/).filter(w => w.length > 5 && /^[a-záéíóúüñ]/i.test(w));
  const uniqueWords = [...new Set(allWords.map(w => w.toLowerCase()))].map(w => w.charAt(0).toUpperCase() + w.slice(1));

  for (let i = 0; i < Math.min(count, shuffled.length); i++) {
    const sentence = shuffled[i];
    const words = sentence.split(/\s+/).filter(w => w.length > 5 && /^[a-záéíóúüñ]/i.test(w));

    if (words.length >= 2) {
      // Choose a random important word to blank out
      const targetWord = words[Math.floor(Math.random() * words.length)];
      const blanked = sentence.replace(new RegExp(escapeRegex(targetWord), "i"), "________");

      const questionTypes = [
        `Completa la siguiente frase:\n\n"${blanked}"`,
        `¿Qué palabra completa correctamente esta afirmación?\n\n"${blanked}"`,
        `Responde: ${blanked}`,
      ];

      const front = questionTypes[i % questionTypes.length];
      const back = `${targetWord}\n\n📖 Oración completa:\n"${sentence}"`;

      flashcards.push({
        id: `fc-${i}`,
        front,
        back,
        topic: getTopic(i),
      });
    } else {
      // Fallback: use entire sentence as question context
      const front = `¿Qué se menciona sobre ${getTopic(i)}?`;
      const back = sentence;
      flashcards.push({
        id: `fc-${i}`,
        front,
        back,
        topic: getTopic(i),
      });
    }
  }

  return flashcards;
}