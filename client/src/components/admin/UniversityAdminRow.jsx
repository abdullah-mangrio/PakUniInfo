export default function UniversityAdminRow({
  university: uni,
  isMobile,
  onEdit,
  onDelete,
}) {
  const hasFee =
    typeof uni.tuitionFeeMin === "number" ||
    typeof uni.tuitionFeeMax === "number";

  return (
    <article
      style={{
        borderRadius: "0.6rem",
        padding: "0.85rem 1rem",
        backgroundColor: "#020617",
        color: "white",
        boxShadow: "0 6px 14px rgba(15,23,42,0.7)",
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        justifyContent: "space-between",
        alignItems: isMobile ? "flex-start" : "center",
        gap: "0.75rem",
        flexWrap: "wrap",
        border: "1px solid rgba(148,163,184,0.6)",
      }}
    >
      <div>
        <h3
          style={{
            margin: 0,
            marginBottom: "0.2rem",
            fontSize: "1rem",
            fontWeight: 600,
          }}
        >
          {uni.name}
        </h3>
        <p style={{ margin: 0, fontSize: "0.85rem", color: "#cbd5f5" }}>
          {uni.city || uni.location || "Location not set"}
          {uni.province ? `, ${uni.province}` : ""}
        </p>
        <p
          style={{
            margin: "0.15rem 0 0",
            fontSize: "0.8rem",
            color: "#e5e7eb",
          }}
        >
          Ranking:{" "}
          <span style={{ fontWeight: 600 }}>
            {uni.ranking != null ? uni.ranking : "N/A"}
          </span>{" "}
          · Programs:{" "}
          {Array.isArray(uni.programs) && uni.programs.length > 0
            ? uni.programs.join(", ")
            : "Not set"}
        </p>
        {hasFee && (
          <p
            style={{
              margin: "0.1rem 0 0",
              fontSize: "0.8rem",
              color: "#facc15",
            }}
          >
            Fee approx: {uni.tuitionFeeCurrency || "PKR"}{" "}
            {uni.tuitionFeeMin
              ? uni.tuitionFeeMin.toLocaleString("en-PK")
              : "?"}
            {uni.tuitionFeeMax
              ? ` – ${uni.tuitionFeeMax.toLocaleString("en-PK")}`
              : ""}{" "}
            / year
          </p>
        )}
      </div>

      <div
        style={{
          display: "flex",
          gap: "0.5rem",
          alignSelf: isMobile ? "stretch" : "auto",
        }}
      >
        <button
          onClick={() => onEdit(uni)}
          style={{
            padding: "0.35rem 0.85rem",
            borderRadius: "999px",
            border: "1px solid #cbd5f5",
            backgroundColor: "white",
            color: "#0f172a",
            fontSize: "0.8rem",
            cursor: "pointer",
            flex: isMobile ? 1 : "none",
          }}
        >
          Edit
        </button>

        <button
          onClick={() => onDelete(uni._id)}
          style={{
            padding: "0.35rem 0.85rem",
            borderRadius: "999px",
            border: "1px solid #fecaca",
            backgroundColor: "#fee2e2",
            color: "#b91c1c",
            fontSize: "0.8rem",
            cursor: "pointer",
            flex: isMobile ? 1 : "none",
          }}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
