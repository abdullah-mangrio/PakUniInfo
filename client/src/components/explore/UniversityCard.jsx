export default function UniversityCard({
  university,
  savedShortlist,
  inCompare,
  onOpen,
  onToggleShortlist,
  onToggleCompare,
}) {
  return (
    <article
      onClick={() => onOpen(university._id)}
      style={{
        borderRadius: "0.9rem",
        padding: "1.25rem 1.5rem",
        backgroundColor: "#020617",
        color: "white",
        boxShadow: "0 10px 26px rgba(15,23,42,0.7)",
        cursor: "pointer",
        border: "1px solid rgba(148, 163, 184, 0.45)",
      }}
    >
      <h2
        style={{
          margin: 0,
          marginBottom: "0.35rem",
          fontSize: "1.1rem",
          fontWeight: 700,
        }}
      >
        {university.name || "Unnamed University"}
      </h2>

      <p style={{ margin: 0, fontSize: "0.9rem", color: "#cbd5f5" }}>
        Location:{" "}
        <span style={{ color: "#e5e7eb" }}>
          {university.location || university.city || "Not specified"}
          {university.province ? `, ${university.province}` : ""}
        </span>
      </p>

      {university.ranking != null && (
        <p
          style={{
            margin: "0.2rem 0 0",
            fontSize: "0.88rem",
            color: "#facc15",
          }}
        >
          Ranking:{" "}
          <span style={{ fontWeight: 600 }}>#{university.ranking}</span>
        </p>
      )}

      <p style={{ margin: "0.35rem 0 0.2rem", fontSize: "0.88rem" }}>
        Programs:{" "}
        {Array.isArray(university.programs) &&
        university.programs.length > 0 ? (
          <span>{university.programs.join(", ")}</span>
        ) : (
          <span>Not listed</span>
        )}
      </p>

      <div
        style={{
          marginTop: "0.7rem",
          display: "flex",
          flexWrap: "wrap",
          gap: "0.6rem",
          alignItems: "center",
        }}
        onClick={(event) => event.stopPropagation()}
      >
        <button
          onClick={(event) => onToggleShortlist(university, event)}
          style={{
            padding: "0.4rem 0.9rem",
            borderRadius: "999px",
            border: "1px solid #facc15",
            backgroundColor: savedShortlist ? "#facc15" : "transparent",
            color: savedShortlist ? "#0f172a" : "#facc15",
            fontSize: "0.8rem",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "0.3rem",
          }}
        >
          <span>{savedShortlist ? "★" : "☆"}</span>
          <span>
            {savedShortlist ? "Saved to shortlist" : "Save to shortlist"}
          </span>
        </button>

        <button
          onClick={(event) => onToggleCompare(university, event)}
          style={{
            padding: "0.4rem 0.9rem",
            borderRadius: "999px",
            border: "1px solid #93c5fd",
            backgroundColor: inCompare ? "#93c5fd" : "transparent",
            color: inCompare ? "#0f172a" : "#bfdbfe",
            fontSize: "0.8rem",
            cursor: "pointer",
          }}
        >
          {inCompare ? "In comparison" : "Add to compare"}
        </button>

        <p style={{ margin: 0, fontSize: "0.8rem", color: "#a5b4fc" }}>
          Click card to view full details →
        </p>
      </div>
    </article>
  );
}
