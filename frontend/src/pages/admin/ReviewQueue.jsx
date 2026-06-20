import { useState, useEffect } from "react";
import { getAllSubmissions, overrideVerdict } from "../../api/endpoints";

const ReviewQueue = () => {
  const [submissions, setSubmissions] = useState([]);
  const [filter, setFilter] = useState("Flagged for Review");
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = filter ? { outcome: filter } : {};
      const res = await getAllSubmissions(params);
      setSubmissions(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleOverride = async (id, outcome) => {
    await overrideVerdict(id, outcome);
    fetchData();
  };

  const outcomeClass = (outcome) => {
    if (outcome === "Approved") return "badge badge-approved";
    if (outcome === "Blocked") return "badge badge-blocked";
    return "badge badge-flagged";
  };

  return (
    <div className="page-container">
      <h1>Submission Review Queue</h1>

      <div className="filter-bar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="">All</option>
          <option value="Flagged for Review">Flagged for Review</option>
          <option value="Blocked">Blocked</option>
          <option value="Approved">Approved</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : submissions.length === 0 ? (
        <p>No submissions match this filter.</p>
      ) : (
        <div className="submission-grid">
          {submissions.map((s) => (
            <div key={s._id} className="submission-card">
              <img src={`http://localhost:5000${s.imageUrl}`} alt={s.imageName} />
              <div className="submission-info">
                <strong>{s.imageName}</strong>
                <small>By: {s.user?.name} ({s.user?.email})</small>
                <div className={outcomeClass(s.outcome)}>{s.outcome}</div>
                <details>
                  <summary>Category breakdown</summary>
                  <ul>
                    {s.categoryResults.map((c, idx) => (
                      <li key={idx}>
                        {c.category}: {c.result} ({c.confidence}%)
                      </li>
                    ))}
                  </ul>
                </details>
                <div className="override-buttons">
                  <button onClick={() => handleOverride(s._id, "Approved")}>Approve</button>
                  <button onClick={() => handleOverride(s._id, "Flagged for Review")}>Flag</button>
                  <button onClick={() => handleOverride(s._id, "Blocked")}>Block</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReviewQueue;
