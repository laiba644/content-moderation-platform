import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getMySubmissions } from "../../api/endpoints";

const CATEGORIES = [
  "Graphic Violence",
  "Hate Symbols",
  "Self-Harm",
  "Extremist Propaganda",
  "Weapons & Contraband",
  "Harassment & Humiliation",
];

const History = () => {
  const [submissions, setSubmissions] = useState([]);
  const [filters, setFilters] = useState({ outcome: "", category: "" });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.outcome) params.outcome = filters.outcome;
      if (filters.category) params.category = filters.category;
      const res = await getMySubmissions(params);
      setSubmissions(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const outcomeClass = (outcome) => {
    if (outcome === "Approved") return "badge badge-approved";
    if (outcome === "Blocked") return "badge badge-blocked";
    return "badge badge-flagged";
  };

  return (
    <div className="page-container">
      <h1>My Submission History</h1>

      <div className="filter-bar">
        <select
          value={filters.outcome}
          onChange={(e) => setFilters({ ...filters, outcome: e.target.value })}
        >
          <option value="">All Outcomes</option>
          <option value="Approved">Approved</option>
          <option value="Flagged for Review">Flagged for Review</option>
          <option value="Blocked">Blocked</option>
        </select>
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : submissions.length === 0 ? (
        <p>No submissions found.</p>
      ) : (
        <div className="submission-grid">
          {submissions.map((s) => (
            <div key={s._id} className="submission-card">
              <img src={`http://localhost:5000${s.imageUrl}`} alt={s.imageName} />
              <div className="submission-info">
                <strong>{s.imageName}</strong>
                <div className={outcomeClass(s.outcome)}>{s.outcome}</div>
                <small>{new Date(s.createdAt).toLocaleString()}</small>
                {s.overriddenByAppeal && <small className="overridden-tag">Overridden by appeal</small>}
                {["Flagged for Review", "Blocked"].includes(s.outcome) && (
                  <button onClick={() => navigate("/appeal", { state: { submission: s } })}>
                    File Appeal
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default History;
