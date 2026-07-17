import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import ErrorMessage from "../components/ErrorMessage";
import LoadingSpinner from "../components/LoadingSpinner";
import UniversityCard from "../components/explore/UniversityCard";
import UniversityFilters from "../components/explore/UniversityFilters";
import UniversityPagination from "../components/explore/UniversityPagination";
import API_BASE_URL from "../config/api";
import {
  addToCompare,
  removeFromCompare,
  useCompareList,
} from "../utils/compare";
import {
  addToShortlist,
  removeFromShortlist,
  useShortlist,
} from "../utils/shortlist";

const PAGE_SIZE = 10;
const REQUEST_DEBOUNCE_MS = 300;
const REQUEST_TIMEOUT_MS = 20000;

export default function ExploreUniversities() {
  const navigate = useNavigate();
  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [searchName, setSearchName] = useState("");
  const [province, setProvince] = useState("");
  const [city, setCity] = useState("");
  const [program, setProgram] = useState("");
  const [sort, setSort] = useState("ranking-asc");
  const [requestVersion, setRequestVersion] = useState(0);
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );

  const shortlist = useShortlist();
  const compareList = useCompareList();

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const buildQuery = useCallback(() => {
    const params = new URLSearchParams();
    params.set("page", page.toString());
    params.set("limit", PAGE_SIZE.toString());

    if (searchName) params.set("name", searchName);
    if (province) params.set("province", province);
    if (city) params.set("city", city);
    if (program) params.set("program", program);

    if (sort) {
      const [sortBy, sortOrder] = sort.split("-");
      params.set("sortBy", sortBy);
      params.set("sortOrder", sortOrder);
    }

    return params.toString();
  }, [page, searchName, province, city, program, sort]);

  useEffect(() => {
    const queryString = buildQuery();
    const controller = new AbortController();
    let isCurrentRequest = true;
    let requestTimeoutId;

    const debounceId = setTimeout(async () => {
      setLoading(true);
      setError("");
      requestTimeoutId = setTimeout(
        () => controller.abort(),
        REQUEST_TIMEOUT_MS
      );

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/universities?${queryString}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }

        const data = await response.json();
        if (!isCurrentRequest) return;

        setUniversities(data.results || []);
        setTotalPages(data.totalPages || 1);
      } catch (requestError) {
        if (!isCurrentRequest) return;

        console.error("Error fetching universities:", requestError);
        if (requestError?.name === "AbortError") {
          setError("Server is waking up or your network is slow. Please retry.");
        } else {
          setError(requestError?.message || "Failed to fetch universities.");
        }
      } finally {
        clearTimeout(requestTimeoutId);
        if (isCurrentRequest) setLoading(false);
      }
    }, REQUEST_DEBOUNCE_MS);

    return () => {
      isCurrentRequest = false;
      clearTimeout(debounceId);
      clearTimeout(requestTimeoutId);
      controller.abort();
    };
  }, [buildQuery, requestVersion]);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setRequestVersion((version) => version + 1);
  };

  const handleClearFilters = () => {
    setSearchName("");
    setProvince("");
    setCity("");
    setProgram("");
    setSort("ranking-asc");
    setPage(1);
  };

  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const handleToggleShortlist = (university, event) => {
    event.stopPropagation();

    if (shortlist.some((item) => item._id === university._id)) {
      removeFromShortlist(university._id);
      return;
    }

    addToShortlist({
      _id: university._id,
      name: university.name,
      location: university.location,
      city: university.city,
      province: university.province,
      ranking: university.ranking,
      programs: university.programs,
      website: university.website,
    });
  };

  const handleToggleCompare = (university, event) => {
    event.stopPropagation();

    if (compareList.some((item) => item._id === university._id)) {
      removeFromCompare(university._id);
      return;
    }

    if (compareList.length >= 3) {
      alert("You can compare up to 3 universities at a time.");
      return;
    }

    addToCompare(university);
  };

  const outerCardStyle = {
    borderRadius: "1.25rem",
    background:
      "radial-gradient(circle at top left, #ffffff 0%, #f1f5f9 60%, #e2e8f0 100%)",
    padding: isMobile ? "1.6rem 1.4rem" : "2.4rem 2.6rem",
    boxShadow: "0 26px 70px rgba(15,23,42,0.7)",
    boxSizing: "border-box",
  };

  return (
    <div>
      <div style={outerCardStyle}>
        <header style={{ marginBottom: "1.6rem" }}>
          <p
            style={{
              fontSize: "0.78rem",
              letterSpacing: "0.16em",
              textTransform: "uppercase",
              color: "#0f766e",
              fontWeight: 600,
              marginBottom: "0.35rem",
            }}
          >
            Browse the PakUniInfo database
          </p>
          <h1
            style={{
              fontSize: "1.8rem",
              fontWeight: 800,
              color: "#020617",
              letterSpacing: "-0.03em",
              marginBottom: "0.35rem",
            }}
          >
            Explore universities in Pakistan
          </h1>
          <p
            style={{
              color: "#64748b",
              fontSize: "0.95rem",
              maxWidth: "40rem",
            }}
          >
            Filter by city, province or program, then compare and shortlist
            universities that match your goals.
          </p>
        </header>

        <UniversityFilters
          searchName={searchName}
          province={province}
          city={city}
          program={program}
          sort={sort}
          isMobile={isMobile}
          onSearchChange={handleFilterChange(setSearchName)}
          onProvinceChange={handleFilterChange(setProvince)}
          onCityChange={handleFilterChange(setCity)}
          onProgramChange={handleFilterChange(setProgram)}
          onSortChange={handleFilterChange(setSort)}
          onClear={handleClearFilters}
          onOpenCompare={() => navigate("/compare")}
        />

        {loading && (
          <div style={{ marginTop: "1.2rem" }}>
            <LoadingSpinner label="Loading universities..." />
          </div>
        )}

        {!loading && error && (
          <div style={{ marginTop: "1.2rem" }}>
            <ErrorMessage message={error} />
            <div style={{ marginTop: "0.8rem" }}>
              <button
                onClick={handleRetry}
                style={{
                  padding: "0.45rem 1rem",
                  borderRadius: "999px",
                  border: "1px solid #cbd5f5",
                  backgroundColor: "white",
                  fontSize: "0.85rem",
                  cursor: "pointer",
                }}
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {!loading && !error && universities.length === 0 && (
          <p style={{ color: "#64748b", fontSize: "0.95rem" }}>
            No universities found with these filters. Try clearing filters or
            searching with a different name.
          </p>
        )}

        {!loading && !error && universities.length > 0 && (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
              marginTop: "1rem",
            }}
          >
            {universities.map((university) => (
              <UniversityCard
                key={university._id}
                university={university}
                savedShortlist={shortlist.some(
                  (item) => item._id === university._id
                )}
                inCompare={compareList.some(
                  (item) => item._id === university._id
                )}
                onOpen={(id) => navigate(`/universities/${id}`)}
                onToggleShortlist={handleToggleShortlist}
                onToggleCompare={handleToggleCompare}
              />
            ))}

            <UniversityPagination
              page={page}
              totalPages={totalPages}
              isMobile={isMobile}
              onPrevious={() => setPage((current) => Math.max(1, current - 1))}
              onNext={() =>
                setPage((current) => Math.min(totalPages, current + 1))
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
