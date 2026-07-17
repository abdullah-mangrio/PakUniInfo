import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import API_BASE_URL from "../config/api";
import LoadingSpinner from "./LoadingSpinner";

export default function AdminRoute({ children }) {
  const [authStatus, setAuthStatus] = useState(() =>
    typeof window !== "undefined" && localStorage.getItem("adminToken")
      ? "checking"
      : "unauthorized"
  );

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (!token) return;

    const controller = new AbortController();
    let active = true;

    const verifyToken = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/admin/me`, {
          headers: { Authorization: `Bearer ${token}` },
          signal: controller.signal,
        });

        if (!active) return;

        if (!res.ok) {
          localStorage.removeItem("adminToken");
          setAuthStatus("unauthorized");
          return;
        }

        setAuthStatus("authorized");
      } catch (err) {
        if (err?.name === "AbortError" || !active) return;
        console.error("Admin session verification failed:", err);
        localStorage.removeItem("adminToken");
        setAuthStatus("unauthorized");
      }
    };

    verifyToken();
    return () => {
      active = false;
      controller.abort();
    };
  }, []);

  if (authStatus === "checking") {
    return (
      <div style={{ minHeight: "40vh", display: "grid", placeItems: "center" }}>
        <div style={{ textAlign: "center", color: "#475569" }}>
          <LoadingSpinner />
          <p>Verifying admin session...</p>
        </div>
      </div>
    );
  }

  if (authStatus === "unauthorized") {
    return <Navigate to="/admin/login" replace />;
  }

  return children;
}
