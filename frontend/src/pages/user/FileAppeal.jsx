import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { createAppeal } from "../../api/endpoints";

const FileAppeal = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const submission = location.state?.submission;

  const [justification, setJustification] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!submission) {
    return (
      <div className="page-container">
        <p>No submission selected. Go back to your history and click "File Appeal".</p>
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (justification.trim().length === 0) {
      setError("Please provide a justification");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await createAppeal({ submissionId: submission._id, justification });
      setSuccess(true);
      setTimeout(() => navigate("/my-appeals"), 1500);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to file appeal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h1>File an Appeal</h1>
      <div className="submission-card" style={{ maxWidth: 400 }}>
        <img src={`http://localhost:5000${submission.imageUrl}`} alt={submission.imageName} />
        <strong>{submission.imageName}</strong>
        <div className="badge badge-flagged">{submission.outcome}</div>
      </div>

      {success ? (
        <div className="success-banner">Appeal submitted! Redirecting...</div>
      ) : (
        <form onSubmit={handleSubmit} className="auth-form">
          <label>Why do you believe this verdict is incorrect?</label>
          <textarea
            rows={5}
            value={justification}
            onChange={(e) => setJustification(e.target.value)}
            required
          />
          {error && <div className="error-banner">{error}</div>}
          <button type="submit" disabled={loading}>
            {loading ? "Submitting..." : "Submit Appeal"}
          </button>
        </form>
      )}
    </div>
  );
};

export default FileAppeal;
