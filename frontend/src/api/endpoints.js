import api from "./axios";

// ---- Auth ----
export const registerUser = (data) => api.post("/auth/register", data);
export const loginUser = (data) => api.post("/auth/login", data);
export const getCurrentUser = () => api.get("/auth/me");

// ---- Submissions ----
export const createSubmissions = (formData) =>
  api.post("/submissions", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
export const getMySubmissions = (params) => api.get("/submissions", { params });
export const getSubmissionById = (id) => api.get(`/submissions/${id}`);
export const getAllSubmissions = (params) => api.get("/submissions/admin/all", { params });
export const overrideVerdict = (id, outcome) =>
  api.patch(`/submissions/${id}/override`, { outcome });

// ---- Appeals ----
export const createAppeal = (data) => api.post("/appeals", data);
export const getMyAppeals = () => api.get("/appeals/mine");
export const getAppealQueue = (params) => api.get("/appeals/admin/queue", { params });
export const resolveAppeal = (id, decision, adminResponse) =>
  api.patch(`/appeals/${id}/resolve`, { decision, adminResponse });

// ---- Policies ----
export const getPolicies = () => api.get("/policies");
export const updatePolicy = (category, data) => api.patch(`/policies/${category}`, data);

// ---- Analytics ----
export const getAnalyticsOverview = () => api.get("/analytics/overview");
