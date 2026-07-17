import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CreateUniversityForm from "../components/admin/CreateUniversityForm";
import EditUniversityModal from "../components/admin/EditUniversityModal";
import UniversityAdminList from "../components/admin/UniversityAdminList";
import API_BASE_URL from "../config/api";

const PAGE_LIMIT = 100;

const getAuthHeaders = () => {
  const token = localStorage.getItem("adminToken");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

export default function AdminUniversities() {
  const navigate = useNavigate();
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingUniversity, setEditingUniversity] = useState(null);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  const redirectToLogin = useCallback(() => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  }, [navigate]);

  const fetchUniversities = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/universities?page=1&limit=${PAGE_LIMIT}&sortBy=name&sortOrder=asc`,
        { headers: getAuthHeaders() }
      );

      if (response.status === 401 || response.status === 403) {
        redirectToLogin();
        return;
      }

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();
      setUniversities(data.results || []);
    } catch (fetchError) {
      console.error("Error fetching universities (admin):", fetchError);
      setError(fetchError.message || "Failed to fetch universities.");
    } finally {
      setLoading(false);
    }
  }, [redirectToLogin]);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("adminToken")) navigate("/admin/login");
  }, [navigate]);

  useEffect(() => {
    fetchUniversities();
  }, [fetchUniversities]);

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    navigate("/admin/login");
  };

  const handleCreate = async (payload) => {
    try {
      setError("");
      const response = await fetch(`${API_BASE_URL}/api/universities`, {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      if (response.status === 401 || response.status === 403) {
        redirectToLogin();
        return false;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data.message || `Request failed with status ${response.status}`
        );
      }

      await fetchUniversities();
      return true;
    } catch (createError) {
      console.error("Error creating university:", createError);
      setError(createError.message || "Failed to create university.");
      return false;
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this university?"
    );
    if (!confirmDelete) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/universities/${id}`,
        {
          method: "DELETE",
          headers: getAuthHeaders(),
        }
      );

      if (response.status === 401 || response.status === 403) {
        redirectToLogin();
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data.message || `Delete failed with status ${response.status}`
        );
      }

      setUniversities((current) =>
        current.filter((university) => university._id !== id)
      );
    } catch (deleteError) {
      console.error("Error deleting university:", deleteError);
      alert(deleteError.message || "Failed to delete university.");
    }
  };

  const openEditModal = async (university) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/universities/${university._id}`
      );
      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      setEditingUniversity(await response.json());
    } catch (editLoadError) {
      console.error("Error loading university for editing:", editLoadError);
      alert(editLoadError.message || "Failed to load university details.");
    }
  };

  const handleUpdate = async (id, payload) => {
    const response = await fetch(`${API_BASE_URL}/api/universities/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });

    if (response.status === 401 || response.status === 403) {
      redirectToLogin();
      return false;
    }

    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      throw new Error(
        data.message || `Update failed with status ${response.status}`
      );
    }

    const updated = await response.json();
    setUniversities((current) =>
      current.map((university) =>
        university._id === updated._id ? updated : university
      )
    );
    return true;
  };

  return (
    <div>
      <header
        style={{
          marginBottom: "1.5rem",
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          alignItems: isMobile ? "flex-start" : "center",
          justifyContent: "space-between",
          gap: "0.8rem",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
          <h1
            style={{
              fontSize: "1.6rem",
              fontWeight: 700,
              color: "#0f172a",
              margin: 0,
            }}
          >
            Admin – Manage Universities
          </h1>
          <p
            style={{
              color: "#64748b",
              fontSize: "0.95rem",
              maxWidth: "40rem",
              margin: 0,
            }}
          >
            Create, view, edit and delete universities in the PakUniInfo
            database. This panel supports fees, admission info and images.
          </p>
        </div>

        <button
          onClick={handleLogout}
          style={{
            padding: "0.5rem 1.1rem",
            borderRadius: "999px",
            border: "1px solid rgba(148,163,184,0.8)",
            backgroundColor: "white",
            color: "#0f172a",
            fontWeight: 600,
            fontSize: "0.9rem",
            cursor: "pointer",
            boxShadow: "0 10px 22px rgba(15,23,42,0.12)",
            width: isMobile ? "100%" : "auto",
          }}
        >
          Logout
        </button>
      </header>

      <CreateUniversityForm
        isMobile={isMobile}
        error={error}
        onCreate={handleCreate}
      />

      <UniversityAdminList
        universities={universities}
        loading={loading}
        error={error}
        isMobile={isMobile}
        onEdit={openEditModal}
        onDelete={handleDelete}
      />

      {editingUniversity && (
        <EditUniversityModal
          university={editingUniversity}
          isMobile={isMobile}
          onClose={() => setEditingUniversity(null)}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  );
}
