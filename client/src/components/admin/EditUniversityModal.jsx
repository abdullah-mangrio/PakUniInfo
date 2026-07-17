import { useState } from "react";
import {
  formatAdmissionCycles,
  parseAdmissionCycles,
} from "../../utils/admissionCycles";

const createEditForm = (university) => ({
  name: university.name || "",
  city: university.city || "",
  province: university.province || "",
  location: university.location || "",
  ranking:
    typeof university.ranking === "number" && !Number.isNaN(university.ranking)
      ? String(university.ranking)
      : "",
  website: university.website || "",
  programs:
    Array.isArray(university.programs) && university.programs.length > 0
      ? university.programs.join(", ")
      : "",
  description: university.description || "",
  tuitionFeeMin:
    typeof university.tuitionFeeMin === "number"
      ? String(university.tuitionFeeMin)
      : "",
  tuitionFeeMax:
    typeof university.tuitionFeeMax === "number"
      ? String(university.tuitionFeeMax)
      : "",
  tuitionFeeCurrency: university.tuitionFeeCurrency || "PKR",
  tuitionFeeNote: university.tuitionFeeNote || "",
  admissionNotes: university.admissionNotes || "",
  admissionCyclesRaw: formatAdmissionCycles(university.admissionCycles),
  logoUrl: university.logoUrl || "",
  heroImageUrl: university.heroImageUrl || "",
  galleryImages:
    Array.isArray(university.galleryImages) && university.galleryImages.length > 0
      ? university.galleryImages.join(", ")
      : "",
});

export default function EditUniversityModal({
  university,
  isMobile,
  onClose,
  onUpdate,
}) {
  const [editForm, setEditForm] = useState(() => createEditForm(university));
  const [updating, setUpdating] = useState(false);
  const closeEditModal = onClose;

  const handleEditChange = (field, value) => {
    setEditForm((current) => ({ ...current, [field]: value }));
  };

  const handleUpdate = async (event) => {
    event.preventDefault();
    if (!university?._id) return;

    if (!editForm.name.trim()) return alert("Name is required");
    if (!editForm.location.trim()) return alert("Location is required");

    const payload = {
      name: editForm.name.trim(),
      city: editForm.city.trim() || null,
      province: editForm.province.trim() || null,
      location: editForm.location.trim(),
      website: editForm.website.trim() || null,
      description: editForm.description.trim() || null,
    };

    if (editForm.ranking.trim()) {
      const value = Number(editForm.ranking.trim());
      if (!Number.isNaN(value)) payload.ranking = value;
    } else {
      payload.ranking = null;
    }

    if (editForm.programs.trim()) {
      payload.programs = editForm.programs
        .split(",")
        .map((program) => program.trim())
        .filter(Boolean);
    }

    if (editForm.tuitionFeeMin.trim()) {
      const value = Number(editForm.tuitionFeeMin.trim());
      if (!Number.isNaN(value)) payload.tuitionFeeMin = value;
    } else {
      payload.tuitionFeeMin = null;
    }

    if (editForm.tuitionFeeMax.trim()) {
      const value = Number(editForm.tuitionFeeMax.trim());
      if (!Number.isNaN(value)) payload.tuitionFeeMax = value;
    } else {
      payload.tuitionFeeMax = null;
    }

    payload.tuitionFeeCurrency =
      editForm.tuitionFeeCurrency.trim() || null;
    payload.tuitionFeeNote = editForm.tuitionFeeNote.trim() || null;
    payload.admissionNotes = editForm.admissionNotes.trim() || null;

    const cycles = parseAdmissionCycles(editForm.admissionCyclesRaw);
    payload.admissionCycles = cycles || [];
    payload.logoUrl = editForm.logoUrl.trim() || null;
    payload.heroImageUrl = editForm.heroImageUrl.trim() || null;

    if (editForm.galleryImages.trim()) {
      payload.galleryImages = editForm.galleryImages
        .split(",")
        .map((url) => url.trim())
        .filter(Boolean);
    } else {
      payload.galleryImages = [];
    }

    try {
      setUpdating(true);
      const updated = await onUpdate(university._id, payload);
      if (updated) {
        onClose();
      } else {
        setUpdating(false);
      }
    } catch (error) {
      console.error("Error updating university:", error);
      alert(error.message || "Failed to update university.");
      setUpdating(false);
    }
  };

  return (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15,23,42,0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 50,
          }}
          onClick={closeEditModal}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(700px, 95vw)",
              maxHeight: "90vh",
              overflowY: "auto",
              borderRadius: "1rem",
              backgroundColor: "white",
              padding: isMobile ? "1rem 1.1rem" : "1.25rem 1.5rem",
              boxShadow: "0 25px 60px rgba(15,23,42,0.8)",
              boxSizing: "border-box",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "0.9rem",
              }}
            >
              <h2 style={{ margin: 0, fontSize: "1.1rem", fontWeight: 600, color: "#0f172a" }}>
                Edit university
              </h2>
              <button
                onClick={closeEditModal}
                style={{
                  border: "none",
                  background: "none",
                  fontSize: "1.2rem",
                  cursor: "pointer",
                  color: "#64748b",
                }}
              >
                ×
              </button>
            </div>

            <form
              onSubmit={handleUpdate}
              style={{
                display: "grid",
                gap: "0.75rem",
                gridTemplateColumns: isMobile
                  ? "minmax(0, 1fr)"
                  : "repeat(auto-fit, minmax(220px, 1fr))",
              }}
            >
              {/* Name */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Name *</label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => handleEditChange("name", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              {/* City */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>City</label>
                <input
                  type="text"
                  value={editForm.city}
                  onChange={(e) => handleEditChange("city", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              {/* Province */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Province</label>
                <input
                  type="text"
                  value={editForm.province}
                  onChange={(e) => handleEditChange("province", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              {/* Location */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Location *</label>
                <input
                  type="text"
                  value={editForm.location}
                  onChange={(e) => handleEditChange("location", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              {/* Ranking */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Ranking</label>
                <input
                  type="number"
                  value={editForm.ranking}
                  onChange={(e) => handleEditChange("ranking", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              {/* Website */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Website</label>
                <input
                  type="url"
                  value={editForm.website}
                  onChange={(e) => handleEditChange("website", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              {/* Programs */}
              <div
                style={{
                  gridColumn: "1 / -1",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>
                  Programs (comma-separated)
                </label>
                <input
                  type="text"
                  value={editForm.programs}
                  onChange={(e) => handleEditChange("programs", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              {/* Description */}
              <div
                style={{
                  gridColumn: "1 / -1",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Description</label>
                <textarea
                  value={editForm.description}
                  onChange={(e) => handleEditChange("description", e.target.value)}
                  rows={3}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                    resize: "vertical",
                  }}
                />
              </div>

              {/* Fees */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Fee (min)</label>
                <input
                  type="number"
                  value={editForm.tuitionFeeMin}
                  onChange={(e) => handleEditChange("tuitionFeeMin", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Fee (max)</label>
                <input
                  type="number"
                  value={editForm.tuitionFeeMax}
                  onChange={(e) => handleEditChange("tuitionFeeMax", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Fee currency</label>
                <input
                  type="text"
                  value={editForm.tuitionFeeCurrency}
                  onChange={(e) => handleEditChange("tuitionFeeCurrency", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div
                style={{
                  gridColumn: "1 / -1",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Fee note</label>
                <textarea
                  value={editForm.tuitionFeeNote}
                  onChange={(e) => handleEditChange("tuitionFeeNote", e.target.value)}
                  rows={2}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                    resize: "vertical",
                  }}
                />
              </div>

              {/* Admission */}
              <div
                style={{
                  gridColumn: "1 / -1",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>
                  General admission notes
                </label>
                <textarea
                  value={editForm.admissionNotes}
                  onChange={(e) => handleEditChange("admissionNotes", e.target.value)}
                  rows={2}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                    resize: "vertical",
                  }}
                />
              </div>

              <div
                style={{
                  gridColumn: "1 / -1",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>
                  Admission cycles (one per line)
                </label>
                <textarea
                  value={editForm.admissionCyclesRaw}
                  onChange={(e) => handleEditChange("admissionCyclesRaw", e.target.value)}
                  rows={4}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                    resize: "vertical",
                    whiteSpace: "pre-wrap",
                  }}
                />
              </div>

              {/* Images */}
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Logo URL</label>
                <input
                  type="url"
                  value={editForm.logoUrl}
                  onChange={(e) => handleEditChange("logoUrl", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Hero image URL</label>
                <input
                  type="url"
                  value={editForm.heroImageUrl}
                  onChange={(e) => handleEditChange("heroImageUrl", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              <div
                style={{
                  gridColumn: "1 / -1",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.25rem",
                }}
              >
                <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>
                  Gallery image URLs (comma-separated)
                </label>
                <input
                  type="text"
                  value={editForm.galleryImages}
                  onChange={(e) => handleEditChange("galleryImages", e.target.value)}
                  style={{
                    padding: "0.5rem 0.7rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #cbd5f5",
                    fontSize: "0.9rem",
                  }}
                />
              </div>

              {/* Buttons */}
              <div
                style={{
                  gridColumn: "1 / -1",
                  display: "flex",
                  flexDirection: isMobile ? "column" : "row",
                  justifyContent: "flex-end",
                  gap: "0.5rem",
                  marginTop: "0.4rem",
                }}
              >
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={updating}
                  style={{
                    padding: "0.5rem 1.1rem",
                    borderRadius: "999px",
                    border: "1px solid #cbd5f5",
                    backgroundColor: "white",
                    fontSize: "0.9rem",
                    cursor: updating ? "not-allowed" : "pointer",
                    width: isMobile ? "100%" : "auto",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  style={{
                    padding: "0.5rem 1.4rem",
                    borderRadius: "999px",
                    border: "none",
                    background: "linear-gradient(to right, #0f766e, #22c55e, #4ade80)",
                    color: "white",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    cursor: updating ? "not-allowed" : "pointer",
                    boxShadow: "0 10px 24px rgba(16, 185, 129, 0.55)",
                    width: isMobile ? "100%" : "auto",
                  }}
                >
                  {updating ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>

  );
}

