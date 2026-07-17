const PROVINCES = [
  { label: "Punjab", value: "Punjab" },
  { label: "Sindh", value: "Sindh" },
  { label: "Khyber Pakhtunkhwa", value: "KPK" },
  { label: "Balochistan", value: "Balochistan" },
  { label: "Islamabad", value: "Islamabad" },
];

const CITIES = [
  "Lahore",
  "Karachi",
  "Islamabad",
  "Rawalpindi",
  "Peshawar",
  "Quetta",
  "Faisalabad",
  "Multan",
];

const PROGRAMS = [
  "BSCS",
  "BSSE",
  "BSIT",
  "BBA",
  "MBBS",
  "BDS",
  "PharmD",
  "LLB",
  "BS Psychology",
  "BS Economics",
];

export default function UniversityFilters({
  searchName,
  province,
  city,
  program,
  sort,
  isMobile,
  onSearchChange,
  onProvinceChange,
  onCityChange,
  onProgramChange,
  onSortChange,
  onClear,
  onOpenCompare,
}) {
  const pillContainerStyle = {
    padding: "0.35rem 0.75rem",
    borderRadius: "999px",
    backgroundColor: "white",
    border: "1px solid #cbd5f5",
    display: "flex",
    alignItems: isMobile ? "flex-start" : "center",
    gap: "0.4rem",
    flexDirection: isMobile ? "column" : "row",
    width: isMobile ? "100%" : "auto",
    boxSizing: "border-box",
  };

  const pillLabelStyle = {
    fontSize: "0.8rem",
    color: "#64748b",
  };

  const pillSelectStyle = {
    border: "none",
    outline: "none",
    background: "transparent",
    fontSize: "0.9rem",
    width: isMobile ? "100%" : "auto",
    boxSizing: "border-box",
  };

  return (
    <>
      <div style={{ marginBottom: "1.2rem" }}>
        <label
          htmlFor="search-name"
          style={{
            display: "block",
            marginBottom: "0.35rem",
            fontSize: "0.85rem",
            fontWeight: 500,
            color: "#0f172a",
          }}
        >
          Search by name
        </label>
        <div
          style={{
            borderRadius: "0.9rem",
            backgroundColor: "white",
            border: "1px solid #cbd5f5",
            padding: "0.2rem 0.25rem",
            display: "flex",
            alignItems: "center",
            gap: "0.4rem",
            boxSizing: "border-box",
          }}
        >
          <span style={{ paddingLeft: "0.6rem" }}>🔍</span>
          <input
            id="search-name"
            type="text"
            placeholder="Search by university name..."
            value={searchName}
            onChange={(event) => onSearchChange(event.target.value)}
            style={{
              width: "100%",
              padding: "0.8rem 1rem",
              borderRadius: "0.75rem",
              border: "none",
              fontSize: "0.95rem",
              boxSizing: "border-box",
              backgroundColor: "white",
              outline: "none",
            }}
          />
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: isMobile ? "0.5rem" : "0.75rem",
          alignItems: isMobile ? "stretch" : "center",
          flexDirection: isMobile ? "column" : "row",
        }}
      >
        <div style={pillContainerStyle}>
          <span style={pillLabelStyle}>Province</span>
          <select
            value={province}
            onChange={(event) => onProvinceChange(event.target.value)}
            style={pillSelectStyle}
          >
            <option value="">All provinces</option>
            {PROVINCES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div style={pillContainerStyle}>
          <span style={pillLabelStyle}>City</span>
          <select
            value={city}
            onChange={(event) => onCityChange(event.target.value)}
            style={pillSelectStyle}
          >
            <option value="">All</option>
            {CITIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div style={pillContainerStyle}>
          <span style={pillLabelStyle}>Program</span>
          <select
            value={program}
            onChange={(event) => onProgramChange(event.target.value)}
            style={pillSelectStyle}
          >
            <option value="">All</option>
            {PROGRAMS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div style={pillContainerStyle}>
          <span style={pillLabelStyle}>Sort by</span>
          <select
            value={sort}
            onChange={(event) => onSortChange(event.target.value)}
            style={pillSelectStyle}
          >
            <option value="ranking-asc">Ranking: Best first (#1)</option>
            <option value="ranking-desc">Ranking: Higher numbers first</option>
            <option value="name-asc">Name: A → Z</option>
            <option value="name-desc">Name: Z → A</option>
          </select>
        </div>

        <button
          onClick={onClear}
          style={{
            padding: "0.4rem 0.9rem",
            borderRadius: "999px",
            border: "1px solid #cbd5f5",
            backgroundColor: "white",
            fontSize: "0.85rem",
            cursor: "pointer",
            width: isMobile ? "100%" : "auto",
            textAlign: "center",
            boxSizing: "border-box",
          }}
        >
          Clear filters
        </button>

        <button
          onClick={onOpenCompare}
          style={{
            padding: "0.45rem 1rem",
            borderRadius: "999px",
            border: "none",
            background:
              "linear-gradient(to right, #0f766e, #22c55e, #4ade80)",
            color: "white",
            fontSize: "0.85rem",
            fontWeight: 600,
            cursor: "pointer",
            boxShadow: "0 10px 24px rgba(16, 185, 129, 0.55)",
            width: isMobile ? "100%" : "auto",
            textAlign: "center",
            boxSizing: "border-box",
          }}
        >
          Open compare view
        </button>
      </div>
    </>
  );
}
