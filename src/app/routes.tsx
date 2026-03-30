import { createBrowserRouter, Navigate } from "react-router";
import { LoginView } from "./components/LoginView";
import { CareersView } from "./components/CareersView";
import { SemestersView } from "./components/SemestersView";
import { SubjectsView } from "./components/SubjectsView";
import { ContentRoute } from "./components/ContentWrapper";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LoginView,
  },
  {
    path: "/carreras",
    Component: CareersView,
  },
  {
    path: "/carreras/:careerId",
    Component: SemestersView,
  },
  {
    path: "/carreras/:careerId/semestre/:semesterId",
    Component: SubjectsView,
  },
  {
    path: "/carreras/:careerId/semestre/:semesterId/materia/:subjectId/revista",
    element: <ContentRoute section="revista" />,
  },
  {
    path: "/carreras/:careerId/semestre/:semesterId/materia/:subjectId/fichas",
    element: <ContentRoute section="fichas" />,
  },
  {
    path: "/carreras/:careerId/semestre/:semesterId/materia/:subjectId/glosario",
    element: <ContentRoute section="glosario" />,
  },
  {
    path: "/carreras/:careerId/semestre/:semesterId/materia/:subjectId/documentos",
    element: <ContentRoute section="documentos" />,
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
