require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");
const { seedPolicies } = require("./config/seedPolicies");

const authRoutes = require("./routes/authRoutes");
const submissionRoutes = require("./routes/submissionRoutes");
const appealRoutes = require("./routes/appealRoutes");
const policyRoutes = require("./routes/policyRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded images statically so frontend can display them
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Health check
app.get("/api/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/submissions", submissionRoutes);
app.use("/api/appeals", appealRoutes);
app.use("/api/policies", policyRoutes);
app.use("/api/analytics", analyticsRoutes);

// Generic error handler (catches multer errors etc.)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || "Server error" });
});

const PORT = process.env.PORT || 5000;

const start = async () => {
  await connectDB();
  await seedPolicies();
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

start();
