import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminLayout from "./components/admin/AdminLayout.jsx";
import PublicLayout from "./components/public/PublicLayout.jsx";

const AdminLogin = lazy(() => import("./pages/admin/AdminLogin.jsx"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard.jsx"));

const Projects = lazy(() => import("./pages/admin/Projects.jsx"));
const NewProject = lazy(() => import("./pages/admin/NewProject.jsx"));
const EditProject = lazy(() => import("./pages/admin/EditProject.jsx"));
const MediaLibrary = lazy(() => import("./pages/admin/MediaLibrary.jsx"));

const Articles = lazy(() => import("./pages/admin/Articles.jsx"));
const NewArticle = lazy(() => import("./pages/admin/NewArticle.jsx"));
const EditArticle = lazy(() => import("./pages/admin/EditArticle.jsx"));

const Categories = lazy(() => import("./pages/admin/Categories.jsx"));

const Journals = lazy(() => import("./pages/admin/Journals.jsx"));
const NewJournal = lazy(() => import("./pages/admin/NewJournal.jsx"));
const EditJournal = lazy(() => import("./pages/admin/EditJournal.jsx"));

const SettingsPage = lazy(() => import("./pages/admin/Settings.jsx"));

const Home = lazy(() => import("./pages/public/Home.jsx"));
const PublicProjects = lazy(() => import("./pages/public/Projects.jsx"));
const ProjectDetails = lazy(() => import("./pages/public/ProjectDetails.jsx"));
const About = lazy(() => import("./pages/public/About.jsx"));
const Journal = lazy(() => import("./pages/public/Journal.jsx"));
const JournalEntry = lazy(() => import("./pages/public/JournalEntry.jsx"));
const PublicArticles = lazy(() => import("./pages/public/Articles.jsx"));
const ArticleDetails = lazy(() => import("./pages/public/ArticleDetails.jsx"));
const Contact = lazy(() => import("./pages/public/Contact.jsx"));

function App() {
  return (
    <Suspense fallback={<div className="app-loading">Loading...</div>}>
      <Routes>
        {/* PUBLIC WEBSITE */}

        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />

          <Route path="/projects" element={<PublicProjects />} />
          <Route path="/projects/:slug" element={<ProjectDetails />} />
          <Route path="/about" element={<About />} />
          <Route path="/journal" element={<Journal />} />
          <Route path="/journal/:slug" element={<JournalEntry />} />
          <Route path="/articles" element={<PublicArticles />} />
          <Route path="/articles/:slug" element={<ArticleDetails />} />
          <Route path="/contact" element={<Contact />} />
        </Route>

        {/* ADMIN AUTHENTICATION */}

        <Route path="/admin/login" element={<AdminLogin />} />

        {/* PROTECTED ADMIN */}

        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />

          <Route path="projects" element={<Projects />} />
          <Route path="projects/new" element={<NewProject />} />
          <Route path="projects/:id/edit" element={<EditProject />} />

          <Route path="articles" element={<Articles />} />
          <Route path="articles/new" element={<NewArticle />} />
          <Route path="articles/:id/edit" element={<EditArticle />} />

          <Route path="categories" element={<Categories />} />

          <Route path="journal" element={<Journals />} />
          <Route path="journal/new" element={<NewJournal />} />
          <Route path="journal/:id/edit" element={<EditJournal />} />

          <Route path="media" element={<MediaLibrary />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* FALLBACK */}

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
