import UniversityAdminRow from "./UniversityAdminRow";

export default function UniversityAdminList({
  universities,
  loading,
  error,
  isMobile,
  onEdit,
  onDelete,
}) {
  return (
    <section>
      <h2
        style={{
          fontSize: "1.1rem",
          fontWeight: 600,
          marginBottom: "0.6rem",
          color: "#0f172a",
        }}
      >
        Existing universities ({universities.length})
      </h2>

      {loading && (
        <p style={{ color: "#0f172a", fontSize: "0.95rem" }}>
          Loading universities...
        </p>
      )}

      {!loading && error && (
        <p style={{ color: "crimson", fontSize: "0.95rem" }}>{error}</p>
      )}

      {!loading && !error && universities.length === 0 && (
        <p style={{ color: "#64748b", fontSize: "0.95rem" }}>
          No universities found yet. Add one using the form above.
        </p>
      )}

      <div
        style={{
          marginTop: "0.75rem",
          display: "flex",
          flexDirection: "column",
          gap: "0.6rem",
        }}
      >
        {universities.map((university) => (
          <UniversityAdminRow
            key={university._id}
            university={university}
            isMobile={isMobile}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </div>
    </section>
  );
}
