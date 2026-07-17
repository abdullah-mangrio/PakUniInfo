import { useState } from "react";
import { parseAdmissionCycles } from "../../utils/admissionCycles";

export default function CreateUniversityForm({ isMobile, error, onCreate }) {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [province, setProvince] = useState("");
  const [location, setLocation] = useState("");
  const [ranking, setRanking] = useState("");
  const [website, setWebsite] = useState("");
  const [programs, setPrograms] = useState("");
  const [description, setDescription] = useState("");
  const [tuitionFeeMin, setTuitionFeeMin] = useState("");
  const [tuitionFeeMax, setTuitionFeeMax] = useState("");
  const [tuitionFeeCurrency, setTuitionFeeCurrency] = useState("PKR");
  const [tuitionFeeNote, setTuitionFeeNote] = useState("");
  const [admissionNotes, setAdmissionNotes] = useState("");
  const [admissionCyclesRaw, setAdmissionCyclesRaw] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [galleryImages, setGalleryImages] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const resetForm = () => {
    setName("");
    setCity("");
    setProvince("");
    setLocation("");
    setRanking("");
    setWebsite("");
    setPrograms("");
    setDescription("");
    setTuitionFeeMin("");
    setTuitionFeeMax("");
    setTuitionFeeCurrency("PKR");
    setTuitionFeeNote("");
    setAdmissionNotes("");
    setAdmissionCyclesRaw("");
    setLogoUrl("");
    setHeroImageUrl("");
    setGalleryImages("");
  };

  const handleCreate = async (event) => {
    event.preventDefault();
    if (!name.trim()) return alert("Name is required");
    if (!location.trim()) return alert("Location is required");

    const payload = {
      name: name.trim(),
      city: city.trim() || undefined,
      province: province.trim() || undefined,
      location: location.trim() || undefined,
      website: website.trim() || undefined,
      description: description.trim() || undefined,
    };

    if (ranking.trim()) {
      const value = Number(ranking.trim());
      if (!Number.isNaN(value)) payload.ranking = value;
    }

    if (programs.trim()) {
      payload.programs = programs
        .split(",")
        .map((program) => program.trim())
        .filter(Boolean);
    }

    if (tuitionFeeMin.trim()) {
      const value = Number(tuitionFeeMin.trim());
      if (!Number.isNaN(value)) payload.tuitionFeeMin = value;
    }

    if (tuitionFeeMax.trim()) {
      const value = Number(tuitionFeeMax.trim());
      if (!Number.isNaN(value)) payload.tuitionFeeMax = value;
    }

    if (tuitionFeeCurrency.trim()) {
      payload.tuitionFeeCurrency = tuitionFeeCurrency.trim();
    }
    if (tuitionFeeNote.trim()) payload.tuitionFeeNote = tuitionFeeNote.trim();
    if (admissionNotes.trim()) payload.admissionNotes = admissionNotes.trim();

    const cycles = parseAdmissionCycles(admissionCyclesRaw);
    if (cycles) payload.admissionCycles = cycles;

    if (logoUrl.trim()) payload.logoUrl = logoUrl.trim();
    if (heroImageUrl.trim()) payload.heroImageUrl = heroImageUrl.trim();

    if (galleryImages.trim()) {
      payload.galleryImages = galleryImages
        .split(",")
        .map((url) => url.trim())
        .filter(Boolean);
    }

    try {
      setSubmitting(true);
      const created = await onCreate(payload);
      if (created) resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  return (
      <section
        style={{
          marginBottom: "2rem",
          padding: isMobile ? "1.1rem 1.1rem" : "1.25rem 1.5rem",
          borderRadius: "0.9rem",
          backgroundColor: "#e5e7eb",
          border: "1px solid #cbd5f5",
          boxShadow: "0 8px 18px rgba(148,163,184,0.6)",
          boxSizing: "border-box",
        }}
      >
        <h2 style={{ fontSize: "1.05rem", fontWeight: 600, marginBottom: "0.8rem", color: "#0f172a" }}>
          Add a new university
        </h2>

        {error && (
          <div
            style={{
              marginBottom: "0.75rem",
              padding: "0.6rem 0.7rem",
              borderRadius: "0.75rem",
              backgroundColor: "rgba(248,113,113,0.12)",
              border: "1px solid rgba(248,113,113,0.7)",
              fontSize: "0.85rem",
              color: "#991b1b",
            }}
          >
            {error}
          </div>
        )}

        <form
          onSubmit={handleCreate}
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
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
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
              value={city}
              onChange={(e) => setCity(e.target.value)}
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
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              placeholder="e.g. Sindh"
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
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Area / campus"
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
            <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Ranking (number)</label>
            <input
              type="number"
              value={ranking}
              onChange={(e) => setRanking(e.target.value)}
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
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://..."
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
              value={programs}
              onChange={(e) => setPrograms(e.target.value)}
              placeholder="e.g. BSCS, BBA, MBBS"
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
            <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Description / overview</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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

          {/* FEES */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Fee (min, per year)</label>
            <input
              type="number"
              value={tuitionFeeMin}
              onChange={(e) => setTuitionFeeMin(e.target.value)}
              placeholder="e.g. 150000"
              style={{
                padding: "0.5rem 0.7rem",
                borderRadius: "0.5rem",
                border: "1px solid #cbd5f5",
                fontSize: "0.9rem",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Fee (max, per year)</label>
            <input
              type="number"
              value={tuitionFeeMax}
              onChange={(e) => setTuitionFeeMax(e.target.value)}
              placeholder="e.g. 350000"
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
              value={tuitionFeeCurrency}
              onChange={(e) => setTuitionFeeCurrency(e.target.value)}
              placeholder="PKR"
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
            <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Fee note (optional)</label>
            <textarea
              value={tuitionFeeNote}
              onChange={(e) => setTuitionFeeNote(e.target.value)}
              rows={2}
              placeholder="e.g. Varies by program, excludes hostel..."
              style={{
                padding: "0.5rem 0.7rem",
                borderRadius: "0.5rem",
                border: "1px solid #cbd5f5",
                fontSize: "0.9rem",
                resize: "vertical",
              }}
            />
          </div>

          {/* ADMISSION */}
          <div
            style={{
              gridColumn: "1 / -1",
              display: "flex",
              flexDirection: "column",
              gap: "0.25rem",
            }}
          >
            <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>General admission notes</label>
            <textarea
              value={admissionNotes}
              onChange={(e) => setAdmissionNotes(e.target.value)}
              rows={2}
              placeholder="e.g. NTS required, apply via HEC portal..."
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
              value={admissionCyclesRaw}
              onChange={(e) => setAdmissionCyclesRaw(e.target.value)}
              rows={4}
              placeholder={`Example:\nFall 2025 | 2025-01-15 | 2025-04-30 | NTS required\nSpring 2026 | 2025-09-01 | 2025-11-30 | Online applications only`}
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

          {/* IMAGES */}
          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Logo URL</label>
            <input
              type="url"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://... small logo"
              style={{
                padding: "0.5rem 0.7rem",
                borderRadius: "0.5rem",
                border: "1px solid #cbd5f5",
                fontSize: "0.9rem",
              }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 500 }}>Hero / banner image URL</label>
            <input
              type="url"
              value={heroImageUrl}
              onChange={(e) => setHeroImageUrl(e.target.value)}
              placeholder="https://... large cover image"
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
              value={galleryImages}
              onChange={(e) => setGalleryImages(e.target.value)}
              placeholder="https://image1.jpg, https://image2.jpg"
              style={{
                padding: "0.5rem 0.7rem",
                borderRadius: "0.5rem",
                border: "1px solid #cbd5f5",
                fontSize: "0.9rem",
              }}
            />
          </div>

          {/* Submit */}
          <div
            style={{
              gridColumn: "1 / -1",
              display: "flex",
              justifyContent: isMobile ? "stretch" : "flex-end",
              marginTop: "0.4rem",
            }}
          >
            <button
              type="submit"
              disabled={submitting}
              style={{
                padding: "0.55rem 1.4rem",
                borderRadius: "999px",
                border: "none",
                background: "linear-gradient(to right, #0f766e, #22c55e, #4ade80)",
                color: "white",
                fontWeight: 600,
                fontSize: "0.9rem",
                cursor: submitting ? "not-allowed" : "pointer",
                boxShadow: "0 10px 24px rgba(16, 185, 129, 0.55)",
                width: isMobile ? "100%" : "auto",
              }}
            >
              {submitting ? "Adding..." : "Add university"}
            </button>
          </div>
        </form>
      </section>

  );
}

