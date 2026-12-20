import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Seo from "./components/Seo";
import HomePage from "./pages/HomePage";

const BlogsPage = lazy(() => import("./pages/BlogsPage"));
const DesignsPage = lazy(() => import("./pages/DesignsPage"));
const GalleryPage = lazy(() => import("./pages/GalleryPage"));
const PlacesPage = lazy(() => import("./pages/PlacesPage"));
const ProjectsPage = lazy(() => import("./pages/ProjectsPage"));

export default function App() {
  return (
    <Suspense fallback={null}>
      <Seo />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/blogs" element={<BlogsPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/places" element={<PlacesPage />} />
        <Route path="/designs" element={<DesignsPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/trial" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}
