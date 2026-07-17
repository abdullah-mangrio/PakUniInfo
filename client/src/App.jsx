import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import ExploreUniversities from "./pages/ExploreUniversities";
import Layout from "./Layout";
import AdminRoute from "./components/AdminRoute";
import LoadingSpinner from "./components/LoadingSpinner";

// These two should already exist in your project:
import AdminLogin from "./pages/AdminLogin";
import NotFound from "./pages/NotFound";

const AdminUniversities = lazy(() => import("./pages/AdminUniversities"));
const UniversityDetails = lazy(() => import("./pages/UniversityDetails"));
const Compare = lazy(() => import("./pages/Compare"));
const Guidance = lazy(() => import("./pages/Guidance"));
const About = lazy(() => import("./pages/About"));
const Shortlist = lazy(() => import("./pages/Shortlist"));

function App() {
  return (
    <Router>
      <Layout>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Public pages */}
            <Route path="/" element={<Home />} />
            <Route path="/universities" element={<ExploreUniversities />} />
            <Route path="/universities/:id" element={<UniversityDetails />} />
            <Route path="/shortlist" element={<Shortlist />} />
            <Route path="/compare" element={<Compare />} />
            <Route path="/guidance" element={<Guidance />} />
            <Route path="/about" element={<About />} />

            {/* Admin auth + panel */}
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route
              path="/admin/universities"
              element={
                <AdminRoute>
                  <AdminUniversities />
                </AdminRoute>
              }
            />

            {/* 404 catch-all */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </Layout>
    </Router>
  );
}

export default App;
