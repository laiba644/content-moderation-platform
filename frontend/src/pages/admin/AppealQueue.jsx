import { useState, useEffect } from "react";
import { getAppealQueue, resolveAppeal } from "../../api/endpoints";

const AppealQueue = () => {
  const [appeals, setAppeals] = useState([]);
  const [filter, setFilter] = useState("Pending");
  const [responses, setResponses] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getAppealQueue({ status: filter });
      setAppeals(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  const handleResolve = async (id, decision) => {
    await resolveAppeal(id, decision, responses[id] || "");
    fetchData();
  };

  return (
    <div className="page-container">
      <h1>Appeal Queue</h1>

      <div className="filter-bar">
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Rejected">Rejected</option>
        </select>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : appeals.length === 0 ? (
        <p>No appeals in this category.</p>
      ) : (
        <div className="appeal-list">
          {appeals.map((a) => (
            <div key={a._id} className="appeal-card">
              <div className="appeal-card-header">
                <strong>{a.submission?.imageName}</strong>
                <span>{a.user?.name} ({a.user?.email})</span>
              </div>
              <img
                src={`http://localhost:5000${a.submission?.imageUrl}`}
                alt=""
                style={{ maxWidth: 150, borderRadius: 6 }}
              />
              <p>
                <em>Justification:</em> {a.justification}
              </p>
              {a.status === "Pending" ? (
                <>
                  <textarea
                    placeholder="Optional response to user..."
                    rows={2}
                    value={responses[a._id] || ""}
                    onChange={(e) => setResponses({ ...responses, [a._id]: e.target.value })}
                  />
                  <div className="override-buttons">
                    <button onClick={() => handleResolve(a._id, "Accepted")}>Accept</button>
                    <button onClick={() => handleResolve(a._id, "Rejected")}>Reject</button>
                  </div>
                </>
              ) : (
                <div className={`badge ${a.status === "Accepted" ? "badge-approved" : "badge-blocked"}`}>
                  {a.status}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AppealQueue;
