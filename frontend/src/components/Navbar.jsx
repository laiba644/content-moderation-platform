import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={user.role === "admin" ? "/admin" : "/dashboard"}>ContentGuard AI</Link>
      </div>
      <div className="navbar-links">
        {user.role === "user" && (
          <>
            <Link to="/dashboard">Submit</Link>
            <Link to="/history">My History</Link>
            <Link to="/my-appeals">My Appeals</Link>
          </>
        )}
        {user.role === "admin" && (
          <>
            <Link to="/admin">Review Queue</Link>
            <Link to="/admin/appeals">Appeals</Link>
            <Link to="/admin/policies">Policies</Link>
            <Link to="/admin/analytics">Analytics</Link>
          </>
        )}
        <span className="navbar-user">
          {user.name} ({user.role})
        </span>
        <button onClick={handleLogout} className="btn-logout">
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
