import { useState, useEffect } from "react";
import { getAnalyticsOverview } from "../../api/endpoints";

const Analytics = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAnalyticsOverview()
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="page-container">Loading...</div>;
  if (!data) return <div className="page-container">No data available.</div>;

  const maxVolume = Math.max(...data.volumeOverTime.map((v) => v.count), 1);
  const maxCategory = Math.max(...data.categoryDistribution.map((c) => c.count), 1);

  return (
    <div className="page-container">
      <h1>Analytics Dashboard</h1>

      <div className="analytics-grid">
        <div className="analytics-card">
          <h3>Submission Volume Over Time</h3>
          <div className="bar-chart">
            {data.volumeOverTime.map((v) => (
              <div key={v._id} className="bar-row">
                <span className="bar-label">{v._id}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(v.count / maxVolume) * 100}%` }} />
                </div>
                <span>{v.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="analytics-card">
          <h3>Outcome Distribution</h3>
          {data.outcomeDistribution.map((o) => (
            <div key={o._id} className="stat-row">
              <span>{o._id}</span>
              <strong>{o.count}</strong>
            </div>
          ))}
        </div>

        <div className="analytics-card">
          <h3>Violations by Category</h3>
          <div className="bar-chart">
            {data.categoryDistribution.map((c) => (
              <div key={c._id} className="bar-row">
                <span className="bar-label">{c._id}</span>
                <div className="bar-track">
                  <div className="bar-fill" style={{ width: `${(c.count / maxCategory) * 100}%` }} />
                </div>
                <span>{c.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="analytics-card">
          <h3>Appeals</h3>
          <div className="stat-row">
            <span>Total Appeals</span>
            <strong>{data.appeals.total}</strong>
          </div>
          <div className="stat-row">
            <span>Resolution Rate</span>
            <strong>{data.appeals.resolutionRate}%</strong>
          </div>
          {data.appeals.breakdown.map((b) => (
            <div key={b._id} className="stat-row">
              <span>{b._id}</span>
              <strong>{b.count}</strong>
            </div>
          ))}
        </div>

        <div className="analytics-card">
          <h3>Top Users by Submissions</h3>
          <ol>
            {data.usersBySubmissions.map((u, i) => (
              <li key={i}>
                {u.name} ({u.email}) — {u.submissionCount}
              </li>
            ))}
          </ol>
        </div>

        <div className="analytics-card">
          <h3>Top Users by Violations</h3>
          <ol>
            {data.usersByViolations.map((u, i) => (
              <li key={i}>
                {u.name} ({u.email}) — {u.violationCount}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
