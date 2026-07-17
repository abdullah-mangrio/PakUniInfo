import { lazy, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import ExploreUniversities from "./pages/ExploreUniversities";
import Layout from "./Layout";
import AdminRoute from "./components/AdminRoute";
import LoadingSpinner from "./components/LoadingSpinner";
import { APP_ROUTE_PATHS } from "./config/routes";

// These two should already exist in your project:
import AdminLogin from "./pages/AdminLogin";
import NotFound from "./pages/NotFound";

const AdminUniversities = lazy(() => import("./pages/AdminUniversities"));
const UniversityDetails = lazy(() => import("./pages/UniversityDetails"));
const Compare = lazy(() => import("./pages/Compare"));
const Guidance = lazy(() => import("./pages/Guidance"));
const About = lazy(() => import("./pages/About"));
const Shortlist = lazy(() => import("./pages/Shortlist"));

export function AppRoutes() {
  return (
    <Layout>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          {/* Public pages */}
          <Route path={APP_ROUTE_PATHS.home} element={<Home />} />
          <Route
            path={APP_ROUTE_PATHS.universities}
            element={<ExploreUniversities />}
          />
          <Route
            path={APP_ROUTE_PATHS.universityDetails}
            element={<UniversityDetails />}
          />
          <Route path={APP_ROUTE_PATHS.shortlist} element={<Shortlist />} />
          <Route path={APP_ROUTE_PATHS.compare} element={<Compare />} />
          <Route path={APP_ROUTE_PATHS.guidance} element={<Guidance />} />
          <Route path={APP_ROUTE_PATHS.about} element={<About />} />

          {/* Admin auth + panel */}
          <Route path={APP_ROUTE_PATHS.admin} element={<AdminLogin />} />
          <Route path={APP_ROUTE_PATHS.adminLogin} element={<AdminLogin />} />
          <Route
            path={APP_ROUTE_PATHS.adminUniversities}
            element={
              <AdminRoute>
                <AdminUniversities />
              </AdminRoute>
            }
          />

          {/* 404 catch-all */}
          <Route path={APP_ROUTE_PATHS.notFound} element={<NotFound />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}

function App() {
  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}

export default App;
