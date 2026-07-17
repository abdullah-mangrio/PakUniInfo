export default function UniversityPagination({
  page,
  totalPages,
  isMobile,
  onPrevious,
  onNext,
}) {
  return (
    <div
      style={{
        marginTop: "1.6rem",
        display: "flex",
        flexDirection: isMobile ? "column" : "row",
        gap: isMobile ? "0.75rem" : 0,
        justifyContent: isMobile ? "flex-start" : "space-between",
        alignItems: isMobile ? "flex-start" : "center",
        fontSize: "0.9rem",
        color: "#475569",
      }}
    >
      <div>
        Page{" "}
        <span style={{ fontWeight: 600 }}>
          {page} / {totalPages}
        </span>
      </div>

      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button
          onClick={onPrevious}
          disabled={page === 1}
          style={{
            padding: "0.4rem 0.9rem",
            borderRadius: "999px",
            border: "1px solid #cbd5f5",
            backgroundColor: page === 1 ? "#e5e7eb" : "white",
            cursor: page === 1 ? "not-allowed" : "pointer",
          }}
        >
          Previous
        </button>
        <button
          onClick={onNext}
          disabled={page === totalPages}
          style={{
            padding: "0.4rem 0.9rem",
            borderRadius: "999px",
            border: "1px solid #cbd5f5",
            backgroundColor: page === totalPages ? "#e5e7eb" : "white",
            cursor: page === totalPages ? "not-allowed" : "pointer",
          }}
        >
          Next
        </button>
      </div>
    </div>
  );
}
