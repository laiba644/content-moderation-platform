import { useState, useEffect } from "react";
import { getPolicies, updatePolicy } from "../../api/endpoints";

const PolicyConfig = () => {
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const res = await getPolicies();
      setPolicies(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleChange = (category, field, value) => {
    setPolicies((prev) =>
      prev.map((p) => (p.category === category ? { ...p, [field]: value } : p))
    );
  };

  const handleSave = async (policy) => {
    setSavingId(policy._id);
    try {
      await updatePolicy(policy.category, {
        enabled: policy.enabled,
        confidenceThreshold: Number(policy.confidenceThreshold),
        enforcement: policy.enforcement,
      });
    } finally {
      setSavingId(null);
    }
  };

  if (loading) return <div className="page-container">Loading...</div>;

  return (
    <div className="page-container">
      <h1>Policy Configuration</h1>
      <p>Changes apply only to submissions made after saving — existing verdicts are not affected.</p>

      <div className="policy-list">
        {policies.map((p) => (
          <div key={p._id} className="policy-card">
            <div className="policy-header">
              <strong>{p.category}</strong>
              <label className="toggle">
                <input
                  type="checkbox"
                  checked={p.enabled}
                  onChange={(e) => handleChange(p.category, "enabled", e.target.checked)}
                />
                Enabled
              </label>
            </div>

            <label>Confidence Threshold: {p.confidenceThreshold}%</label>
            <input
              type="range"
              min="0"
              max="100"
              value={p.confidenceThreshold}
              onChange={(e) => handleChange(p.category, "confidenceThreshold", e.target.value)}
            />

            <label>Enforcement</label>
            <select
              value={p.enforcement}
              onChange={(e) => handleChange(p.category, "enforcement", e.target.value)}
            >
              <option value="Flag for Review">Flag for Review</option>
              <option value="Auto-Block">Auto-Block</option>
            </select>

            <button onClick={() => handleSave(p)} disabled={savingId === p._id}>
              {savingId === p._id ? "Saving..." : "Save"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PolicyConfig;
