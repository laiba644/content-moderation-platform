import { useState } from "react";
import { createSubmissions } from "../../api/endpoints";

const SubmitImages = () => {
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    const selected = Array.from(e.target.files);
    setFiles(selected);
    setPreviews(selected.map((f) => URL.createObjectURL(f)));
    setResults(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (files.length === 0) {
      setError("Please select at least one image");
      return;
    }
    setError("");
    setLoading(true);

    const formData = new FormData();
    files.forEach((f) => formData.append("images", f));

    try {
      const res = await createSubmissions(formData);
      setResults(res.data);
      setFiles([]);
      setPreviews([]);
    } catch (err) {
      setError(err.response?.data?.message || "Submission failed");
    } finally {
      setLoading(false);
    }
  };

  const outcomeClass = (outcome) => {
    if (outcome === "Approved") return "badge badge-approved";
    if (outcome === "Blocked") return "badge badge-blocked";
    return "badge badge-flagged";
  };

  return (
    <div className="page-container">
      <h1>Submit Images for Moderation</h1>
      <form onSubmit={handleSubmit} className="submit-form">
        <input type="file" accept="image/*" multiple onChange={handleFileChange} />
        {previews.length > 0 && (
          <div className="preview-grid">
            {previews.map((p, i) => (
              <img key={i} src={p} alt={`preview-${i}`} className="preview-img" />
            ))}
          </div>
        )}
        {error && <div className="error-banner">{error}</div>}
        <button type="submit" disabled={loading}>
          {loading ? "Analyzing..." : "Submit for Screening"}
        </button>
      </form>

      {results && (
        <div className="results-section">
          <h2>Screening Results</h2>
          {results.map((r) => (
            <div key={r._id} className="result-card">
              <div className="result-header">
                <img src={`http://localhost:5000${r.imageUrl}`} alt={r.imageName} className="result-thumb" />
                <div>
                  <strong>{r.imageName}</strong>
                  <div className={outcomeClass(r.outcome)}>{r.outcome}</div>
                </div>
              </div>
              <table className="category-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Result</th>
                    <th>Confidence</th>
                    <th>Reasoning</th>
                  </tr>
                </thead>
                <tbody>
                  {r.categoryResults.map((c, idx) => (
                    <tr key={idx}>
                      <td>{c.category}</td>
                      <td>{c.result}</td>
                      <td>{c.confidence}%</td>
                      <td>{c.reasoning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SubmitImages;
