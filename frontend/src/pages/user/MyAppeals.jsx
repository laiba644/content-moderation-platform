import { useState, useEffect } from "react";
import { getMyAppeals } from "../../api/endpoints";

const MyAppeals = () => {
  const [appeals, setAppeals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyAppeals()
      .then((res) => setAppeals(res.data))
      .finally(() => setLoading(false));
  }, []);

  const statusClass = (status) => {
    if (status === "Accepted") return "badge badge-approved";
    if (status === "Rejected") return "badge badge-blocked";
    return "badge badge-flagged";
  };

  if (loading) return <div className="page-container">Loading...</div>;

  return (
    <div className="page-container">
      <h1>My Appeals</h1>
      {appeals.length === 0 ? (
        <p>You haven't filed any appeals yet.</p>
      ) : (
        <div className="appeal-list">
          {appeals.map((a) => (
            <div key={a._id} className="appeal-card">
              <div className="appeal-card-header">
                <strong>{a.submission?.imageName}</strong>
                <span className={statusClass(a.status)}>{a.status}</span>
              </div>
              <p>
                <em>Your justification:</em> {a.justification}
              </p>
              {a.adminResponse && (
                <p>
                  <em>Admin response:</em> {a.adminResponse}
                </p>
              )}
              <small>Filed: {new Date(a.createdAt).toLocaleString()}</small>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyAppeals;
