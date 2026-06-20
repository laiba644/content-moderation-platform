import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

import Login from "./pages/Login";
import Register from "./pages/Register";
import SubmitImages from "./pages/user/SubmitImages";
import History from "./pages/user/History";
import FileAppeal from "./pages/user/FileAppeal";
import MyAppeals from "./pages/user/MyAppeals";
import ReviewQueue from "./pages/admin/ReviewQueue";
import AppealQueue from "./pages/admin/AppealQueue";
import PolicyConfig from "./pages/admin/PolicyConfig";
import Analytics from "./pages/admin/Analytics";

import "./App.css";

const HomeRedirect = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-screen">Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === "admin" ? "/admin" : "/dashboard"} replace />;
};

function AppRoutes() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* User routes */}
        <Route path="/dashboard" element={<ProtectedRoute><SubmitImages /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} />
        <Route path="/appeal" element={<ProtectedRoute><FileAppeal /></ProtectedRoute>} />
        <Route path="/my-appeals" element={<ProtectedRoute><MyAppeals /></ProtectedRoute>} />

        {/* Admin routes */}
        <Route path="/admin" element={<ProtectedRoute adminOnly><ReviewQueue /></ProtectedRoute>} />
        <Route path="/admin/appeals" element={<ProtectedRoute adminOnly><AppealQueue /></ProtectedRoute>} />
        <Route path="/admin/policies" element={<ProtectedRoute adminOnly><PolicyConfig /></ProtectedRoute>} />
        <Route path="/admin/analytics" element={<ProtectedRoute adminOnly><Analytics /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
