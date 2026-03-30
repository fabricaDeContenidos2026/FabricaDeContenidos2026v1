/**
 * Wrapper that reads route params and passes the correct backPath
 * to each content view, so the "Volver" button goes to the subject page.
 */
import { useParams } from "react-router";
import { MagazineView } from "./MagazineView";
import { DidacticCardsView } from "./DidacticCardsView";
import { TriviaView } from "./TriviaView";
import { ResourcesView } from "./ResourcesView";
import { CAREERS } from "./CareersView";
import { SUBJECT_BANK } from "./SemestersView";

export function ContentRoute({ section }: { section: "revista" | "fichas" | "glosario" | "documentos" }) {
  const { careerId, semesterId, subjectId } = useParams();

  const career = CAREERS.find((c) => c.id === careerId);
  const semIdx = parseInt(semesterId || "1", 10) - 1;
  const subjects = SUBJECT_BANK[careerId || ""]?.[semIdx] || [];
  const subject = subjects.find((s) => s.id === subjectId);

  const backPath = `/carreras/${careerId}/semestre/${semesterId}`;
  const breadcrumb = `${career?.shortName || ""} · Sem ${(semIdx + 1)} · ${subject?.name || ""}`;

  switch (section) {
    case "revista":
      return <MagazineView backPath={backPath} breadcrumb={breadcrumb} />;
    case "fichas":
      return <DidacticCardsView backPath={backPath} breadcrumb={breadcrumb} />;
    case "glosario":
      return <TriviaView backPath={backPath} breadcrumb={breadcrumb} />;
    case "documentos":
      return <ResourcesView backPath={backPath} breadcrumb={breadcrumb} />;
  }
}
